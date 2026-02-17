package com.bandwidth.planner.controller;

import com.bandwidth.planner.dto.response.BandwidthResponse;
import com.bandwidth.planner.service.BandwidthService;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;

@RestController
@RequestMapping("/api/dashboard")
public class DashboardController {

    private final BandwidthService bandwidthService;

    public DashboardController(BandwidthService bandwidthService) {
        this.bandwidthService = bandwidthService;
    }

    @GetMapping("/bandwidth")
    public BandwidthResponse getBandwidth(
            @RequestParam String startDate,
            @RequestParam String endDate) {
        return bandwidthService.computeDashboard(LocalDate.parse(startDate), LocalDate.parse(endDate));
    }
}
