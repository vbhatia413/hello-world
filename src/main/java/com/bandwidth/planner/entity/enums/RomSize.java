package com.bandwidth.planner.entity.enums;

public enum RomSize {
    XS(0, 10, 1, 2, 1, 3, false),
    S(10, 20, 2, 4, 3, 6, false),
    M(20, 40, 4, 8, 6, 12, false),
    ML(40, 70, 8, 14, 6, 12, false),
    L(70, 120, 14, 24, null, null, false),
    XL(120, 190, 24, 38, null, null, false),
    XXL(190, 384, 38, 78, null, null, true),
    XXXL(385, null, 78, null, null, null, true);

    private final int minLoeDays;
    private final Integer maxLoeDays;
    private final int minLoeWeeks;
    private final Integer maxLoeWeeks;
    private final Integer minElapsedWeeks;
    private final Integer maxElapsedWeeks;
    private final boolean requiresDecomposition;

    RomSize(int minLoeDays, Integer maxLoeDays,
            int minLoeWeeks, Integer maxLoeWeeks,
            Integer minElapsedWeeks, Integer maxElapsedWeeks,
            boolean requiresDecomposition) {
        this.minLoeDays = minLoeDays;
        this.maxLoeDays = maxLoeDays;
        this.minLoeWeeks = minLoeWeeks;
        this.maxLoeWeeks = maxLoeWeeks;
        this.minElapsedWeeks = minElapsedWeeks;
        this.maxElapsedWeeks = maxElapsedWeeks;
        this.requiresDecomposition = requiresDecomposition;
    }

    public int getMinLoeDays() { return minLoeDays; }
    public Integer getMaxLoeDays() { return maxLoeDays; }
    public int getMinLoeWeeks() { return minLoeWeeks; }
    public Integer getMaxLoeWeeks() { return maxLoeWeeks; }
    public Integer getMinElapsedWeeks() { return minElapsedWeeks; }
    public Integer getMaxElapsedWeeks() { return maxElapsedWeeks; }
    public boolean isRequiresDecomposition() { return requiresDecomposition; }
}
