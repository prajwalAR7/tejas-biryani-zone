package com.example.demo.config;

import com.example.demo.entity.*;
import com.example.demo.repository.*;
import com.example.demo.service.LedgerService;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Component
@RequiredArgsConstructor
public class DataSeeder implements CommandLineRunner {

    private final MenuItemRepository menuItemRepository;
    private final ChargesConfigRepository chargesConfigRepository;
    private final KitchenOperationStateRepository kitchenStateRepository;
    private final CustomerOrderRepository orderRepository;
    private final LedgerService ledgerService;

    @Override
    @Transactional
    public void run(String... args) {
        if (chargesConfigRepository.count() == 0) {
            chargesConfigRepository.save(ChargesConfig.builder().id(1L).build());
        }

        if (kitchenStateRepository.count() == 0) {
            kitchenStateRepository.save(KitchenOperationState.builder()
                    .id(1L)
                    .handiStatus("FRESH_DUM_READY")
                    .handiBannerNote("Fresh Donne & Hyderabadi Dum Biryani Handi just opened at Vignana Nagar!")
                    .openTime("11:30")
                    .closeTime("23:00")
                    .isOpen(true)
                    .temporarilyPaused(false)
                    .updatedAt(LocalDateTime.now())
                    .build());
        }

        if (menuItemRepository.count() == 0) {
            seedMenu();
        }

        if (orderRepository.count() == 0) {
            seedOrdersAndLedger();
        }
    }

