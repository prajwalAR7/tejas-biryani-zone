package com.example.demo.repository;

import com.example.demo.entity.CustomerOrder;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;
import java.util.Optional;

public interface CustomerOrderRepository extends JpaRepository<CustomerOrder, Long> {
    Optional<CustomerOrder> findByOrderCodeIgnoreCase(String orderCode);
    Optional<CustomerOrder> findByRazorpayOrderId(String razorpayOrderId);
    List<CustomerOrder> findByCustomerPhoneOrderByCreatedAtDesc(String customerPhone);
    List<CustomerOrder> findByStatusIgnoreCase(String status);
    List<CustomerOrder> findByKotStatusInOrderByCreatedAtAsc(List<String> kotStatuses);
    List<CustomerOrder> findByAssignedDeliveryBoyIdOrderByCreatedAtDesc(Long deliveryBoyId);
    List<CustomerOrder> findTop30ByOrderByCreatedAtDesc();

    @Query("SELECT DISTINCT o.monthKey FROM CustomerOrder o WHERE o.monthKey IS NOT NULL")
    List<String> findDistinctMonthKeys();
}
