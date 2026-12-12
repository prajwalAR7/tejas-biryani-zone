package com.example.demo.controller;

import com.example.demo.dto.OwnerDtos;
import com.example.demo.service.OwnerService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api")
public class OwnerController {

    private final OwnerService ownerService;

    public OwnerController(OwnerService ownerService) {
        this.ownerService = ownerService;
    }

    // 58. POST /api/owner/auth/verify-pin
    @PostMapping("/owner/auth/verify-pin")
    public Map<String, Object> verifyPin(@Valid @RequestBody OwnerDtos.VerifyPinRequest request) {
        return ownerService.verifyPin(request.getPin());
    }

    // 59. GET /api/owner/dashboard/overview
    @GetMapping("/owner/dashboard/overview")
    public Map<String, Object> getDashboardOverview() {
        return ownerService.getDashboardOverview();
    }

    // 60. GET /api/owner/analytics/top-items
    @GetMapping("/owner/analytics/top-items")
    public List<Map<String, Object>> getTopItems(@RequestParam(defaultValue = "10") int limit) {
        return ownerService.getTopItems(limit);
    }

    // 61. GET /api/owner/analytics/payment-breakdown
    @GetMapping("/owner/analytics/payment-breakdown")
    public Map<String, BigDecimal> getPaymentBreakdown() {
        return ownerService.getPaymentBreakdown();
    }

    // 62. GET /api/owner/analytics/order-types
    @GetMapping("/owner/analytics/order-types")
    public Map<String, Long> getOrderTypeBreakdown() {
        return ownerService.getOrderTypeBreakdown();
    }

    // 63. GET /api/owner/branch-info
    @GetMapping("/owner/branch-info")
    public Map<String, Object> getBranchInfo() {
        return ownerService.getBranchInfo();
    }

    // 64. GET /api/health
    @GetMapping("/health")
    public Map<String, Object> health() {
        return ownerService.getHealth();
    }
}
