package com.example.demo.service;

import com.example.demo.dto.CartDtos;
import com.example.demo.entity.ChargesConfig;
import com.example.demo.entity.MenuItem;
import com.example.demo.entity.MenuVariant;
import com.example.demo.exception.BadRequestException;
import com.example.demo.exception.ResourceNotFoundException;
import com.example.demo.repository.ChargesConfigRepository;
import com.example.demo.repository.MenuItemRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.*;

@Service
public class CartService {

    private final MenuItemRepository menuItemRepository;
    private final ChargesConfigRepository chargesConfigRepository;

    public CartService(MenuItemRepository menuItemRepository, ChargesConfigRepository chargesConfigRepository) {
        this.menuItemRepository = menuItemRepository;
        this.chargesConfigRepository = chargesConfigRepository;
    }

    public ChargesConfig getChargesConfig() {
        return chargesConfigRepository.findById(1L)
                .orElseGet(() -> chargesConfigRepository.save(ChargesConfig.builder().id(1L).build()));
    }

    @Transactional
    public ChargesConfig updateChargesConfig(CartDtos.ChargesConfigRequest req) {
        ChargesConfig cfg = getChargesConfig();
        if (req.getGstRatePercent() != null) cfg.setGstRatePercent(req.getGstRatePercent());
        if (req.getPackagingFee() != null) cfg.setPackagingFee(req.getPackagingFee());
        if (req.getDeliveryFee() != null) cfg.setDeliveryFee(req.getDeliveryFee());
        if (req.getFreeDeliveryThreshold() != null) cfg.setFreeDeliveryThreshold(req.getFreeDeliveryThreshold());
        if (req.getMinDeliveryOrder() != null) cfg.setMinDeliveryOrder(req.getMinDeliveryOrder());
        if (req.getDeliveryRadiusKm() != null) cfg.setDeliveryRadiusKm(req.getDeliveryRadiusKm());
        return chargesConfigRepository.save(cfg);
    }

