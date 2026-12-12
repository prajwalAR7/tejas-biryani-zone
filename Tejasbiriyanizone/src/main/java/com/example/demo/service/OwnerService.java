package com.example.demo.service;

import com.example.demo.entity.CustomerOrder;
import com.example.demo.entity.OrderItem;
import com.example.demo.repository.CustomerOrderRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.*;

@Service
public class OwnerService {

    private static final DateTimeFormatter MONTH_KEY_FMT = DateTimeFormatter.ofPattern("MMM-yyyy", Locale.ENGLISH);

    private final CustomerOrderRepository orderRepository;
    private final JdbcTemplate jdbcTemplate;

    @Value("${tejas.owner.pin:2617}")
    private String ownerPin;

    @Value("${tejas.kitchen.pin:1234}")
    private String kitchenPin;

    @Value("${tejas.branch.name:Tejas Biryani Zone}")
    private String branchName;

    @Value("${tejas.branch.address:No. 35, 8th Cross, Vignana Nagar, Bengaluru - 560075}")
    private String branchAddress;

    @Value("${tejas.branch.phone:+91-98450-12345}")
    private String branchPhone;

    @Value("${tejas.branch.gstin:29AABCT1234F1Z5}")
    private String branchGstin;

    public OwnerService(CustomerOrderRepository orderRepository, JdbcTemplate jdbcTemplate) {
        this.orderRepository = orderRepository;
        this.jdbcTemplate = jdbcTemplate;
    }

    public Map<String, Object> verifyPin(String pin) {
        boolean isOwner = ownerPin.equals(pin);
        boolean isKitchen = kitchenPin.equals(pin);
        Map<String, Object> res = new LinkedHashMap<>();
        res.put("valid", isOwner || isKitchen);
        res.put("role", isOwner ? "OWNER" : (isKitchen ? "KITCHEN" : "NONE"));
        return res;
    }

    public Map<String, Object> getDashboardOverview() {
        List<CustomerOrder> paid = orderRepository.findByStatusIgnoreCase("PAID");
        LocalDate today = LocalDate.now();
        String currentMonthKey = LocalDateTime.now().format(MONTH_KEY_FMT);

        BigDecimal todayRevenue = BigDecimal.ZERO;
        BigDecimal monthRevenue = BigDecimal.ZERO;
        BigDecimal totalRevenue = BigDecimal.ZERO;

        for (CustomerOrder o : paid) {
            totalRevenue = totalRevenue.add(o.getGrandTotal());
            if (o.getPaidAt() != null && o.getPaidAt().toLocalDate().equals(today)) {
                todayRevenue = todayRevenue.add(o.getGrandTotal());
            }
            if (currentMonthKey.equalsIgnoreCase(o.getMonthKey())) {
                monthRevenue = monthRevenue.add(o.getGrandTotal());
            }
        }

        BigDecimal aov = paid.isEmpty() ? BigDecimal.ZERO
                : totalRevenue.divide(BigDecimal.valueOf(paid.size()), 2, RoundingMode.HALF_UP);

        Map<String, Object> res = new LinkedHashMap<>();
        res.put("currentMonthKey", currentMonthKey);
        res.put("todayRevenue", todayRevenue);
        res.put("currentMonthRevenue", monthRevenue);
        res.put("totalPaidOrders", paid.size());
        res.put("averageOrderValue", aov);
        res.put("topItems", getTopItems(5));
        return res;
    }

    public List<Map<String, Object>> getTopItems(int limit) {
        List<CustomerOrder> paid = orderRepository.findByStatusIgnoreCase("PAID");
        Map<String, int[]> qtyMap = new HashMap<>();
        Map<String, BigDecimal> revMap = new HashMap<>();

        for (CustomerOrder order : paid) {
            for (OrderItem item : order.getItems()) {
                qtyMap.computeIfAbsent(item.getItemName(), k -> new int[1])[0] += item.getQuantity();
                revMap.merge(item.getItemName(), item.getLineTotal(), BigDecimal::add);
            }
        }

        List<Map.Entry<String, int[]>> sorted = new ArrayList<>(qtyMap.entrySet());
        sorted.sort((a, b) -> Integer.compare(b.getValue()[0], a.getValue()[0]));

        List<Map<String, Object>> result = new ArrayList<>();
        int count = 0;
        for (Map.Entry<String, int[]> e : sorted) {
            if (count++ >= limit) break;
            Map<String, Object> m = new LinkedHashMap<>();
            m.put("itemName", e.getKey());
            m.put("quantitySold", e.getValue()[0]);
            m.put("revenue", revMap.getOrDefault(e.getKey(), BigDecimal.ZERO));
            result.add(m);
        }
        return result;
    }

    public Map<String, BigDecimal> getPaymentBreakdown() {
        List<CustomerOrder> paid = orderRepository.findByStatusIgnoreCase("PAID");
        Map<String, BigDecimal> breakdown = new LinkedHashMap<>();
        for (CustomerOrder o : paid) {
            String mode = o.getPaymentMode() != null ? o.getPaymentMode() : "UNKNOWN";
            breakdown.merge(mode, o.getGrandTotal(), BigDecimal::add);
        }
        return breakdown;
    }

    public Map<String, Long> getOrderTypeBreakdown() {
        List<CustomerOrder> paid = orderRepository.findByStatusIgnoreCase("PAID");
        Map<String, Long> breakdown = new LinkedHashMap<>();
        for (CustomerOrder o : paid) {
            breakdown.merge(o.getOrderType(), 1L, Long::sum);
        }
        return breakdown;
    }

    public Map<String, Object> getBranchInfo() {
        Map<String, Object> info = new LinkedHashMap<>();
        info.put("name", branchName);
        info.put("address", branchAddress);
        info.put("phone", branchPhone);
        info.put("gstin", branchGstin);
        return info;
    }

    public Map<String, Object> getHealth() {
        String dbStatus = "UP";
        try {
            jdbcTemplate.queryForObject("SELECT 1", Integer.class);
        } catch (Exception e) {
            dbStatus = "DOWN: " + e.getMessage();
        }

        Map<String, Object> health = new LinkedHashMap<>();
        health.put("status", "UP");
        health.put("service", "Tejas Biryani Zone Backend");
        health.put("database", dbStatus);
        health.put("serverTime", LocalDateTime.now().toString());
        health.put("currentMonthKey", LocalDateTime.now().format(MONTH_KEY_FMT));
        return health;
    }
}
