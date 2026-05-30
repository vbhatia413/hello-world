package com.bandwidth.planner.service;

import com.bandwidth.planner.util.WorkingDayUtils;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.context.event.EventListener;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

@Component
public class DataMigrationService {

    private static final Logger log = LoggerFactory.getLogger(DataMigrationService.class);

    private final JdbcTemplate jdbc;

    public DataMigrationService(JdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    @EventListener(ApplicationReadyEvent.class)
    public void runMigrations() {
        migrateAssignmentUniqueConstraint();
        migrateCommittedDays();
    }

    /**
     * The original assignment table had a UNIQUE constraint on (team_member_id, ci_ticket_id).
     * Category is now a property of the assignment, so the same member can have multiple
     * assignments on the same ticket under different categories. This migration drops the
     * old 2-column constraint by rebuilding the table without it.
     *
     * Existing assignment rows are cleared because their categories were collapsed to a
     * single dominant value — they need to be re-imported from CSV with per-row categories.
     */
    private void migrateAssignmentUniqueConstraint() {
        try {
            // Detect the old Hibernate-generated UNIQUE(team_member_id, ci_ticket_id) constraint.
            // If its CREATE INDEX SQL exists but does NOT reference category_id, the old 2-column
            // constraint is still present and we need to rebuild the table.
            List<String> indexSqls = jdbc.queryForList(
                    "SELECT sql FROM sqlite_master " +
                    "WHERE type='index' AND tbl_name='assignment' " +
                    "AND sql IS NOT NULL " +
                    "AND sql LIKE '%team_member_id%' " +
                    "AND sql LIKE '%ci_ticket_id%'",
                    String.class);

            boolean hasOld2ColumnConstraint = indexSqls.stream()
                    .anyMatch(sql -> !sql.contains("category_id"));

            if (!hasOld2ColumnConstraint) {
                return;
            }

            log.info("DB migration: removing old (team_member_id, ci_ticket_id) unique constraint from assignment table. Existing assignments cleared — re-run CSV import.");

            jdbc.execute("ALTER TABLE assignment RENAME TO assignment_migration_backup");
            jdbc.execute("""
                    CREATE TABLE assignment (
                        id              VARCHAR(36)  NOT NULL PRIMARY KEY,
                        team_member_id  VARCHAR(36)  NOT NULL,
                        ci_ticket_id    VARCHAR(36)  NOT NULL,
                        allocation_percentage INTEGER NOT NULL,
                        category_id     VARCHAR(36),
                        start_date      DATE,
                        end_date        DATE,
                        created_at      TIMESTAMP    NOT NULL,
                        updated_at      TIMESTAMP    NOT NULL
                    )
                    """);
            jdbc.execute("DROP TABLE assignment_migration_backup");

            log.info("DB migration complete. Re-run the CSV import to restore assignments with per-row categories.");
        } catch (Exception e) {
            log.error("Assignment migration failed: {}", e.getMessage(), e);
        }
    }

    private void migrateCommittedDays() {
        try {
            List<Map<String, Object>> rows = jdbc.queryForList(
                    "SELECT id, start_date, end_date FROM assignment WHERE committed_days IS NULL");
            if (rows.isEmpty()) return;

            log.info("DB migration: backfilling committed_days for {} existing assignments", rows.size());
            for (Map<String, Object> row : rows) {
                Object idObj    = row.get("id");
                Object startObj = row.get("start_date");
                Object endObj   = row.get("end_date");
                if (idObj == null || startObj == null || endObj == null) continue;
                LocalDate start = toLocalDate(startObj);
                LocalDate end   = toLocalDate(endObj);
                if (start == null || end == null) continue;
                int committed = Math.max(0, WorkingDayUtils.countWorkingDays(start, end) - 1);
                jdbc.update("UPDATE assignment SET committed_days = ? WHERE id = ?", committed, idObj.toString());
            }
            log.info("DB migration: committed_days backfill complete");
        } catch (Exception e) {
            log.error("committed_days migration failed: {}", e.getMessage(), e);
        }
    }

    private static LocalDate toLocalDate(Object value) {
        if (value == null) return null;
        if (value instanceof LocalDate ld) return ld;
        if (value instanceof Long l) {
            // SQLite JDBC returns DATE columns as epoch-milliseconds when stored as NUMERIC
            return l > 10_000_000L
                    ? LocalDate.ofEpochDay(l / 86_400_000L)
                    : LocalDate.ofEpochDay(l);
        }
        if (value instanceof Integer i) return LocalDate.ofEpochDay(i);
        try { return LocalDate.parse(value.toString()); } catch (Exception e) { return null; }
    }
}
