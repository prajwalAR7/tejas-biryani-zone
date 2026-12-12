package com.example.demo.service;

import com.example.demo.dto.MenuDtos;
import com.example.demo.entity.MenuItem;
import com.example.demo.entity.MenuVariant;
import com.example.demo.exception.ResourceNotFoundException;
import com.example.demo.repository.MenuItemRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class MenuService {

    private final MenuItemRepository menuItemRepository;

    public List<MenuItem> getMenuItems(String category, Boolean isVeg, Boolean available, String search) {
        return menuItemRepository.findAll().stream()
                .filter(item -> category == null || category.isBlank() || item.getCategory().equalsIgnoreCase(category.trim()))
                .filter(item -> isVeg == null || item.isVeg() == isVeg)
                .filter(item -> available == null || item.isAvailable() == available)
                .filter(item -> {
                    if (search == null || search.isBlank()) return true;
                    String q = search.trim().toLowerCase();
                    return item.getName().toLowerCase().contains(q)
                            || (item.getDescription() != null && item.getDescription().toLowerCase().contains(q))
                            || item.getCategory().toLowerCase().contains(q);
                })
                .sorted(Comparator.comparing(MenuItem::getCategory).thenComparing(MenuItem::getId))
                .collect(Collectors.toList());
    }

    public List<Map<String, Object>> getCategoriesWithCounts() {
        Map<String, Long> counts = menuItemRepository.findAll().stream()
                .collect(Collectors.groupingBy(MenuItem::getCategory, LinkedHashMap::new, Collectors.counting()));

        return counts.entrySet().stream()
                .map(entry -> {
                    Map<String, Object> map = new LinkedHashMap<>();
                    map.put("category", entry.getKey());
                    map.put("itemCount", entry.getValue());
                    return map;
                })
                .collect(Collectors.toList());
    }

    public Map<String, List<MenuItem>> getMenuGroupedByCategory() {
        return menuItemRepository.findAll().stream()
                .sorted(Comparator.comparing(MenuItem::getId))
                .collect(Collectors.groupingBy(MenuItem::getCategory, LinkedHashMap::new, Collectors.toList()));
    }

    public MenuItem getTestChocolateItem() {
        return menuItemRepository.findFirstByIsTestItemTrue()
                .orElseThrow(() -> new ResourceNotFoundException("Test Chocolate item not found"));
    }

    public MenuItem getMenuItemById(Long id) {
        return menuItemRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Menu item not found with id: " + id));
    }

    @Transactional
    public MenuItem createMenuItem(MenuDtos.MenuItemRequest request) {
        MenuItem item = MenuItem.builder()
                .name(request.getName().trim())
                .category(request.getCategory().trim())
                .description(request.getDescription())
                .basePrice(request.getBasePrice())
                .isVeg(request.isVeg())
                .available(request.isAvailable())
                .spiceLevel(request.getSpiceLevel() != null ? request.getSpiceLevel() : "MEDIUM")
                .isTestItem(request.isTestItem())
                .zeroGst(request.isZeroGst())
                .imageUrl(request.getImageUrl())
                .build();

        if (request.getVariants() != null) {
            for (MenuDtos.VariantDto v : request.getVariants()) {
                item.addVariant(MenuVariant.builder()
                        .variantName(v.getVariantName().trim())
                        .price(v.getPrice())
                        .serves(v.getServes())
                        .available(v.isAvailable())
                        .build());
            }
        }
        return menuItemRepository.save(item);
    }

    @Transactional
    public MenuItem updateMenuItem(Long id, MenuDtos.MenuItemRequest request) {
        MenuItem item = getMenuItemById(id);
        item.setName(request.getName().trim());
        item.setCategory(request.getCategory().trim());
        item.setDescription(request.getDescription());
        item.setBasePrice(request.getBasePrice());
        item.setVeg(request.isVeg());
        item.setAvailable(request.isAvailable());
        item.setSpiceLevel(request.getSpiceLevel() != null ? request.getSpiceLevel() : item.getSpiceLevel());
        item.setTestItem(request.isTestItem());
        item.setZeroGst(request.isZeroGst());
        item.setImageUrl(request.getImageUrl());

        if (request.getVariants() != null) {
            item.getVariants().clear();
            for (MenuDtos.VariantDto v : request.getVariants()) {
                item.addVariant(MenuVariant.builder()
                        .variantName(v.getVariantName().trim())
                        .price(v.getPrice())
                        .serves(v.getServes())
                        .available(v.isAvailable())
                        .build());
            }
        }
        return menuItemRepository.save(item);
    }

    @Transactional
    public MenuItem toggleAvailability(Long id, Boolean available) {
        MenuItem item = getMenuItemById(id);
        item.setAvailable(available != null ? available : !item.isAvailable());
        return menuItemRepository.save(item);
    }

    @Transactional
    public void deleteMenuItem(Long id) {
        MenuItem item = getMenuItemById(id);
        menuItemRepository.delete(item);
    }
}
