package com.example.demo.repository;

import com.example.demo.entity.MonthlyLedgerEntry;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;
import java.util.Optional;

public interface MonthlyLedgerEntryRepository extends JpaRepository<MonthlyLedgerEntry, Long> {
    Optional<MonthlyLedgerEntry> findByOrderId(Long orderId);
    List<MonthlyLedgerEntry> findByMonthKeyOrderByTransactionDateDesc(String monthKey);
    List<MonthlyLedgerEntry> findByMonthKeyOrderByTransactionDateAsc(String monthKey);
    List<MonthlyLedgerEntry> findByYearNumOrderByTransactionDateAsc(Integer yearNum);

    @Query("SELECT DISTINCT e.monthKey FROM MonthlyLedgerEntry e")
    List<String> findDistinctMonthKeys();
}
