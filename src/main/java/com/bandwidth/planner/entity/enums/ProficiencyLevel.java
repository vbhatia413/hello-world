package com.bandwidth.planner.entity.enums;

public enum ProficiencyLevel {
    EXPERT(3),
    INTERMEDIATE(2),
    BEGINNER(1);

    private final int weight;

    ProficiencyLevel(int weight) {
        this.weight = weight;
    }

    public int getWeight() {
        return weight;
    }
}
