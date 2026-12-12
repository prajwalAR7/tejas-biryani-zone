package com.example.demo.controller;

import com.example.demo.entity.MonthlyLedgerEntry;
import com.example.demo.service.LedgerService;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/ledger")
public class LedgerController {

    private final LedgerService ledgerService;

    public LedgerController(LedgerService ledgerService) {
        this.ledgerService = ledgerService;
    }

    // 33. GET /api/ledger/months
    @GetMapping("/months")
    public List<Map<String, Object>> getMonths() {
        return ledgerService.getLedgerMonths();
    }

    // 34. GET /api/ledger/month/{monthKey}
    @GetMapping("/month/{monthKey}")
    public List<MonthlyLedgerEntry> getMonthEntries(@PathVariable String monthKey) {
        return ledgerService.getEntriesByMonth(monthKey);
    }

    // 35. GET /api/ledger/month/{monthKey}/summary
    @GetMapping("/month/{monthKey}/summary")
    public Map<String, Object> getMonthSummary(@PathVariable String monthKey) {
        return ledgerService.getMonthSummary(monthKey);
    }

    // 36. GET /api/ledger/export/xlsx
    @GetMapping("/export/xlsx")
    public ResponseEntity<byte[]> exportFullWorkbook() {
        byte[] bytes = ledgerService.exportFullWorkbookXlsx();
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=Tejas_Biryani_Zone_Monthwise_Ledger.xlsx")
                .contentType(MediaType.parseMediaType("application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"))
                .body(bytes);
    }

    // 37. GET /api/ledger/export/xlsx/{monthKey}
    @GetMapping("/export/xlsx/{monthKey}")
    public ResponseEntity<byte[]> exportSingleMonthWorkbook(@PathVariable String monthKey) {
        byte[] bytes = ledgerService.exportSingleMonthXlsx(monthKey);
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=Tejas_Biryani_Zone_Ledger_" + monthKey + ".xlsx")
                .contentType(MediaType.parseMediaType("application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"))
                .body(bytes);
    }

    // 38. GET /api/ledger/export/csv/{monthKey}
    @GetMapping("/export/csv/{monthKey}")
    public ResponseEntity<String> exportMonthCsv(@PathVariable String monthKey) {
        String csv = ledgerService.exportMonthCsv(monthKey);
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=Tejas_Biryani_Zone_Ledger_" + monthKey + ".csv")
                .contentType(MediaType.parseMediaType("text/csv"))
                .body(csv);
    }

    // 39. POST /api/ledger/sync/{orderId}
    @PostMapping("/sync/{orderId}")
    public MonthlyLedgerEntry syncOrder(@PathVariable Long orderId) {
        return ledgerService.forceSyncOrder(orderId);
    }

    // 40. GET /api/ledger/yearly/{year}
    @GetMapping("/yearly/{year}")
    public Map<String, Object> getYearlyBreakdown(@PathVariable Integer year) {
        return ledgerService.getYearlyBreakdown(year);
    }

    // 41. GET /api/ledger/audit-check
    @GetMapping("/audit-check")
    public Map<String, Object> auditCheck() {
        return ledgerService.auditCheck();
    }
}
