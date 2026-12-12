package com.example.demo.service;

import com.example.demo.dto.MenuDtos;
import com.example.demo.entity.MenuItem;
import com.example.demo.entity.MenuVariant;
import com.example.demo.exception.ResourceNotFoundException;
import com.example.demo.repository.MenuItemRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;

@Service
public class MenuService {

    private final MenuItemRepository menuItemRepository;

    public MenuService(MenuItemRepository menuItemRepository) {
        this.menuItemRepository = menuItemRepository;
    }

    public List<MenuItem> getMenuItems(String category, Boolean isVeg, Boolean available, String search) {
        List<MenuItem> filtered = new ArrayList<>();
        String q = search != null && !search.isBlank() ? search.trim().toLowerCase() : null;

        for (MenuItem item : menuItemRepository.findAll()) {
            if (category != null && !category.isBlank() && !item.getCategory().equalsIgnoreCase(category.trim())) {
                continue;
            }
            if (isVeg != null && item.isVeg() != isVeg) {
                continue;
            }
            if (available != null && item.isAvailable() != available) {
                continue;
            }
            if (q != null) {
                boolean matchName = item.getName().toLowerCase().contains(q);
                boolean matchDesc = item.getDescription() != null && item.getDescription().toLowerCase().contains(q);
                boolean matchCat = item.getCategory().toLowerCase().contains(q);
                if (!matchName && !matchDesc && !matchCat) {
                    continue;
                }
            }
            filtered.add(item);
        }

        filtered.sort((a, b) -> {
            int catCmp = a.getCategory().compareToIgnoreCase(b.getCategory());
            if (catCmp != 0) return catCmp;
            return Long.compare(a.getId(), b.getId());
        });
        return filtered;
    }

    public List<Map<String, Object>> getCategoriesWithCounts() {
        Map<String, Long> counts = new LinkedHashMap<>();
        for (MenuItem item : menuItemRepository.findAll()) {
            counts.merge(item.getCategory(), 1L, Long::sum);
        }

        List<Map<String, Object>> result = new ArrayList<>();
        for (Map.Entry<String, Long> entry : counts.entrySet()) {
            Map<String, Object> map = new LinkedHashMap<>();
            map.put("category", entry.getKey());
            map.put("itemCount", entry.getValue());
            result.add(map);
        }
        return result;
    }

    public Map<String, List<MenuItem>> getMenuGroupedByCategory() {
        List<MenuItem> all = new ArrayList<>(menuItemRepository.findAll());
        all.sort(Comparator.comparingLong(MenuItem::getId));

        Map<String, List<MenuItem>> grouped = new LinkedHashMap<>();
        for (MenuItem item : all) {
            grouped.computeIfAbsent(item.getCategory(), k -> new ArrayList<>()).add(item);
        }
        return grouped;
    }

    public MenuItem getTestChocolateItem() {
        return menuItemRepository.findFirstByIsTestItemTrue()
                .orElseThrow(() -> new ResourceNotFoundException("Mini Chocolate Bite item not found"));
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
