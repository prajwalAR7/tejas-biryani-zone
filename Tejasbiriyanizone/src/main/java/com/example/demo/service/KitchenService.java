package com.example.demo.service;

import com.example.demo.dto.KitchenDtos;
import com.example.demo.entity.CustomerOrder;
import com.example.demo.entity.KitchenOperationState;
import com.example.demo.exception.BadRequestException;
import com.example.demo.repository.CustomerOrderRepository;
import com.example.demo.repository.KitchenOperationStateRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Service
public class KitchenService {

    private final CustomerOrderRepository orderRepository;
    private final KitchenOperationStateRepository kitchenStateRepository;
    private final OrderService orderService;

    public KitchenService(CustomerOrderRepository orderRepository,
                          KitchenOperationStateRepository kitchenStateRepository,
                          OrderService orderService) {
        this.orderRepository = orderRepository;
        this.kitchenStateRepository = kitchenStateRepository;
        this.orderService = orderService;
    }

    public List<CustomerOrder> getActiveKotQueue() {
        return orderRepository.findByKotStatusInOrderByCreatedAtAsc(List.of("NEW", "PREPARING", "READY"));
    }

    @Transactional
    public CustomerOrder updateKotStatus(Long orderId, String kotStatus) {
        String normalized = kotStatus.trim().toUpperCase();
        if (!List.of("NEW", "PREPARING", "READY", "COMPLETED").contains(normalized)) {
            throw new BadRequestException("Invalid KOT status. Allowed: NEW, PREPARING, READY, COMPLETED");
        }
        CustomerOrder order = orderService.getOrderById(orderId);
        order.setKotStatus(normalized);
        return orderRepository.save(order);
    }

    @Transactional
    public CustomerOrder updatePrepTime(Long orderId, Integer minutes) {
        CustomerOrder order = orderService.getOrderById(orderId);
        order.setEstimatedPrepMinutes(minutes);
        return orderRepository.save(order);
    }

    public KitchenOperationState getKitchenState() {
        return kitchenStateRepository.findById(1L)
                .orElseGet(() -> kitchenStateRepository.save(KitchenOperationState.builder()
                        .id(1L)
                        .updatedAt(LocalDateTime.now())
                        .build()));
    }

    @Transactional
    public KitchenOperationState updateHandiStatus(KitchenDtos.HandiStatusRequest req) {
        String status = req.getHandiStatus().trim().toUpperCase();
        if (!List.of("FRESH_DUM_READY", "HIGH_RUSH", "SOLD_OUT").contains(status)) {
            throw new BadRequestException("Invalid handiStatus. Allowed: FRESH_DUM_READY, HIGH_RUSH, SOLD_OUT");
        }
        KitchenOperationState state = getKitchenState();
        state.setHandiStatus(status);
        if (req.getHandiBannerNote() != null) {
            state.setHandiBannerNote(req.getHandiBannerNote());
        }
        state.setUpdatedAt(LocalDateTime.now());
        return kitchenStateRepository.save(state);
    }

    @Transactional
    public KitchenOperationState updateStoreHours(KitchenDtos.StoreHoursRequest req) {
        KitchenOperationState state = getKitchenState();
        if (req.getOpenTime() != null) state.setOpenTime(req.getOpenTime());
        if (req.getCloseTime() != null) state.setCloseTime(req.getCloseTime());
        if (req.getIsOpen() != null) state.setOpen(req.getIsOpen());
        if (req.getTemporarilyPaused() != null) state.setTemporarilyPaused(req.getTemporarilyPaused());
        if (req.getPauseReason() != null) state.setPauseReason(req.getPauseReason());
        state.setUpdatedAt(LocalDateTime.now());
        return kitchenStateRepository.save(state);
    }

    public Map<String, Object> getKitchenSummary() {
        List<CustomerOrder> queue = getActiveKotQueue();
        long newCount = queue.stream().filter(o -> "NEW".equals(o.getKotStatus())).count();
        long preparingCount = queue.stream().filter(o -> "PREPARING".equals(o.getKotStatus())).count();
        long readyCount = queue.stream().filter(o -> "READY".equals(o.getKotStatus())).count();

        Map<String, Object> summary = new LinkedHashMap<>();
        summary.put("newCount", newCount);
        summary.put("preparingCount", preparingCount);
        summary.put("readyCount", readyCount);
        summary.put("totalActive", queue.size());
        return summary;
    }
}
