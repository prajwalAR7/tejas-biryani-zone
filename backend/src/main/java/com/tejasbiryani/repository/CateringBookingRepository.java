package com.tejasbiryani.repository;

import com.tejasbiryani.entity.CateringBooking;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface CateringBookingRepository extends JpaRepository<CateringBooking, Long> {
    List<CateringBooking> findAllByOrderByCreatedAtDesc();
}
