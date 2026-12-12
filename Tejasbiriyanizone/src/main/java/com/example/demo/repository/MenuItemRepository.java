package com.example.demo.repository;

import com.example.demo.entity.MenuItem;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface MenuItemRepository extends JpaRepository<MenuItem, Long> {
    Optional<MenuItem> findFirstByIsTestItemTrue();
    List<MenuItem> findByCategoryIgnoreCase(String category);
    List<MenuItem> findByAvailableTrue();
}
