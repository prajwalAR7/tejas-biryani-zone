package com.example.demo.config;

import com.example.demo.entity.*;
import com.example.demo.repository.*;
import com.example.demo.service.AuthService;
import com.example.demo.service.LedgerService;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Component
public class DataSeeder implements CommandLineRunner {

    private final MenuItemRepository menuItemRepository;
    private final ChargesConfigRepository chargesConfigRepository;
    private final KitchenOperationStateRepository kitchenStateRepository;
    private final CustomerOrderRepository orderRepository;
    private final AppUserRepository userRepository;
    private final AuthService authService;
    private final LedgerService ledgerService;

    public DataSeeder(MenuItemRepository menuItemRepository,
                      ChargesConfigRepository chargesConfigRepository,
                      KitchenOperationStateRepository kitchenStateRepository,
                      CustomerOrderRepository orderRepository,
                      AppUserRepository userRepository,
                      AuthService authService,
                      LedgerService ledgerService) {
        this.menuItemRepository = menuItemRepository;
        this.chargesConfigRepository = chargesConfigRepository;
        this.kitchenStateRepository = kitchenStateRepository;
        this.orderRepository = orderRepository;
        this.userRepository = userRepository;
        this.authService = authService;
        this.ledgerService = ledgerService;
    }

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

        seedUsers();
        seedMenu();

