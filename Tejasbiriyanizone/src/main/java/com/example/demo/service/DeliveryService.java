package com.example.demo.service;

import com.example.demo.dto.DeliveryDtos;
import com.example.demo.entity.CustomerOrder;
import com.example.demo.entity.RiderLocationHistory;
import com.example.demo.exception.ResourceNotFoundException;
import com.example.demo.repository.CustomerOrderRepository;
import com.example.demo.repository.RiderLocationHistoryRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.*;

@Service
public class DeliveryService {

    private final CustomerOrderRepository orderRepository;
    private final RiderLocationHistoryRepository historyRepository;

    public DeliveryService(CustomerOrderRepository orderRepository, RiderLocationHistoryRepository historyRepository) {
        this.orderRepository = orderRepository;
        this.historyRepository = historyRepository;
    }

    @Transactional
    public Map<String, Object> updateRiderLocation(Long orderId, Long riderId, String riderName, DeliveryDtos.RiderLocationRequest req) {
        CustomerOrder order = orderRepository.findById(orderId)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found: " + orderId));

        LocalDateTime now = LocalDateTime.now();
        order.setRiderLat(req.getLatitude());
        order.setRiderLng(req.getLongitude());
        order.setRiderHeading(req.getHeading());
        order.setRiderSpeed(req.getSpeed());
        order.setRiderLastUpdatedAt(now);
        if (order.getAssignedDeliveryBoyId() == null && riderId != null) {
            order.setAssignedDeliveryBoyId(riderId);
            order.setAssignedDeliveryBoyName(riderName);
        }
        orderRepository.save(order);

        historyRepository.save(RiderLocationHistory.builder()
                .orderId(orderId)
                .riderId(riderId)
                .latitude(req.getLatitude())
                .longitude(req.getLongitude())
                .heading(req.getHeading())
                .speed(req.getSpeed())
                .recordedAt(now)
                .build());

        Map<String, Object> res = new LinkedHashMap<>();
        res.put("updated", true);
        res.put("orderId", orderId);
        res.put("riderLat", req.getLatitude());
        res.put("riderLng", req.getLongitude());
        res.put("riderLastUpdatedAt", now);
        return res;
    }

    public Map<String, Object> getOrderTracking(Long orderId) {
        CustomerOrder order = orderRepository.findById(orderId)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found: " + orderId));

        List<String> stageOrder = List.of("ORDER_PLACED", "PAYMENT_VERIFIED", "PACKING_DONE", "OUT_FOR_DELIVERY", "DELIVERED");
        int currentIndex = stageOrder.indexOf(order.getDeliveryStage());

        List<Map<String, Object>> steps = new ArrayList<>();
        steps.add(buildStep("ORDER_PLACED", "Order Placed", order.getPlacedAt(), currentIndex >= 0));
        steps.add(buildStep("PAYMENT_VERIFIED", "Payment Verified", order.getPaymentVerifiedAt(), currentIndex >= 1));
        steps.add(buildStep("PACKING_DONE", "Packing Done", order.getPackingDoneAt(), currentIndex >= 2));
        steps.add(buildStep("OUT_FOR_DELIVERY", "Out for Delivery", order.getOutForDeliveryAt(), currentIndex >= 3));
        steps.add(buildStep("DELIVERED", "Delivered", order.getDeliveredAt(), currentIndex >= 4));

        Map<String, Object> res = new LinkedHashMap<>();
        res.put("orderId", order.getId());
        res.put("orderCode", order.getOrderCode());
        res.put("orderType", order.getOrderType());
        res.put("deliveryStage", order.getDeliveryStage());
        res.put("paymentVerified", order.isPaymentVerified());
        res.put("paymentStatus", order.getPaymentStatus());
        res.put("estimatedPrepMinutes", order.getEstimatedPrepMinutes());
        res.put("steps", steps);

        Map<String, Object> customerDest = new LinkedHashMap<>();
        customerDest.put("address", order.getDeliveryAddress());
        customerDest.put("latitude", order.getLatitude());
        customerDest.put("longitude", order.getLongitude());
        customerDest.put("locationNotes", order.getLocationNotes());
        customerDest.put("deliveryPinLabel", order.getDeliveryPinLabel());
        if (order.getLatitude() != null && order.getLongitude() != null) {
            customerDest.put("googleMapsUrl", "https://maps.google.com/?q=" + order.getLatitude() + "," + order.getLongitude());
        }
        res.put("customerDestination", customerDest);

        Map<String, Object> riderInfo = new LinkedHashMap<>();
        riderInfo.put("assignedDeliveryBoyId", order.getAssignedDeliveryBoyId());
        riderInfo.put("assignedDeliveryBoyName", order.getAssignedDeliveryBoyName());
        riderInfo.put("riderLat", order.getRiderLat());
        riderInfo.put("riderLng", order.getRiderLng());
        riderInfo.put("riderHeading", order.getRiderHeading());
        riderInfo.put("riderSpeed", order.getRiderSpeed());
        riderInfo.put("riderLastUpdatedAt", order.getRiderLastUpdatedAt());
        if (order.getRiderLat() != null && order.getRiderLng() != null) {
            riderInfo.put("googleMapsUrl", "https://maps.google.com/?q=" + order.getRiderLat() + "," + order.getRiderLng());
        }
        res.put("riderTracking", riderInfo);
        res.put("locationHistory", historyRepository.findTop25ByOrderIdOrderByRecordedAtDesc(orderId));
        return res;
    }

