package com.example.demo.controller;

import com.example.demo.dto.BookingDtos;
import com.example.demo.entity.CateringBooking;
import com.example.demo.entity.TableReservation;
import com.example.demo.service.BookingService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/bookings")
public class BookingController {

    private final BookingService bookingService;

    public BookingController(BookingService bookingService) {
        this.bookingService = bookingService;
    }

    // 50. POST /api/bookings/catering/estimate
    @PostMapping("/catering/estimate")
    public Map<String, Object> estimateCatering(@Valid @RequestBody BookingDtos.CateringEstimateRequest request) {
        return bookingService.estimateCatering(request);
    }

    // 51. POST /api/bookings/catering
    @PostMapping("/catering")
    public ResponseEntity<CateringBooking> createCatering(@Valid @RequestBody BookingDtos.CateringBookingRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(bookingService.createCateringBooking(request));
    }

    // 52. GET /api/bookings/catering
    @GetMapping("/catering")
    public List<CateringBooking> listCatering() {
        return bookingService.listCateringBookings();
    }

    // 53. PATCH /api/bookings/catering/{id}/status
    @PatchMapping("/catering/{id}/status")
    public CateringBooking updateCateringStatus(
            @PathVariable Long id,
            @Valid @RequestBody BookingDtos.StatusUpdateRequest request) {
        return bookingService.updateCateringStatus(id, request.getStatus());
    }

    // 54. POST /api/bookings/tables
    @PostMapping("/tables")
    public ResponseEntity<TableReservation> createTableReservation(@Valid @RequestBody BookingDtos.TableReservationRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(bookingService.createTableReservation(request));
    }

    // 55. GET /api/bookings/tables
    @GetMapping("/tables")
    public List<TableReservation> listTableReservations(@RequestParam(required = false) String date) {
        return bookingService.listTableReservations(date);
    }

    // 56. PATCH /api/bookings/tables/{id}/status
    @PatchMapping("/tables/{id}/status")
    public TableReservation updateTableStatus(
            @PathVariable Long id,
            @Valid @RequestBody BookingDtos.StatusUpdateRequest request) {
        return bookingService.updateTableReservationStatus(id, request.getStatus());
    }

    // 57. DELETE /api/bookings/tables/{id}
    @DeleteMapping("/tables/{id}")
    public ResponseEntity<Map<String, Object>> deleteTableReservation(@PathVariable Long id) {
        bookingService.deleteTableReservation(id);
        return ResponseEntity.ok(Map.of("deleted", true, "id", id));
    }
}
