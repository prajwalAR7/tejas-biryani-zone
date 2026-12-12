package com.example.demo.controller;

import com.example.demo.dto.CartDtos;
import com.example.demo.dto.OrderDtos;
import com.example.demo.entity.CustomerOrder;
import com.example.demo.service.AuthService;
import com.example.demo.service.OrderService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/orders")
public class OrderController {

    private final OrderService orderService;
    private final AuthService authService;

    public OrderController(OrderService orderService, AuthService authService) {
        this.orderService = orderService;
        this.authService = authService;
    }

    // 16. POST /api/orders
    @PostMapping
    public ResponseEntity<CustomerOrder> createOrder(@Valid @RequestBody OrderDtos.CreateOrderRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(orderService.createOrder(request));
    }

    // 17. GET /api/orders
    @GetMapping
    public List<CustomerOrder> listOrders(
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String monthKey,
            @RequestParam(required = false) String orderType,
            @RequestParam(required = false) String phone) {
        return orderService.listOrders(status, monthKey, orderType, phone);
    }

    // 24. GET /api/orders/months (declared before /{id} for clean routing)
    @GetMapping("/months")
    public List<String> getOrderMonths() {
        return orderService.getDistinctMonths();
    }

    // 19. GET /api/orders/code/{orderCode}
    @GetMapping("/code/{orderCode}")
    public CustomerOrder getOrderByCode(@PathVariable String orderCode) {
        return orderService.getOrderByCode(orderCode);
    }

    // 20. GET /api/orders/by-phone/{phone}
    @GetMapping("/by-phone/{phone}")
    public List<CustomerOrder> getOrdersByPhone(@PathVariable String phone) {
        return orderService.getOrdersByPhone(phone);
    }

    // 18. GET /api/orders/{id}
    @GetMapping("/{id}")
    public CustomerOrder getOrderById(@PathVariable Long id) {
        return orderService.getOrderById(id);
    }

    // 21. PATCH /api/orders/{id}/cancel
    @PatchMapping("/{id}/cancel")
    public CustomerOrder cancelOrder(@PathVariable Long id) {
        return orderService.cancelOrder(id);
    }

    // 22. POST /api/orders/{id}/repeat
    @PostMapping("/{id}/repeat")
    public CartDtos.CartQuoteResponse repeatOrder(@PathVariable Long id) {
        return orderService.repeatOrder(id);
    }

    // 23. GET /api/orders/{id}/receipt
    @GetMapping("/{id}/receipt")
    public Map<String, Object> getReceipt(@PathVariable Long id) {
        return orderService.getDigitalReceipt(id);
    }

    // 25. DELETE /api/orders/{id}
    @DeleteMapping("/{id}")
    public ResponseEntity<Map<String, Object>> deleteOrder(@PathVariable Long id) {
        orderService.deleteOrder(id);
        return ResponseEntity.ok(Map.of("deleted", true, "id", id));
    }

    // PATCH /api/orders/{id}/delivery-stage
    @PatchMapping("/{id}/delivery-stage")
    public CustomerOrder updateDeliveryStage(
            @RequestHeader("Authorization") String authHeader,
            @PathVariable Long id,
            @Valid @RequestBody OrderDtos.DeliveryStageRequest request) {
        authService.requireRole(authHeader, "ADMIN", "OWNER", "DELIVERY");
        return orderService.updateDeliveryStage(id, request);
    }
}
