package com.example.demo.service;

import com.example.demo.entity.CustomerOrder;
import com.example.demo.entity.MonthlyLedgerEntry;
import com.example.demo.exception.ResourceNotFoundException;
import com.example.demo.repository.CustomerOrderRepository;
import com.example.demo.repository.MonthlyLedgerEntryRepository;
import org.apache.poi.ss.usermodel.*;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.math.BigDecimal;
import java.time.YearMonth;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class LedgerService {

    private static final DateTimeFormatter MONTH_KEY_FMT = DateTimeFormatter.ofPattern("MMM-yyyy", Locale.ENGLISH);
    private static final DateTimeFormatter DATE_FMT = DateTimeFormatter.ofPattern("dd-MMM-yyyy HH:mm", Locale.ENGLISH);

    private final MonthlyLedgerEntryRepository ledgerRepository;
    private final CustomerOrderRepository orderRepository;

    public LedgerService(MonthlyLedgerEntryRepository ledgerRepository, CustomerOrderRepository orderRepository) {
        this.ledgerRepository = ledgerRepository;
        this.orderRepository = orderRepository;
    }

    @Transactional
    public MonthlyLedgerEntry syncOrderToLedger(CustomerOrder order) {
        String monthKey = order.getMonthKey();
        if (monthKey == null || monthKey.isBlank()) {
            monthKey = (order.getPaidAt() != null ? order.getPaidAt() : order.getCreatedAt()).format(MONTH_KEY_FMT);
            order.setMonthKey(monthKey);
        }

        int yearNum = (order.getPaidAt() != null ? order.getPaidAt() : order.getCreatedAt()).getYear();
        boolean isTest = order.getItems().stream().allMatch(i -> i.isTestItem())
                || order.getGrandTotal().compareTo(new BigDecimal("1.00")) == 0;

        MonthlyLedgerEntry entry = ledgerRepository.findByOrderId(order.getId())
                .orElse(MonthlyLedgerEntry.builder().orderId(order.getId()).build());

        String itemsSummary = order.getItems().stream()
                .map(i -> i.getQuantity() + "x " + i.getItemName()
                        + (i.getVariantName() != null ? " (" + i.getVariantName() + ")" : "")
                        + " [₹" + i.getLineTotal() + "]")
                .collect(Collectors.joining("; "));

        String coords = (order.getLatitude() != null && order.getLongitude() != null)
                ? order.getLatitude() + ", " + order.getLongitude()
                : "";

        entry.setOrderCode(order.getOrderCode());
        entry.setMonthKey(monthKey);
        entry.setYearNum(yearNum);
        entry.setTransactionDate(order.getPaidAt() != null ? order.getPaidAt() : order.getCreatedAt());
        entry.setCustomerName(order.getCustomerName());
        entry.setCustomerPhone(order.getCustomerPhone());
        entry.setOrderType(order.getOrderType());
        entry.setDeliveryAddress(order.getDeliveryAddress() != null ? order.getDeliveryAddress() : "");
        entry.setCoordinates(coords);
        entry.setItemizedDetails(itemsSummary);
        entry.setPaymentMode(order.getPaymentMode() != null ? order.getPaymentMode() : "RAZORPAY_UPI");
        entry.setPaymentVerificationStatus(order.isPaymentVerified() ? "VERIFIED" : "PENDING_VERIFICATION");
        entry.setDeliveryStage(order.getDeliveryStage() != null ? order.getDeliveryStage() : "ORDER_PLACED");
        entry.setSubtotal(order.getSubtotal());
        entry.setDiscountAmount(order.getDiscountAmount());
        entry.setPackagingAndDelivery(order.getPackagingFee().add(order.getDeliveryFee()));
        entry.setGstAmount(order.getGstAmount());
        entry.setGrossTotal(order.getGrandTotal());
        entry.setLedgerStatus("REFUNDED".equalsIgnoreCase(order.getStatus()) ? "REFUNDED" : "ACTIVE");
        entry.setTestTransaction(isTest);
        entry.setPaymentRef(order.getRazorpayPaymentId() != null ? order.getRazorpayPaymentId() : order.getOrderCode());

        return ledgerRepository.save(entry);
    }

    public List<Map<String, Object>> getLedgerMonths() {
        List<MonthlyLedgerEntry> all = ledgerRepository.findAll();
        Map<String, List<MonthlyLedgerEntry>> grouped = all.stream()
                .collect(Collectors.groupingBy(MonthlyLedgerEntry::getMonthKey));

        return sortMonthKeys(grouped.keySet()).stream().map(monthKey -> {
            List<MonthlyLedgerEntry> entries = grouped.get(monthKey);
            BigDecimal totalRevenue = entries.stream()
                    .filter(e -> "ACTIVE".equals(e.getLedgerStatus()))
                    .map(MonthlyLedgerEntry::getGrossTotal)
                    .reduce(BigDecimal.ZERO, BigDecimal::add);

            Map<String, Object> m = new LinkedHashMap<>();
            m.put("monthKey", monthKey);
            m.put("orderCount", entries.size());
            m.put("totalRevenue", totalRevenue);
            return m;
        }).collect(Collectors.toList());
    }

    public List<MonthlyLedgerEntry> getEntriesByMonth(String monthKey) {
        return ledgerRepository.findByMonthKeyOrderByTransactionDateDesc(monthKey);
    }

    public Map<String, Object> getMonthSummary(String monthKey) {
        List<MonthlyLedgerEntry> entries = ledgerRepository.findByMonthKeyOrderByTransactionDateAsc(monthKey);
        List<MonthlyLedgerEntry> active = entries.stream()
                .filter(e -> "ACTIVE".equals(e.getLedgerStatus()))
                .toList();

        BigDecimal grossSales = active.stream().map(MonthlyLedgerEntry::getGrossTotal).reduce(BigDecimal.ZERO, BigDecimal::add);
        BigDecimal subtotal = active.stream().map(MonthlyLedgerEntry::getSubtotal).reduce(BigDecimal.ZERO, BigDecimal::add);
        BigDecimal gstCollected = active.stream().map(MonthlyLedgerEntry::getGstAmount).reduce(BigDecimal.ZERO, BigDecimal::add);
        long testTxCount = active.stream().filter(MonthlyLedgerEntry::isTestTransaction).count();

        Map<String, BigDecimal> paymentSplit = active.stream()
                .collect(Collectors.groupingBy(
                        MonthlyLedgerEntry::getPaymentMode,
                        LinkedHashMap::new,
                        Collectors.mapping(MonthlyLedgerEntry::getGrossTotal, Collectors.reducing(BigDecimal.ZERO, BigDecimal::add))
                ));

        Map<String, Object> summary = new LinkedHashMap<>();
        summary.put("monthKey", monthKey);
        summary.put("totalEntries", entries.size());
        summary.put("activeOrders", active.size());
        summary.put("refundedOrders", entries.size() - active.size());
        summary.put("grossSales", grossSales);
        summary.put("subtotal", subtotal);
        summary.put("gstCollected", gstCollected);
        summary.put("testTransactionsCount", testTxCount);
        summary.put("paymentModeSplit", paymentSplit);
        return summary;
    }

    public byte[] exportFullWorkbookXlsx() {
        List<String> monthKeys = sortMonthKeys(new HashSet<>(ledgerRepository.findDistinctMonthKeys()));
        try (XSSFWorkbook workbook = new XSSFWorkbook(); ByteArrayOutputStream out = new ByteArrayOutputStream()) {
            if (monthKeys.isEmpty()) {
                Sheet sheet = workbook.createSheet("No_Data");
                sheet.createRow(0).createCell(0).setCellValue("No paid ledger entries available yet.");
            } else {
                for (String monthKey : monthKeys) {
                    buildMonthSheet(workbook, monthKey, ledgerRepository.findByMonthKeyOrderByTransactionDateAsc(monthKey));
                }
            }
            workbook.write(out);
            return out.toByteArray();
        } catch (IOException e) {
            throw new RuntimeException("Failed to generate Excel workbook", e);
        }
    }

    public byte[] exportSingleMonthXlsx(String monthKey) {
        List<MonthlyLedgerEntry> entries = ledgerRepository.findByMonthKeyOrderByTransactionDateAsc(monthKey);
        try (XSSFWorkbook workbook = new XSSFWorkbook(); ByteArrayOutputStream out = new ByteArrayOutputStream()) {
            buildMonthSheet(workbook, monthKey, entries);
            workbook.write(out);
            return out.toByteArray();
        } catch (IOException e) {
            throw new RuntimeException("Failed to generate Excel workbook for " + monthKey, e);
        }
    }

    public String exportMonthCsv(String monthKey) {
        List<MonthlyLedgerEntry> entries = ledgerRepository.findByMonthKeyOrderByTransactionDateAsc(monthKey);
        StringBuilder sb = new StringBuilder();
        sb.append("Order Code,Date,Customer Name,Phone,Order Type,Delivery Address,Coordinates,Itemized Bill,Subtotal,Discount,Pkg+Delivery,GST,Gross Total,Payment Mode,Verification Status,Delivery Stage,Ledger Status,Payment Ref\n");
        for (MonthlyLedgerEntry e : entries) {
            sb.append(csvEscape(e.getOrderCode())).append(',')
              .append(csvEscape(e.getTransactionDate().format(DATE_FMT))).append(',')
              .append(csvEscape(e.getCustomerName())).append(',')
              .append(csvEscape(e.getCustomerPhone())).append(',')
              .append(csvEscape(e.getOrderType())).append(',')
              .append(csvEscape(e.getDeliveryAddress() != null ? e.getDeliveryAddress() : "")).append(',')
              .append(csvEscape(e.getCoordinates() != null ? e.getCoordinates() : "")).append(',')
              .append(csvEscape(e.getItemizedDetails() != null ? e.getItemizedDetails() : "")).append(',')
              .append(e.getSubtotal()).append(',')
              .append(e.getDiscountAmount()).append(',')
              .append(e.getPackagingAndDelivery()).append(',')
              .append(e.getGstAmount()).append(',')
              .append(e.getGrossTotal()).append(',')
              .append(csvEscape(e.getPaymentMode())).append(',')
              .append(csvEscape(e.getPaymentVerificationStatus() != null ? e.getPaymentVerificationStatus() : "VERIFIED")).append(',')
              .append(csvEscape(e.getDeliveryStage() != null ? e.getDeliveryStage() : "ORDER_PLACED")).append(',')
              .append(csvEscape(e.getLedgerStatus())).append(',')
              .append(csvEscape(e.getPaymentRef() != null ? e.getPaymentRef() : ""))
              .append('\n');
        }
        return sb.toString();
    }

    @Transactional
    public MonthlyLedgerEntry forceSyncOrder(Long orderId) {
        CustomerOrder order = orderRepository.findById(orderId)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found: " + orderId));
        return syncOrderToLedger(order);
    }

    public Map<String, Object> getYearlyBreakdown(Integer year) {
        List<MonthlyLedgerEntry> entries = ledgerRepository.findByYearNumOrderByTransactionDateAsc(year);
        Map<String, List<MonthlyLedgerEntry>> byMonth = entries.stream()
                .collect(Collectors.groupingBy(MonthlyLedgerEntry::getMonthKey));

        List<Map<String, Object>> months = sortMonthKeys(byMonth.keySet()).stream()
                .map(mk -> getMonthSummary(mk))
                .toList();

        BigDecimal yearTotal = entries.stream()
                .filter(e -> "ACTIVE".equals(e.getLedgerStatus()))
                .map(MonthlyLedgerEntry::getGrossTotal)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        Map<String, Object> result = new LinkedHashMap<>();
        result.put("year", year);
        result.put("totalAnnualRevenue", yearTotal);
        result.put("totalOrders", entries.size());
        result.put("months", months);
        return result;
    }

    public Map<String, Object> auditCheck() {
        List<CustomerOrder> paidOrders = orderRepository.findByStatusIgnoreCase("PAID");
        List<MonthlyLedgerEntry> ledgerEntries = ledgerRepository.findAll();
        Set<Long> ledgerOrderIds = ledgerEntries.stream().map(MonthlyLedgerEntry::getOrderId).collect(Collectors.toSet());

        List<String> missingOrderCodes = paidOrders.stream()
                .filter(o -> !ledgerOrderIds.contains(o.getId()))
                .map(CustomerOrder::getOrderCode)
                .toList();

        Map<String, Object> audit = new LinkedHashMap<>();
        audit.put("consistent", missingOrderCodes.isEmpty());
        audit.put("paidOrdersCount", paidOrders.size());
        audit.put("ledgerEntriesCount", ledgerEntries.size());
        audit.put("missingInLedger", missingOrderCodes);
        return audit;
    }

    private void buildMonthSheet(XSSFWorkbook workbook, String monthKey, List<MonthlyLedgerEntry> entries) {
        Sheet sheet = workbook.createSheet(monthKey);

        Font titleFont = workbook.createFont();
        titleFont.setBold(true);
        titleFont.setFontHeightInPoints((short) 13);

        CellStyle titleStyle = workbook.createCellStyle();
        titleStyle.setFont(titleFont);

        Font headerFont = workbook.createFont();
        headerFont.setBold(true);
        headerFont.setColor(IndexedColors.WHITE.getIndex());

        CellStyle headerStyle = workbook.createCellStyle();
        headerStyle.setFont(headerFont);
        headerStyle.setFillForegroundColor(IndexedColors.DARK_RED.getIndex());
        headerStyle.setFillPattern(FillPatternType.SOLID_FOREGROUND);
        headerStyle.setAlignment(HorizontalAlignment.CENTER);

        DataFormat dataFormat = workbook.createDataFormat();
        CellStyle currencyStyle = workbook.createCellStyle();
        currencyStyle.setDataFormat(dataFormat.getFormat("₹#,##0.00"));

        CellStyle totalStyle = workbook.createCellStyle();
        Font boldFont = workbook.createFont();
        boldFont.setBold(true);
        totalStyle.setFont(boldFont);
        totalStyle.setDataFormat(dataFormat.getFormat("₹#,##0.00"));
        totalStyle.setFillForegroundColor(IndexedColors.LIGHT_YELLOW.getIndex());
        totalStyle.setFillPattern(FillPatternType.SOLID_FOREGROUND);

        Row titleRow = sheet.createRow(0);
        Cell titleCell = titleRow.createCell(0);
        titleCell.setCellValue("Tejas Biryani Zone - Vignana Nagar, Bengaluru | Monthly Ledger: " + monthKey);
        titleCell.setCellStyle(titleStyle);

        String[] headers = {
                "Order Code", "Date & Time", "Customer Name", "Phone", "Order Type",
                "Delivery Address", "Coordinates", "Itemized Bill",
                "Subtotal (₹)", "Discount (₹)", "Pkg & Delivery (₹)",
                "GST (₹)", "Gross Total (₹)", "Payment Mode",
                "Verification Status", "Delivery Stage", "Ledger Status", "Payment Ref"
        };

        Row headerRow = sheet.createRow(2);
        for (int i = 0; i < headers.length; i++) {
            Cell c = headerRow.createCell(i);
            c.setCellValue(headers[i]);
            c.setCellStyle(headerStyle);
        }

        int rowIdx = 3;
        for (MonthlyLedgerEntry e : entries) {
            Row r = sheet.createRow(rowIdx++);
            r.createCell(0).setCellValue(e.getOrderCode());
            r.createCell(1).setCellValue(e.getTransactionDate().format(DATE_FMT));
            r.createCell(2).setCellValue(e.getCustomerName());
            r.createCell(3).setCellValue(e.getCustomerPhone());
            r.createCell(4).setCellValue(e.getOrderType());
            r.createCell(5).setCellValue(e.getDeliveryAddress() != null ? e.getDeliveryAddress() : "");
            r.createCell(6).setCellValue(e.getCoordinates() != null ? e.getCoordinates() : "");
            r.createCell(7).setCellValue(e.getItemizedDetails() != null ? e.getItemizedDetails() : "");

            createCurrencyCell(r, 8, e.getSubtotal(), currencyStyle);
            createCurrencyCell(r, 9, e.getDiscountAmount(), currencyStyle);
            createCurrencyCell(r, 10, e.getPackagingAndDelivery(), currencyStyle);
            createCurrencyCell(r, 11, e.getGstAmount(), currencyStyle);
            createCurrencyCell(r, 12, e.getGrossTotal(), currencyStyle);

            r.createCell(13).setCellValue(e.getPaymentMode());
            r.createCell(14).setCellValue(e.getPaymentVerificationStatus() != null ? e.getPaymentVerificationStatus() : "VERIFIED");
            r.createCell(15).setCellValue(e.getDeliveryStage() != null ? e.getDeliveryStage() : "ORDER_PLACED");
            r.createCell(16).setCellValue(e.getLedgerStatus());
            r.createCell(17).setCellValue(e.getPaymentRef() != null ? e.getPaymentRef() : "");
        }

        if (!entries.isEmpty()) {
            Row sumRow = sheet.createRow(rowIdx + 1);
            Cell labelCell = sumRow.createCell(0);
            labelCell.setCellValue("MONTHLY TOTAL");
            labelCell.setCellStyle(totalStyle);

            int firstDataRow = 4; // 1-indexed Excel row
            int lastDataRow = rowIdx;
            String[] cols = {"I", "J", "K", "L", "M"};
            for (int i = 0; i < cols.length; i++) {
                Cell sumCell = sumRow.createCell(8 + i);
                sumCell.setCellFormula("SUM(" + cols[i] + firstDataRow + ":" + cols[i] + lastDataRow + ")");
                sumCell.setCellStyle(totalStyle);
            }
        }

        for (int i = 0; i < headers.length; i++) {
            sheet.autoSizeColumn(i);
        }
    }

    private void createCurrencyCell(Row row, int colIdx, BigDecimal value, CellStyle style) {
        Cell cell = row.createCell(colIdx);
        cell.setCellValue(value != null ? value.doubleValue() : 0.0);
        cell.setCellStyle(style);
    }

    private List<String> sortMonthKeys(Set<String> keys) {
        return keys.stream()
                .sorted(Comparator.comparing(k -> YearMonth.parse(k, MONTH_KEY_FMT)))
                .collect(Collectors.toList());
    }

    private String csvEscape(String val) {
        if (val.contains(",") || val.contains("\"")) {
            return "\"" + val.replace("\"", "\"\"") + "\"";
        }
        return val;
    }
}
