package com.tejasbiryani.repository;

import com.tejasbiryani.entity.OrderNotification;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface OrderNotificationRepository extends JpaRepository<OrderNotification, Long> {
    List<OrderNotification> findTop30ByOrderBySentAtDesc();
}