    private void seedMenu() {
        MenuItem chickenDum = MenuItem.builder()
                .name("Tejas Special Chicken Dum Biryani")
                .category("Biryanis")
                .description("Slow-cooked basmati rice layered with marinated chicken, saffron, and Vignana Nagar signature masala.")
                .basePrice(new BigDecimal("210.00"))
                .isVeg(false)
                .spiceLevel("MEDIUM")
                .build();
        chickenDum.addVariant(MenuVariant.builder().variantName("Single").price(new BigDecimal("210.00")).serves("1 Person").build());
        chickenDum.addVariant(MenuVariant.builder().variantName("Full").price(new BigDecimal("360.00")).serves("2 Persons").build());
        chickenDum.addVariant(MenuVariant.builder().variantName("Family").price(new BigDecimal("690.00")).serves("4-5 Persons").build());

        MenuItem muttonDonne = MenuItem.builder()
                .name("Nati Style Mutton Donne Biryani")
                .category("Biryanis")
                .description("Bengaluru-style aromatic green masala seeraga samba rice with tender bone-in mutton.")
                .basePrice(new BigDecimal("290.00"))
                .isVeg(false)
                .spiceLevel("SPICY")
                .build();
        muttonDonne.addVariant(MenuVariant.builder().variantName("Single").price(new BigDecimal("290.00")).serves("1 Person").build());
        muttonDonne.addVariant(MenuVariant.builder().variantName("Full").price(new BigDecimal("490.00")).serves("2 Persons").build());
        muttonDonne.addVariant(MenuVariant.builder().variantName("Family").price(new BigDecimal("920.00")).serves("4-5 Persons").build());

        MenuItem paneerBiryani = MenuItem.builder()
                .name("Paneer Tikka Dum Biryani")
                .category("Biryanis")
                .description("Char-grilled paneer cubes cooked with fragrant basmati rice, mint, and caramelized onions.")
                .basePrice(new BigDecimal("190.00"))
                .isVeg(true)
                .spiceLevel("MEDIUM")
                .build();
        paneerBiryani.addVariant(MenuVariant.builder().variantName("Single").price(new BigDecimal("190.00")).serves("1 Person").build());
        paneerBiryani.addVariant(MenuVariant.builder().variantName("Full").price(new BigDecimal("330.00")).serves("2 Persons").build());

        MenuItem kabab = MenuItem.builder()
                .name("Bengaluru Crispy Chicken Kabab")
                .category("Starters")
                .description("Deep-fried spiced chicken chunks tossed with curry leaves and green chillies.")
                .basePrice(new BigDecimal("160.00"))
                .isVeg(false)
                .spiceLevel("SPICY")
                .build();
        kabab.addVariant(MenuVariant.builder().variantName("Half").price(new BigDecimal("160.00")).serves("6 pcs").build());
        kabab.addVariant(MenuVariant.builder().variantName("Full").price(new BigDecimal("290.00")).serves("12 pcs").build());

        MenuItem gobi65 = MenuItem.builder()
                .name("Gobi 65 Pepper Fry")
                .category("Starters")
                .description("Crispy cauliflower florets tossed in crushed black pepper and garlic.")
                .basePrice(new BigDecimal("140.00"))
                .isVeg(true)
                .spiceLevel("MEDIUM")
                .build();

        MenuItem butterChicken = MenuItem.builder()
                .name("Butter Chicken Masala")
                .category("Curries")
                .description("Rich tomato-cashew gravy with tandoori chicken tikka.")
                .basePrice(new BigDecimal("240.00"))
                .isVeg(false)
                .spiceLevel("MILD")
                .build();

        MenuItem naan = MenuItem.builder()
                .name("Garlic Butter Naan")
                .category("Breads")
                .description("Tandoor-baked flatbread brushed with roasted garlic butter.")
                .basePrice(new BigDecimal("55.00"))
                .isVeg(true)
                .spiceLevel("NA")
                .build();

        MenuItem royalCombo = MenuItem.builder()
                .name("Vignana Nagar Executive Biryani Combo")
                .category("Combos")
                .description("Single Chicken Dum Biryani + 3 pcs Kabab + Raita + Gulab Jamun.")
                .basePrice(new BigDecimal("299.00"))
                .isVeg(false)
                .spiceLevel("MEDIUM")
                .build();

        MenuItem jamun = MenuItem.builder()
                .name("Double Ka Meetha / Gulab Jamun (2 pcs)")
                .category("Desserts")
                .description("Warm khoya gulab jamuns soaked in cardamom-saffron syrup.")
                .basePrice(new BigDecimal("70.00"))
                .isVeg(true)
                .spiceLevel("NA")
                .build();

        MenuItem testChocolate = MenuItem.builder()
                .name("Test Chocolate")
                .category("Test Items")
                .description("₹1.00 Test Chocolate (0% GST) for Razorpay & Monthly Ledger verification.")
                .basePrice(new BigDecimal("1.00"))
                .isVeg(true)
                .available(true)
                .spiceLevel("NA")
                .isTestItem(true)
                .zeroGst(true)
                .build();
        testChocolate.addVariant(MenuVariant.builder().variantName("Regular").price(new BigDecimal("1.00")).serves("1 pc").build());

        menuItemRepository.saveAll(List.of(
                chickenDum, muttonDonne, paneerBiryani, kabab, gobi65,
                butterChicken, naan, royalCombo, jamun, testChocolate
        ));
    }