        if (orderRepository.count() == 0) {
            seedOrdersAndLedger();
        }
    }

    private void seedUsers() {
        if (!userRepository.existsByUsernameIgnoreCase("tejasadmin")) {
            userRepository.save(AppUser.builder()
                    .username("tejasadmin")
                    .passwordHash(authService.hashPassword("admin@tejasbiriyani"))
                    .fullName("Tejas Admin")
                    .phone("9845012345")
                    .email("admin@tejasbiryani.in")
                    .role("ADMIN")
                    .active(true)
                    .createdAt(LocalDateTime.now())
                    .build());
        }

        if (!userRepository.existsByUsernameIgnoreCase("manjunathak")) {
            userRepository.save(AppUser.builder()
                    .username("manjunathak")
                    .passwordHash(authService.hashPassword("manjunathtejas"))
                    .fullName("Manjunath K (Owner)")
                    .phone("9019722495")
                    .email("owner@tejasbiryani.in")
                    .role("OWNER")
                    .active(true)
                    .createdAt(LocalDateTime.now())
                    .build());
        }

        if (!userRepository.existsByUsernameIgnoreCase("rider1")) {
            userRepository.save(AppUser.builder()
                    .username("rider1")
                    .passwordHash(authService.hashPassword("rider123"))
                    .fullName("Ramesh Kumar")
                    .phone("9845099001")
                    .role("DELIVERY")
                    .vehicleInfo("KA-03-TB-4411 (Activa)")
                    .active(true)
                    .createdAt(LocalDateTime.now())
                    .build());
        }

        if (!userRepository.existsByUsernameIgnoreCase("rider2")) {
            userRepository.save(AppUser.builder()
                    .username("rider2")
                    .passwordHash(authService.hashPassword("rider123"))
                    .fullName("Suresh Babu")
                    .phone("9845099002")
                    .role("DELIVERY")
                    .vehicleInfo("KA-03-TB-8822 (Splendor)")
                    .active(true)
                    .createdAt(LocalDateTime.now())
                    .build());
        }

        if (!userRepository.existsByUsernameIgnoreCase("priyacustomer")) {
            userRepository.save(AppUser.builder()
                    .username("priyacustomer")
                    .passwordHash(authService.hashPassword("customer123"))
                    .fullName("Priya Sharma")
                    .phone("9845077889")
                    .email("priya@example.com")
                    .role("CUSTOMER")
                    .savedAddresses(List.of(
                            "Flat 204, Sai Residency, 6th Cross, Vignana Nagar, Bengaluru - 560075",
                            "Tech Park Gate 2, Bagmane Constellation, Mahadevapura, Bengaluru"
                    ))
                    .active(true)
                    .createdAt(LocalDateTime.now())
                    .build());
        }
    }

    private void seedMenu() {
        // Clean up any legacy "Test Chocolate" / "Test Items" rows if upgrading an existing DB
        menuItemRepository.findAll().stream()
                .filter(m -> "Test Items".equalsIgnoreCase(m.getCategory()) || "Test Chocolate".equalsIgnoreCase(m.getName()))
                .forEach(menuItemRepository::delete);

        if (menuItemRepository.count() > 0) {
            // Ensure Mini Chocolate Bite exists under Desserts & Beverages
            boolean hasMiniChoc = menuItemRepository.findAll().stream()
                    .anyMatch(m -> "Mini Chocolate Bite".equalsIgnoreCase(m.getName()));
            if (!hasMiniChoc) {
                MenuItem miniChoc = MenuItem.builder()
                        .name("Mini Chocolate Bite")
                        .category("Desserts & Beverages")
                        .description("Rich bite-sized dark chocolate truffle treat to finish your biryani meal.")
                        .basePrice(new BigDecimal("1.00"))
                        .isVeg(true)
                        .available(true)
                        .spiceLevel("NA")
                        .isTestItem(true)
                        .zeroGst(true)
                        .build();
                miniChoc.addVariant(MenuVariant.builder().variantName("Regular").price(new BigDecimal("1.00")).serves("1 pc").build());
                menuItemRepository.save(miniChoc);
            }
            return;
        }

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

        MenuItem doubleKaMeetha = MenuItem.builder()
                .name("Double Ka Meetha")
                .category("Desserts & Beverages")
                .description("Hyderabadi saffron bread pudding topped with roasted cashews and khoya.")
                .basePrice(new BigDecimal("85.00"))
                .isVeg(true)
                .spiceLevel("NA")
                .build();

        MenuItem qubani = MenuItem.builder()
                .name("Qubani Ka Meetha")
                .category("Desserts & Beverages")
                .description("Slow-stewed sweet apricots served warm with fresh malai cream.")
                .basePrice(new BigDecimal("95.00"))
                .isVeg(true)
                .spiceLevel("NA")
                .build();

        MenuItem jamun = MenuItem.builder()
                .name("Gulab Jamun (2 pcs)")
                .category("Desserts & Beverages")
                .description("Warm khoya gulab jamuns soaked in cardamom-saffron syrup.")
                .basePrice(new BigDecimal("70.00"))
                .isVeg(true)
                .spiceLevel("NA")
                .build();

        MenuItem miniChoc = MenuItem.builder()
                .name("Mini Chocolate Bite")
                .category("Desserts & Beverages")
                .description("Rich bite-sized dark chocolate truffle treat to finish your biryani meal.")
                .basePrice(new BigDecimal("1.00"))
                .isVeg(true)
                .available(true)
                .spiceLevel("NA")
                .isTestItem(true)
                .zeroGst(true)
                .build();
        miniChoc.addVariant(MenuVariant.builder().variantName("Regular").price(new BigDecimal("1.00")).serves("1 pc").build());

        menuItemRepository.saveAll(List.of(
                chickenDum, muttonDonne, paneerBiryani, kabab, gobi65,
                butterChicken, naan, royalCombo, doubleKaMeetha, qubani, jamun, miniChoc
        ));
    }

    private void seedOrdersAndLedger() {
        MenuItem chickenDum = menuItemRepository.findAll().stream()
                .filter(m -> m.getName().contains("Chicken Dum"))
                .findFirst().orElseThrow();
        MenuItem muttonDonne = menuItemRepository.findAll().stream()
                .filter(m -> m.getName().contains("Mutton Donne"))
                .findFirst().orElseThrow();
        MenuItem miniChoc = menuItemRepository.findFirstByIsTestItemTrue().orElseThrow();
        AppUser rider1 = userRepository.findByUsernameIgnoreCase("rider1").orElse(null);

        createSeededPaidOrder("TBZ-20261015-001", "Oct-2026", LocalDateTime.of(2026, 10, 15, 13, 20),
                "Arjun Rao", "9845011111", "DELIVERY", "RAZORPAY_UPI",
                "12th Main, Vignana Nagar, Bengaluru", 12.9718, 77.6746,
                chickenDum, "Full", 1, new BigDecimal("360.00"), new BigDecimal("20.00"), new BigDecimal("30.00"),
                new BigDecimal("18.00"), new BigDecimal("428.00"), "COMPLETED", "DELIVERED", rider1, false);

        createSeededPaidOrder("TBZ-20261024-002", "Oct-2026", LocalDateTime.of(2026, 10, 24, 20, 10),
                "Sneha Kulkarni", "9845022222", "DINE_IN", "CASH",
                null, null, null,
                muttonDonne, "Single", 2, new BigDecimal("580.00"), BigDecimal.ZERO, BigDecimal.ZERO,
                new BigDecimal("29.00"), new BigDecimal("609.00"), "COMPLETED", "DELIVERED", null, false);

        createSeededPaidOrder("TBZ-20261108-003", "Nov-2026", LocalDateTime.of(2026, 11, 8, 19, 45),
                "Karthik Shetty", "9845033333", "TAKEAWAY", "CARD",
                null, null, null,
                chickenDum, "Family", 1, new BigDecimal("690.00"), new BigDecimal("20.00"), BigDecimal.ZERO,
                new BigDecimal("34.50"), new BigDecimal("744.50"), "COMPLETED", "DELIVERED", null, false);

        createSeededPaidOrder("TBZ-20261119-004", "Nov-2026", LocalDateTime.of(2026, 11, 19, 14, 5),
                "Divya Nair", "9845044444", "DELIVERY", "RAZORPAY_UPI",
                "8th Cross, Vignana Nagar, Bengaluru", 12.9725, 77.6752,
                muttonDonne, "Full", 1, new BigDecimal("490.00"), new BigDecimal("20.00"), new BigDecimal("30.00"),
                new BigDecimal("24.50"), new BigDecimal("564.50"), "COMPLETED", "DELIVERED", rider1, false);

        createSeededPaidOrder("TBZ-20261205-005", "Dec-2026", LocalDateTime.of(2026, 12, 5, 13, 10),
                "Prajwal A R", "9845055555", "TAKEAWAY", "DIRECT_UPI",
                null, null, null,
                miniChoc, "Regular", 1, new BigDecimal("1.00"), BigDecimal.ZERO, BigDecimal.ZERO,
                BigDecimal.ZERO, new BigDecimal("1.00"), "COMPLETED", "DELIVERED", null, true);

        createSeededPaidOrder("TBZ-20261212-006", "Dec-2026", LocalDateTime.now().minusMinutes(12),
                "Priya Sharma", "9845077889", "DELIVERY", "RAZORPAY_UPI",
                "Flat 204, Sai Residency, 6th Cross, Vignana Nagar, Bengaluru", 12.9731, 77.6761,
                chickenDum, "Full", 1, new BigDecimal("360.00"), new BigDecimal("20.00"), new BigDecimal("30.00"),
                new BigDecimal("18.00"), new BigDecimal("428.00"), "PREPARING", "OUT_FOR_DELIVERY", rider1, false);

        createSeededPaidOrder("TBZ-20261212-007", "Dec-2026", LocalDateTime.now().minusMinutes(4),
                "Meera Iyer", "9845077777", "TAKEAWAY", "RAZORPAY_UPI",
                null, null, null,
                muttonDonne, "Single", 1, new BigDecimal("290.00"), new BigDecimal("20.00"), BigDecimal.ZERO,
                new BigDecimal("14.50"), new BigDecimal("324.50"), "NEW", "PAYMENT_VERIFIED", null, false);
    }

    private void createSeededPaidOrder(String code, String monthKey, LocalDateTime paidAt,
                                       String name, String phone, String orderType, String paymentMode,
                                       String address, Double lat, Double lng,
                                       MenuItem item, String variant, int qty,
                                       BigDecimal subtotal, BigDecimal pkg, BigDecimal del,
                                       BigDecimal gst, BigDecimal grandTotal,
                                       String kotStatus, String deliveryStage, AppUser rider, boolean isTest) {
        CustomerOrder order = CustomerOrder.builder()
                .orderCode(code)
                .customerName(name)
                .customerPhone(phone)
                .deliveryAddress(address)
                .latitude(lat)
                .longitude(lng)
                .deliveryPinLabel(lat != null ? "Vignana Nagar Pin" : null)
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
                .paymentStatus("VERIFIED")
                .paymentVerified(true)
                .verifiedBy("manjunathak")
                .verifiedAt(paidAt)
                .paymentMode(paymentMode)
                .razorpayPaymentId("pay_seed_" + code)
                .monthKey(monthKey)
                .deliveryStage(deliveryStage)
                .placedAt(paidAt.minusMinutes(2))
                .paymentVerifiedAt(paidAt)
                .packingDoneAt("OUT_FOR_DELIVERY".equals(deliveryStage) || "DELIVERED".equals(deliveryStage) ? paidAt.plusMinutes(10) : null)
                .outForDeliveryAt("OUT_FOR_DELIVERY".equals(deliveryStage) || "DELIVERED".equals(deliveryStage) ? paidAt.plusMinutes(12) : null)
                .deliveredAt("DELIVERED".equals(deliveryStage) ? paidAt.plusMinutes(25) : null)
                .assignedDeliveryBoyId(rider != null ? rider.getId() : null)
                .assignedDeliveryBoyName(rider != null ? rider.getFullName() : null)
                .riderLat(rider != null ? 12.9722 : null)
                .riderLng(rider != null ? 77.6749 : null)
                .riderLastUpdatedAt(rider != null ? LocalDateTime.now() : null)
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
