package com.example.demo.controller;

import com.example.demo.entity.OrderNotification;
import com.example.demo.service.AuthService;
import com.example.demo.service.DeliveryService;
import com.example.demo.service.NotificationService;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/alerts")
public class AlertController {

    private final DeliveryService deliveryService;
    private final NotificationService notificationService;
    private final AuthService authService;

    public AlertController(DeliveryService deliveryService,
                           NotificationService notificationService,
                           AuthService authService) {
        this.deliveryService = deliveryService;
        this.notificationService = notificationService;
        this.authService = authService;
    }

    @GetMapping("/live-feed")
    public List<Map<String, Object>> getLiveFeed(@RequestHeader("Authorization") String authHeader) {
        authService.requireRole(authHeader, "ADMIN", "OWNER");
        return deliveryService.getLiveAlertsFeed();
    }

    @GetMapping("/notifications")
    public List<OrderNotification> getPhoneNotifications(@RequestHeader("Authorization") String authHeader) {
        authService.requireRole(authHeader, "ADMIN", "OWNER");
        return notificationService.getRecentNotifications();
    }

    @PatchMapping("/{orderId}/read")
    public Map<String, Object> markRead(
            @RequestHeader("Authorization") String authHeader,
            @PathVariable Long orderId) {
        authService.requireRole(authHeader, "ADMIN", "OWNER");
        deliveryService.markAlertRead(orderId);
        return Map.of("read", true, "orderId", orderId);
    }
}
