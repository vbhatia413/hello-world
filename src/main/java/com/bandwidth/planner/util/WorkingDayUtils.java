package com.bandwidth.planner.util;

import java.time.DayOfWeek;
import java.time.LocalDate;

public final class WorkingDayUtils {

    private WorkingDayUtils() {}

    public static int countWorkingDays(LocalDate start, LocalDate end) {
        int count = 0;
        LocalDate d = start;
        while (!d.isAfter(end)) {
            DayOfWeek dow = d.getDayOfWeek();
            if (dow != DayOfWeek.SATURDAY && dow != DayOfWeek.SUNDAY) count++;
            d = d.plusDays(1);
        }
        return count;
    }
}
