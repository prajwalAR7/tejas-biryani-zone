package com.example.demo.service;

import com.example.demo.entity.CustomerOrder;
import com.example.demo.entity.OrderItem;
import com.example.demo.entity.OrderNotification;
import com.example.demo.repository.OrderNotificationRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class NotificationService {

    private static final Logger log = LoggerFactory.getLogger(NotificationService.class);

    private final OrderNotificationRepository notificationRepository;

    public NotificationService(OrderNotificationRepository notificationRepository) {
        this.notificationRepository = notificationRepository;
    }

    @Value("${tejas.notify.owner-phone:9019722495}")
    private String ownerPhone;

    @Value("${tejas.notify.admin-phone:9845012345}")
    private String adminPhone;

    public void notifyOwnerAndAdmin(CustomerOrder order) {
        String itemsSummary = order.getItems().stream()
                .map(this::formatItem)
                .collect(Collectors.joining(", "));

        String mapsLink = (order.getLatitude() != null && order.getLongitude() != null)
                ? "https://maps.google.com/?q=" + order.getLatitude() + "," + order.getLongitude()
                : "N/A";

        String locationText = order.getDeliveryAddress() != null && !order.getDeliveryAddress().isBlank()
                ? order.getDeliveryAddress() + " (Map: " + mapsLink + ")"
                : ("DINE_IN".equalsIgnoreCase(order.getOrderType())
                        ? "Table: " + (order.getTableNumber() != null ? order.getTableNumber() : "Walk-in")
                        : "Counter Pickup");

        String msg = String.format(
                "NEW ORDER [%s] | Customer: %s (%s) | Type: %s | Items: %s | Subtotal: Rs.%s, Pkg: Rs.%s, Del: Rs.%s, GST: Rs.%s, Grand Total: Rs.%s | Payment: %s | Location: %s",
                order.getOrderCode(),
                order.getCustomerName(),
                order.getCustomerPhone(),
                order.getOrderType(),
                itemsSummary,
                order.getSubtotal(),
                order.getPackagingFee(),
                order.getDeliveryFee(),
                order.getGstAmount(),
                order.getGrandTotal(),
                order.getPaymentStatus(),
                locationText
        );

        dispatch("OWNER", ownerPhone, order, msg);
        dispatch("ADMIN", adminPhone, order, msg);
    }

    public List<OrderNotification> getRecentNotifications() {
        return notificationRepository.findTop30ByOrderBySentAtDesc();
    }

    private void dispatch(String role, String phone, CustomerOrder order, String msg) {
        OrderNotification record = OrderNotification.builder()
                .orderId(order.getId())
                .orderCode(order.getOrderCode())
                .recipientRole(role)
                .recipientPhone(phone)
                .messageBody(msg)
                .dispatchStatus("DISPATCHED")
                .sentAt(LocalDateTime.now())
                .build();
        notificationRepository.save(record);
        log.info("[PHONE-ALERT -> {} ({})] {}", role, phone, msg);
    }

    private String formatItem(OrderItem i) {
        return i.getQuantity() + "x " + i.getItemName() +
                (i.getVariantName() != null ? " (" + i.getVariantName() + ")" : "") +
                " [Rs." + i.getLineTotal() + "]";
    }
}
