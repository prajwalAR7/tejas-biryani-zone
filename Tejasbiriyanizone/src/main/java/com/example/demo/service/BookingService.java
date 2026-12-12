package com.example.demo.service;

import com.example.demo.dto.BookingDtos;
import com.example.demo.entity.CateringBooking;
import com.example.demo.entity.TableReservation;
import com.example.demo.exception.ResourceNotFoundException;
import com.example.demo.repository.CateringBookingRepository;
import com.example.demo.repository.TableReservationRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Service
public class BookingService {

    private final CateringBookingRepository cateringRepository;
    private final TableReservationRepository reservationRepository;

    public BookingService(CateringBookingRepository cateringRepository, TableReservationRepository reservationRepository) {
        this.cateringRepository = cateringRepository;
        this.reservationRepository = reservationRepository;
    }

    public Map<String, Object> estimateCatering(BookingDtos.CateringEstimateRequest req) {
        String pkg = req.getPackageType() != null ? req.getPackageType().toUpperCase() : "PARTY_BUCKET";
        BigDecimal perGuest = switch (pkg) {
            case "GRAND_FEAST" -> new BigDecimal("360.00");
            case "EXECUTIVE_COMBO" -> new BigDecimal("290.00");
            default -> new BigDecimal("240.00"); // PARTY_BUCKET
        };

        BigDecimal base = perGuest.multiply(BigDecimal.valueOf(req.getGuestCount()));
        BigDecimal discount = BigDecimal.ZERO;
        if (req.getGuestCount() >= 100) {
            discount = base.multiply(new BigDecimal("0.10")).setScale(2, RoundingMode.HALF_UP);
        } else if (req.getGuestCount() >= 50) {
            discount = base.multiply(new BigDecimal("0.05")).setScale(2, RoundingMode.HALF_UP);
        }
        BigDecimal subtotal = base.subtract(discount);
        BigDecimal gst = subtotal.multiply(new BigDecimal("0.05")).setScale(2, RoundingMode.HALF_UP);
        BigDecimal total = subtotal.add(gst);

        Map<String, Object> res = new LinkedHashMap<>();
        res.put("guestCount", req.getGuestCount());
        res.put("packageType", pkg);
        res.put("perGuestRate", perGuest);
        res.put("bulkDiscount", discount);
        res.put("subtotal", subtotal);
        res.put("gstAmount", gst);
        res.put("estimatedTotal", total);
        res.put("selectedDishes", req.getSelectedDishes());
        return res;
    }

    @Transactional
    public CateringBooking createCateringBooking(BookingDtos.CateringBookingRequest req) {
        BookingDtos.CateringEstimateRequest estReq = new BookingDtos.CateringEstimateRequest();
        estReq.setGuestCount(req.getGuestCount());
        estReq.setPackageType(req.getPackageType());
        estReq.setSelectedDishes(req.getSelectedDishes());
        Map<String, Object> est = estimateCatering(estReq);

        long count = cateringRepository.count() + 1;
        CateringBooking booking = CateringBooking.builder()
                .bookingCode(String.format("TBZ-CAT-%04d", count))
                .customerName(req.getCustomerName().trim())
                .customerPhone(req.getCustomerPhone().trim())
                .eventDate(req.getEventDate())
                .eventTime(req.getEventTime())
                .guestCount(req.getGuestCount())
                .packageType(req.getPackageType() != null ? req.getPackageType().toUpperCase() : "PARTY_BUCKET")
                .selectedDishes(req.getSelectedDishes() != null ? String.join(", ", req.getSelectedDishes()) : "Chicken Dum Biryani Bucket")
                .estimatedTotal((BigDecimal) est.get("estimatedTotal"))
                .status("PENDING")
                .notes(req.getNotes())
                .createdAt(LocalDateTime.now())
                .build();

        return cateringRepository.save(booking);
    }

    public List<CateringBooking> listCateringBookings() {
        return cateringRepository.findAllByOrderByCreatedAtDesc();
    }

    @Transactional
    public CateringBooking updateCateringStatus(Long id, String status) {
        CateringBooking booking = cateringRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Catering booking not found: " + id));
        booking.setStatus(status.trim().toUpperCase());
        return cateringRepository.save(booking);
    }

    @Transactional
    public TableReservation createTableReservation(BookingDtos.TableReservationRequest req) {
        long count = reservationRepository.count() + 1;
        TableReservation reservation = TableReservation.builder()
                .reservationCode(String.format("TBZ-TBL-%04d", count))
                .customerName(req.getCustomerName().trim())
                .customerPhone(req.getCustomerPhone().trim())
                .reservationDate(req.getReservationDate())
                .reservationTime(req.getReservationTime())
                .partySize(req.getPartySize())
                .seatingPreference(req.getSeatingPreference() != null ? req.getSeatingPreference().toUpperCase() : "ANY")
                .status("CONFIRMED")
                .specialRequest(req.getSpecialRequest())
                .createdAt(LocalDateTime.now())
                .build();
        return reservationRepository.save(reservation);
    }

    public List<TableReservation> listTableReservations(String date) {
        if (date != null && !date.isBlank()) {
            return reservationRepository.findByReservationDateOrderByReservationTimeAsc(date.trim());
        }
        return reservationRepository.findAllByOrderByReservationDateDescReservationTimeAsc();
    }

    @Transactional
    public TableReservation updateTableReservationStatus(Long id, String status) {
        TableReservation reservation = reservationRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Table reservation not found: " + id));
        reservation.setStatus(status.trim().toUpperCase());
        return reservationRepository.save(reservation);
    }

    @Transactional
    public void deleteTableReservation(Long id) {
        TableReservation reservation = reservationRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Table reservation not found: " + id));
        reservationRepository.delete(reservation);
    }
}
