package com.example.demo.controller;

import com.example.demo.dto.KitchenDtos;
import com.example.demo.entity.CustomerOrder;
import com.example.demo.entity.KitchenOperationState;
import com.example.demo.service.KitchenService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/kitchen")
public class KitchenController {

    private final KitchenService kitchenService;

    public KitchenController(KitchenService kitchenService) {
        this.kitchenService = kitchenService;
    }

    // 42. GET /api/kitchen/queue
    @GetMapping("/queue")
    public List<CustomerOrder> getKotQueue() {
        return kitchenService.getActiveKotQueue();
    }

    // 43. PATCH /api/kitchen/orders/{id}/status
    @PatchMapping("/orders/{id}/status")
    public CustomerOrder updateKotStatus(
            @PathVariable Long id,
            @Valid @RequestBody KitchenDtos.KotStatusRequest request) {
        return kitchenService.updateKotStatus(id, request.getKotStatus());
    }

    // 44. PATCH /api/kitchen/orders/{id}/prep-time
    @PatchMapping("/orders/{id}/prep-time")
    public CustomerOrder updatePrepTime(
            @PathVariable Long id,
            @Valid @RequestBody KitchenDtos.PrepTimeRequest request) {
        return kitchenService.updatePrepTime(id, request.getEstimatedPrepMinutes());
    }

    // 45. GET /api/kitchen/handi-status
    @GetMapping("/handi-status")
    public KitchenOperationState getHandiStatus() {
        return kitchenService.getKitchenState();
    }

    // 46. PUT /api/kitchen/handi-status
    @PutMapping("/handi-status")
    public KitchenOperationState updateHandiStatus(@Valid @RequestBody KitchenDtos.HandiStatusRequest request) {
        return kitchenService.updateHandiStatus(request);
    }

    // 47. GET /api/kitchen/store-hours
    @GetMapping("/store-hours")
    public KitchenOperationState getStoreHours() {
        return kitchenService.getKitchenState();
    }

    // 48. PUT /api/kitchen/store-hours
    @PutMapping("/store-hours")
    public KitchenOperationState updateStoreHours(@RequestBody KitchenDtos.StoreHoursRequest request) {
        return kitchenService.updateStoreHours(request);
    }

    // 49. GET /api/kitchen/summary
    @GetMapping("/summary")
    public Map<String, Object> getKitchenSummary() {
        return kitchenService.getKitchenSummary();
    }
}
