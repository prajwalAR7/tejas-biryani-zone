package com.example.demo.controller;

import com.example.demo.dto.AuthDtos;
import com.example.demo.entity.AppUser;
import com.example.demo.service.AuthService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    @PostMapping("/register")
    public ResponseEntity<Map<String, Object>> register(@Valid @RequestBody AuthDtos.RegisterRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(authService.registerCustomer(request));
    }

    @PostMapping("/login")
    public Map<String, Object> login(@Valid @RequestBody AuthDtos.LoginRequest request) {
        return authService.login(request);
    }

    @GetMapping("/me")
    public AppUser me(@RequestHeader("Authorization") String authHeader) {
        return authService.getCurrentUser(authHeader);
    }

    @PostMapping("/me/addresses")
    public AppUser addAddress(
            @RequestHeader("Authorization") String authHeader,
            @Valid @RequestBody AuthDtos.AddAddressRequest request) {
        return authService.addCustomerAddress(authHeader, request.getAddress());
    }

    @GetMapping("/users/delivery-boys")
    public List<AppUser> getDeliveryBoys(@RequestHeader("Authorization") String authHeader) {
        return authService.listDeliveryBoys(authHeader);
    }
}
