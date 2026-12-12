package com.example.demo.repository;

import com.example.demo.entity.KitchenOperationState;
import org.springframework.data.jpa.repository.JpaRepository;

public interface KitchenOperationStateRepository extends JpaRepository<KitchenOperationState, Long> {
}
