package com.example.demo.controller;

import com.example.demo.dto.MenuDtos;
import com.example.demo.entity.MenuItem;
import com.example.demo.service.MenuService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/menu")
public class MenuController {

    private final MenuService menuService;

    public MenuController(MenuService menuService) {
        this.menuService = menuService;
    }

    // 1. GET /api/menu
    @GetMapping
    public List<MenuItem> listMenu(
            @RequestParam(required = false) String category,
            @RequestParam(required = false) Boolean isVeg,
            @RequestParam(required = false) Boolean available,
            @RequestParam(required = false) String search) {
        return menuService.getMenuItems(category, isVeg, available, search);
    }

    // 2. GET /api/menu/categories
    @GetMapping("/categories")
    public List<Map<String, Object>> getCategories() {
        return menuService.getCategoriesWithCounts();
    }

    // 3. GET /api/menu/grouped
    @GetMapping("/grouped")
    public Map<String, List<MenuItem>> getGroupedMenu() {
        return menuService.getMenuGroupedByCategory();
    }

    // 4. GET /api/menu/test-item
    @GetMapping("/test-item")
    public MenuItem getTestItem() {
        return menuService.getTestChocolateItem();
    }

    // 5. GET /api/menu/{id}
    @GetMapping("/{id}")
    public MenuItem getMenuItem(@PathVariable Long id) {
        return menuService.getMenuItemById(id);
    }

    // 6. POST /api/menu
    @PostMapping
    public ResponseEntity<MenuItem> createMenuItem(@Valid @RequestBody MenuDtos.MenuItemRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(menuService.createMenuItem(request));
    }

    // 7. PUT /api/menu/{id}
    @PutMapping("/{id}")
    public MenuItem updateMenuItem(@PathVariable Long id, @Valid @RequestBody MenuDtos.MenuItemRequest request) {
        return menuService.updateMenuItem(id, request);
    }

    // 8. PATCH /api/menu/{id}/availability
    @PatchMapping("/{id}/availability")
    public MenuItem toggleAvailability(
            @PathVariable Long id,
            @RequestBody(required = false) MenuDtos.AvailabilityToggleRequest request) {
        Boolean available = request != null ? request.getAvailable() : null;
        return menuService.toggleAvailability(id, available);
    }

    // 9. DELETE /api/menu/{id}
    @DeleteMapping("/{id}")
    public ResponseEntity<Map<String, Object>> deleteMenuItem(@PathVariable Long id) {
        menuService.deleteMenuItem(id);
        return ResponseEntity.ok(Map.of("deleted", true, "id", id));
    }
}
