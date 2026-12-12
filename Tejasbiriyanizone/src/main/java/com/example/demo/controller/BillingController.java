package com.example.demo.controller;

import com.example.demo.dto.OrderDtos;
import com.example.demo.entity.CustomerOrder;
import com.example.demo.service.AuthService;
import com.example.demo.service.OrderService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/billing")
public class BillingController {

    private final OrderService orderService;
    private final AuthService authService;

    public BillingController(OrderService orderService, AuthService authService) {
        this.orderService = orderService;
        this.authService = authService;
    }

    @PostMapping("/manual-bills")
    public ResponseEntity<CustomerOrder> createManualBill(
            @RequestHeader("Authorization") String authHeader,
            @Valid @RequestBody OrderDtos.ManualBillRequest request) {
        AuthService.Claims claims = authService.requireRole(authHeader, "ADMIN", "OWNER");
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(orderService.createManualBill(request, claims.username()));
    }
}
