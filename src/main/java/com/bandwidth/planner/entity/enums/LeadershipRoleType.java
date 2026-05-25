package com.bandwidth.planner.entity.enums;

public enum LeadershipRoleType {
    TECHNICAL_LEAD("Technical Lead"),
    SCRUM_LEAD("Scrum Lead / Master");

    private final String label;

    LeadershipRoleType(String label) { this.label = label; }
    public String getLabel() { return label; }
}
