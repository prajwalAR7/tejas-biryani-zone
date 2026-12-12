package com.example.demo.controller;

import com.example.demo.dto.DeliveryDtos;
import com.example.demo.entity.CustomerOrder;
import com.example.demo.service.AuthService;
import com.example.demo.service.DeliveryService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/delivery")
public class DeliveryController {

    private final DeliveryService deliveryService;
    private final AuthService authService;

    public DeliveryController(DeliveryService deliveryService, AuthService authService) {
        this.deliveryService = deliveryService;
        this.authService = authService;
    }

    @PostMapping("/orders/{orderId}/location")
    public Map<String, Object> updateRiderLocation(
            @RequestHeader("Authorization") String authHeader,
            @PathVariable Long orderId,
            @Valid @RequestBody DeliveryDtos.RiderLocationRequest request) {
        AuthService.Claims claims = authService.requireRole(authHeader, "DELIVERY", "ADMIN", "OWNER");
        return deliveryService.updateRiderLocation(orderId, claims.userId(), claims.fullName(), request);
    }

    @GetMapping("/orders/{orderId}/tracking")
    public Map<String, Object> getOrderTracking(@PathVariable Long orderId) {
        return deliveryService.getOrderTracking(orderId);
    }

    @GetMapping("/my-orders")
    public List<CustomerOrder> getMyAssignedOrders(@RequestHeader("Authorization") String authHeader) {
        AuthService.Claims claims = authService.requireRole(authHeader, "DELIVERY", "ADMIN", "OWNER");
        return deliveryService.getAssignedOrdersForRider(claims.userId());
    }
}