    private void seedOrdersAndLedger() {
        MenuItem chickenDum = menuItemRepository.findAll().stream()
                .filter(m -> m.getName().contains("Chicken Dum"))
                .findFirst().orElseThrow();
        MenuItem muttonDonne = menuItemRepository.findAll().stream()
                .filter(m -> m.getName().contains("Mutton Donne"))
                .findFirst().orElseThrow();
        MenuItem testChoc = menuItemRepository.findFirstByIsTestItemTrue().orElseThrow();

        // Oct-2026
        createSeededPaidOrder("TBZ-20261015-001", "Oct-2026", LocalDateTime.of(2026, 10, 15, 13, 20),
                "Arjun Rao", "9845011111", "DELIVERY", "RAZORPAY_UPI",
                chickenDum, "Full", 1, new BigDecimal("360.00"), new BigDecimal("20.00"), new BigDecimal("30.00"),
                new BigDecimal("18.00"), new BigDecimal("428.00"), "COMPLETED", false);

        createSeededPaidOrder("TBZ-20261024-002", "Oct-2026", LocalDateTime.of(2026, 10, 24, 20, 10),
                "Sneha Kulkarni", "9845022222", "DINE_IN", "CASH",
                muttonDonne, "Single", 2, new BigDecimal("580.00"), BigDecimal.ZERO, BigDecimal.ZERO,
                new BigDecimal("29.00"), new BigDecimal("609.00"), "COMPLETED", false);

        // Nov-2026
        createSeededPaidOrder("TBZ-20261108-003", "Nov-2026", LocalDateTime.of(2026, 11, 8, 19, 45),
                "Karthik Shetty", "9845033333", "TAKEAWAY", "CARD",
                chickenDum, "Family", 1, new BigDecimal("690.00"), new BigDecimal("20.00"), BigDecimal.ZERO,
                new BigDecimal("34.50"), new BigDecimal("744.50"), "COMPLETED", false);

        createSeededPaidOrder("TBZ-20261119-004", "Nov-2026", LocalDateTime.of(2026, 11, 19, 14, 5),
                "Divya Nair", "9845044444", "DELIVERY", "RAZORPAY_UPI",
                muttonDonne, "Full", 1, new BigDecimal("490.00"), new BigDecimal("20.00"), new BigDecimal("30.00"),
                new BigDecimal("24.50"), new BigDecimal("564.50"), "COMPLETED", false);

        // Dec-2026 (including ₹1 Test Chocolate & live KOT orders)
        createSeededPaidOrder("TBZ-20261205-005", "Dec-2026", LocalDateTime.of(2026, 12, 5, 13, 10),
                "Prajwal A R", "9845055555", "TAKEAWAY", "TEST",
                testChoc, "Regular", 1, new BigDecimal("1.00"), BigDecimal.ZERO, BigDecimal.ZERO,
                BigDecimal.ZERO, new BigDecimal("1.00"), "COMPLETED", true);

        createSeededPaidOrder("TBZ-20261209-006", "Dec-2026", LocalDateTime.now().minusMinutes(12),
                "Rahul Verma", "9845066666", "DINE_IN", "RAZORPAY_UPI",
                chickenDum, "Full", 1, new BigDecimal("360.00"), BigDecimal.ZERO, BigDecimal.ZERO,
                new BigDecimal("18.00"), new BigDecimal("378.00"), "PREPARING", false);

        createSeededPaidOrder("TBZ-20261209-007", "Dec-2026", LocalDateTime.now().minusMinutes(4),
                "Meera Iyer", "9845077777", "TAKEAWAY", "RAZORPAY_UPI",
                muttonDonne, "Single", 1, new BigDecimal("290.00"), new BigDecimal("20.00"), BigDecimal.ZERO,
                new BigDecimal("14.50"), new BigDecimal("324.50"), "NEW", false);
    }

    private void createSeededPaidOrder(String code, String monthKey, LocalDateTime paidAt,
                                       String name, String phone, String orderType, String paymentMode,
                                       MenuItem item, String variant, int qty,
                                       BigDecimal subtotal, BigDecimal pkg, BigDecimal del,
                                       BigDecimal gst, BigDecimal grandTotal, String kotStatus, boolean isTest) {
        CustomerOrder order = CustomerOrder.builder()
                .orderCode(code)
                .customerName(name)
                .customerPhone(phone)
                .orderType(orderType)
                .status("PAID")
                .kotStatus(kotStatus)
                .estimatedPrepMinutes(isTest ? 2 : 20)
                .subtotal(subtotal)
                .discountAmount(BigDecimal.ZERO)
                .packagingFee(pkg)
                .deliveryFee(del)
                .gstAmount(gst)
                .grandTotal(grandTotal)
                .paymentStatus("PAID")
                .paymentMode(paymentMode)
                .razorpayPaymentId("pay_seed_" + code)
                .monthKey(monthKey)
                .createdAt(paidAt.minusMinutes(2))
                .paidAt(paidAt)
                .build();

        order.addItem(OrderItem.builder()
                .menuItemId(item.getId())
                .itemName(item.getName())
                .variantName(variant)
                .quantity(qty)
                .unitPrice(subtotal.divide(BigDecimal.valueOf(qty)))
                .lineTotal(subtotal)
                .gstAmount(gst)
                .spicePreference(item.getSpiceLevel())
                .isTestItem(isTest)
                .build());

        CustomerOrder saved = orderRepository.save(order);
        ledgerService.syncOrderToLedger(saved);
    }
}
