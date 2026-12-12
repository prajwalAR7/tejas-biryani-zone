package com.example.demo.repository;

import com.example.demo.entity.RiderLocationHistory;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface RiderLocationHistoryRepository extends JpaRepository<RiderLocationHistory, Long> {
    List<RiderLocationHistory> findTop25ByOrderIdOrderByRecordedAtDesc(Long orderId);
}
