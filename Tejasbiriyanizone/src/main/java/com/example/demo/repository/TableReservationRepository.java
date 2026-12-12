package com.example.demo.repository;

import com.example.demo.entity.TableReservation;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface TableReservationRepository extends JpaRepository<TableReservation, Long> {
    List<TableReservation> findByReservationDateOrderByReservationTimeAsc(String reservationDate);
    List<TableReservation> findAllByOrderByReservationDateDescReservationTimeAsc();
}
