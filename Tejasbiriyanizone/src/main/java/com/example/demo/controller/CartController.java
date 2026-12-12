package com.example.demo.controller;

import com.example.demo.dto.CartDtos;
import com.example.demo.entity.ChargesConfig;
import com.example.demo.service.CartService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/cart")
public class CartController {

    private final CartService cartService;

    public CartController(CartService cartService) {
        this.cartService = cartService;
    }

    // 10. POST /api/cart/quote
    @PostMapping("/quote")
    public CartDtos.CartQuoteResponse getQuote(@Valid @RequestBody CartDtos.CartQuoteRequest request) {
        return cartService.calculateQuote(request);
    }

    // 11. POST /api/cart/validate
    @PostMapping("/validate")
    public Map<String, Object> validateCart(@Valid @RequestBody CartDtos.CartQuoteRequest request) {
        return cartService.validateCart(request);
    }

    // 12. POST /api/cart/apply-promo
    @PostMapping("/apply-promo")
    public CartDtos.CartQuoteResponse applyPromo(@Valid @RequestBody CartDtos.PromoRequest request) {
        return cartService.applyPromo(request);
    }

    // 13. GET /api/cart/charges-config
    @GetMapping("/charges-config")
    public ChargesConfig getChargesConfig() {
        return cartService.getChargesConfig();
    }

    // 14. PUT /api/cart/charges-config
    @PutMapping("/charges-config")
    public ChargesConfig updateChargesConfig(@RequestBody CartDtos.ChargesConfigRequest request) {
        return cartService.updateChargesConfig(request);
    }

    // 15. POST /api/cart/quick-test-chocolate
    @PostMapping("/quick-test-chocolate")
    public CartDtos.CartQuoteResponse quickTestChocolate() {
        return cartService.quickTestChocolateCart();
    }
}
