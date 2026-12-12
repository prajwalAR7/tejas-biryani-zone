package com.example.demo.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "order_notifications")
public class OrderNotification {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private Long orderId;

    @Column(nullable = false)
    private String orderCode;

    @Column(nullable = false)
    private String recipientRole;

    @Column(nullable = false)
    private String recipientPhone;

    @Column(nullable = false, length = 2000)
    private String messageBody;

    @Column(nullable = false)
    private String dispatchStatus = "DISPATCHED";

    @Column(nullable = false)
    private LocalDateTime sentAt;

    public OrderNotification() {}

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public Long getOrderId() { return orderId; }
    public void setOrderId(Long orderId) { this.orderId = orderId; }
    public String getOrderCode() { return orderCode; }
    public void setOrderCode(String orderCode) { this.orderCode = orderCode; }
    public String getRecipientRole() { return recipientRole; }
    public void setRecipientRole(String recipientRole) { this.recipientRole = recipientRole; }
    public String getRecipientPhone() { return recipientPhone; }
    public void setRecipientPhone(String recipientPhone) { this.recipientPhone = recipientPhone; }
    public String getMessageBody() { return messageBody; }
    public void setMessageBody(String messageBody) { this.messageBody = messageBody; }
    public String getDispatchStatus() { return dispatchStatus; }
    public void setDispatchStatus(String dispatchStatus) { this.dispatchStatus = dispatchStatus; }
    public LocalDateTime getSentAt() { return sentAt; }
    public void setSentAt(LocalDateTime sentAt) { this.sentAt = sentAt; }

    public static Builder builder() { return new Builder(); }

    public static class Builder {
        private final OrderNotification n = new OrderNotification();
        public Builder id(Long v) { n.id = v; return this; }
        public Builder orderId(Long v) { n.orderId = v; return this; }
        public Builder orderCode(String v) { n.orderCode = v; return this; }
        public Builder recipientRole(String v) { n.recipientRole = v; return this; }
        public Builder recipientPhone(String v) { n.recipientPhone = v; return this; }
        public Builder messageBody(String v) { n.messageBody = v; return this; }
        public Builder dispatchStatus(String v) { n.dispatchStatus = v; return this; }
        public Builder sentAt(LocalDateTime v) { n.sentAt = v; return this; }
        public OrderNotification build() { return n; }
    }
}