    public List<CustomerOrder> getAssignedOrdersForRider(Long riderId) {
        return orderRepository.findByAssignedDeliveryBoyIdOrderByCreatedAtDesc(riderId);
    }

    public List<Map<String, Object>> getLiveAlertsFeed() {
        return orderRepository.findTop30ByOrderByCreatedAtDesc().stream().map(o -> {
            Map<String, Object> alert = new LinkedHashMap<>();
            alert.put("orderId", o.getId());
            alert.put("orderCode", o.getOrderCode());
            alert.put("customerName", o.getCustomerName());
            alert.put("customerPhone", o.getCustomerPhone());
            alert.put("orderType", o.getOrderType());
            alert.put("grandTotal", o.getGrandTotal());
            alert.put("paymentMode", o.getPaymentMode());
            alert.put("paymentStatus", o.getPaymentStatus());
            alert.put("paymentVerified", o.isPaymentVerified());
            alert.put("deliveryStage", o.getDeliveryStage());
            alert.put("deliveryAddress", o.getDeliveryAddress());
            alert.put("latitude", o.getLatitude());
            alert.put("longitude", o.getLongitude());
            alert.put("locationNotes", o.getLocationNotes());
            alert.put("googleMapsUrl", (o.getLatitude() != null && o.getLongitude() != null)
                    ? "https://maps.google.com/?q=" + o.getLatitude() + "," + o.getLongitude()
                    : null);
            alert.put("assignedDeliveryBoyId", o.getAssignedDeliveryBoyId());
            alert.put("assignedDeliveryBoyName", o.getAssignedDeliveryBoyName());
            alert.put("riderLat", o.getRiderLat());
            alert.put("riderLng", o.getRiderLng());
            alert.put("alertRead", o.isAlertRead());
            alert.put("isManualBill", o.isManualBill());
            alert.put("createdAt", o.getCreatedAt());
            return alert;
        }).toList();
    }

    @Transactional
    public void markAlertRead(Long orderId) {
        orderRepository.findById(orderId).ifPresent(o -> {
            o.setAlertRead(true);
            orderRepository.save(o);
        });
    }

    private Map<String, Object> buildStep(String key, String label, LocalDateTime ts, boolean completed) {
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("stage", key);
        m.put("label", label);
        m.put("completed", completed);
        m.put("timestamp", ts);
        return m;
    }
}
