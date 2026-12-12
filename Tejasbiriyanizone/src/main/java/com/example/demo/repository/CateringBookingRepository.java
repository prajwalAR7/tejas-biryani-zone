package com.example.demo.repository;

import com.example.demo.entity.CateringBooking;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface CateringBookingRepository extends JpaRepository<CateringBooking, Long> {
    List<CateringBooking> findAllByOrderByCreatedAtDesc();
}