    public CartDtos.CartQuoteResponse calculateQuote(CartDtos.CartQuoteRequest request) {
        ChargesConfig cfg = getChargesConfig();
        String orderType = request.getOrderType() != null ? request.getOrderType().trim().toUpperCase() : "TAKEAWAY";
        if (!List.of("DINE_IN", "TAKEAWAY", "DELIVERY").contains(orderType)) {
            throw new BadRequestException("Invalid orderType. Must be DINE_IN, TAKEAWAY, or DELIVERY");
        }

        List<CartDtos.QuotedLineItem> quotedItems = new ArrayList<>();
        BigDecimal subtotal = BigDecimal.ZERO;
        BigDecimal taxableSubtotal = BigDecimal.ZERO;
        boolean allTestItems = true;

        for (CartDtos.CartItemRequest reqItem : request.getItems()) {
            MenuItem menuItem = menuItemRepository.findById(reqItem.getMenuItemId())
                    .orElseThrow(() -> new ResourceNotFoundException("Menu item not found: " + reqItem.getMenuItemId()));
            if (!menuItem.isAvailable()) {
                throw new BadRequestException("Item currently sold out: " + menuItem.getName());
            }

            BigDecimal unitPrice = menuItem.getBasePrice();
            String resolvedVariant = "Regular";

            if (reqItem.getVariantName() != null && !reqItem.getVariantName().isBlank() && !menuItem.getVariants().isEmpty()) {
                MenuVariant variant = menuItem.getVariants().stream()
                        .filter(v -> v.getVariantName().equalsIgnoreCase(reqItem.getVariantName().trim()))
                        .findFirst()
                        .orElseThrow(() -> new BadRequestException(
                                "Variant '" + reqItem.getVariantName() + "' not found for " + menuItem.getName()));
                if (!variant.isAvailable()) {
                    throw new BadRequestException("Variant '" + variant.getVariantName() + "' is sold out for " + menuItem.getName());
                }
                unitPrice = variant.getPrice();
                resolvedVariant = variant.getVariantName();
            } else if (!menuItem.getVariants().isEmpty()) {
                MenuVariant first = menuItem.getVariants().get(0);
                unitPrice = first.getPrice();
                resolvedVariant = first.getVariantName();
            }

            BigDecimal qty = BigDecimal.valueOf(reqItem.getQuantity());
            BigDecimal lineTotal = unitPrice.multiply(qty).setScale(2, RoundingMode.HALF_UP);
            BigDecimal lineGst = BigDecimal.ZERO;
            if (!menuItem.isZeroGst() && !menuItem.isTestItem()) {
                lineGst = lineTotal.multiply(cfg.getGstRatePercent())
                        .divide(new BigDecimal("100"), 2, RoundingMode.HALF_UP);
                taxableSubtotal = taxableSubtotal.add(lineTotal);
            }
            if (!menuItem.isTestItem()) {
                allTestItems = false;
            }

            subtotal = subtotal.add(lineTotal);
            quotedItems.add(CartDtos.QuotedLineItem.builder()
                    .menuItemId(menuItem.getId())
                    .itemName(menuItem.getName())
                    .variantName(resolvedVariant)
                    .quantity(reqItem.getQuantity())
                    .unitPrice(unitPrice)
                    .lineTotal(lineTotal)
                    .gstAmount(lineGst)
                    .spicePreference(reqItem.getSpicePreference() != null ? reqItem.getSpicePreference() : menuItem.getSpiceLevel())
                    .isTestItem(menuItem.isTestItem())
                    .zeroGst(menuItem.isZeroGst())
                    .build());
        }

        // Promo calculation
        BigDecimal discountAmount = BigDecimal.ZERO;
        boolean promoApplied = false;
        String promoMessage = null;
        String promoCode = request.getPromoCode() != null ? request.getPromoCode().trim().toUpperCase() : null;

        if (promoCode != null && !promoCode.isBlank() && !allTestItems) {
            switch (promoCode) {
                case "TEJAS10" -> {
                    discountAmount = subtotal.multiply(new BigDecimal("0.10")).setScale(2, RoundingMode.HALF_UP);
                    promoApplied = true;
                    promoMessage = "10% off applied (TEJAS10)";
                }
                case "VIGNANA15" -> {
                    if (subtotal.compareTo(new BigDecimal("300")) >= 0) {
                        discountAmount = subtotal.multiply(new BigDecimal("0.15")).setScale(2, RoundingMode.HALF_UP);
                        promoApplied = true;
                        promoMessage = "15% Vignana Nagar special applied";
                    } else {
                        promoMessage = "Minimum order ₹300 required for VIGNANA15";
                    }
                }
                case "BIRYANI50" -> {
                    if (subtotal.compareTo(new BigDecimal("350")) >= 0) {
                        discountAmount = new BigDecimal("50.00");
                        promoApplied = true;
                        promoMessage = "Flat ₹50 off applied (BIRYANI50)";
                    } else {
                        promoMessage = "Minimum order ₹350 required for BIRYANI50";
                    }
                }
                default -> promoMessage = "Invalid promo code";
            }
        }

        BigDecimal packagingFee = BigDecimal.ZERO;
        BigDecimal deliveryFee = BigDecimal.ZERO;

        if (!allTestItems) {
            if ("TAKEAWAY".equals(orderType) || "DELIVERY".equals(orderType)) {
                packagingFee = cfg.getPackagingFee();
            }
            if ("DELIVERY".equals(orderType)) {
                if (subtotal.compareTo(cfg.getFreeDeliveryThreshold()) < 0) {
                    deliveryFee = cfg.getDeliveryFee();
                }
            }
        }

        // Recompute GST on taxable subtotal after discount proportionally
        BigDecimal gstAmount = BigDecimal.ZERO;
        if (taxableSubtotal.compareTo(BigDecimal.ZERO) > 0) {
            BigDecimal discountedTaxable = taxableSubtotal.subtract(discountAmount).max(BigDecimal.ZERO);
            gstAmount = discountedTaxable.multiply(cfg.getGstRatePercent())
                    .divide(new BigDecimal("100"), 2, RoundingMode.HALF_UP);
        }

        BigDecimal grandTotal = subtotal.subtract(discountAmount)
                .add(packagingFee)
                .add(deliveryFee)
                .add(gstAmount)
                .setScale(2, RoundingMode.HALF_UP);

        return CartDtos.CartQuoteResponse.builder()
                .items(quotedItems)
                .orderType(orderType)
                .promoCode(promoCode)
                .promoApplied(promoApplied)
                .promoMessage(promoMessage)
                .subtotal(subtotal)
                .discountAmount(discountAmount)
                .packagingFee(packagingFee)
                .deliveryFee(deliveryFee)
                .gstAmount(gstAmount)
                .grandTotal(grandTotal)
                .containsOnlyTestItem(allTestItems)
                .build();
    }

    public Map<String, Object> validateCart(CartDtos.CartQuoteRequest request) {
        List<String> issues = new ArrayList<>();
        for (CartDtos.CartItemRequest itemReq : request.getItems()) {
            Optional<MenuItem> opt = menuItemRepository.findById(itemReq.getMenuItemId());
            if (opt.isEmpty()) {
                issues.add("Item ID " + itemReq.getMenuItemId() + " no longer exists.");
                continue;
            }
            MenuItem item = opt.get();
            if (!item.isAvailable()) {
                issues.add(item.getName() + " is currently sold out.");
            }
        }
        Map<String, Object> res = new LinkedHashMap<>();
        res.put("valid", issues.isEmpty());
        res.put("issues", issues);
        if (issues.isEmpty()) {
            res.put("quote", calculateQuote(request));
        }
        return res;
    }

    public CartDtos.CartQuoteResponse applyPromo(CartDtos.PromoRequest request) {
        CartDtos.CartQuoteRequest quoteReq = CartDtos.CartQuoteRequest.builder()
                .items(request.getItems())
                .orderType(request.getOrderType())
                .promoCode(request.getPromoCode())
                .build();
        return calculateQuote(quoteReq);
    }

    public CartDtos.CartQuoteResponse quickTestChocolateCart() {
        MenuItem testChoc = menuItemRepository.findFirstByIsTestItemTrue()
                .orElseThrow(() -> new ResourceNotFoundException("Test Chocolate item not seeded"));
        CartDtos.CartQuoteRequest req = CartDtos.CartQuoteRequest.builder()
                .orderType("TAKEAWAY")
                .items(List.of(CartDtos.CartItemRequest.builder()
                        .menuItemId(testChoc.getId())
                        .variantName("Regular")
                        .quantity(1)
                        .spicePreference("NA")
                        .build()))
                .build();
        return calculateQuote(req);
    }
}
