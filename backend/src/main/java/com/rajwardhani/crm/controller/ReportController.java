package com.rajwardhani.crm.controller;

import com.rajwardhani.crm.service.ReportService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/reports")
@CrossOrigin(origins = "*")
public class ReportController {

    @Autowired
    private ReportService reportService;

    // ==================== DASHBOARD REPORTS ====================
    
    @GetMapping("/dashboard/summary")
    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER')")
    public ResponseEntity<Map<String, Object>> getDashboardSummary() {
        return ResponseEntity.ok(reportService.getDashboardSummary());
    }
    
    @GetMapping("/dashboard/recent-activities")
    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER', 'SALES_REP')")
    public ResponseEntity<List<Map<String, Object>>> getRecentActivities(
            @RequestParam(defaultValue = "10") int limit) {
        return ResponseEntity.ok(reportService.getRecentActivities(limit));
    }
    
    // ==================== SALES REPORTS ====================
    
    @GetMapping("/sales/pipeline")
    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER')")
    public ResponseEntity<Map<String, Object>> getSalesPipeline() {
        return ResponseEntity.ok(reportService.getSalesPipeline());
    }
    
    @GetMapping("/sales/by-rep")
    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER')")
    public ResponseEntity<List<Map<String, Object>>> getSalesByRep() {
        return ResponseEntity.ok(reportService.getSalesByRep());
    }
    
    @GetMapping("/sales/performance")
    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER')")
    public ResponseEntity<List<Map<String, Object>>> getSalesPerformance(
            @RequestParam(required = false) LocalDate startDate,
            @RequestParam(required = false) LocalDate endDate) {
        return ResponseEntity.ok(reportService.getSalesPerformance(startDate, endDate));
    }
    
    @GetMapping("/sales/monthly")
    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER')")
    public ResponseEntity<List<Map<String, Object>>> getMonthlySales(
            @RequestParam(defaultValue = "12") int months) {
        return ResponseEntity.ok(reportService.getMonthlySales(months));
    }
    
    @GetMapping("/sales/forecast")
    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER')")
    public ResponseEntity<Map<String, Object>> getSalesForecast() {
        return ResponseEntity.ok(reportService.getSalesForecast());
    }
    
    // ==================== LEAD REPORTS ====================
    
    @GetMapping("/leads/summary")
    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER')")
    public ResponseEntity<Map<String, Object>> getLeadSummary() {
        return ResponseEntity.ok(reportService.getLeadSummary());
    }
    
    @GetMapping("/leads/by-source")
    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER')")
    public ResponseEntity<List<Map<String, Object>>> getLeadsBySource() {
        return ResponseEntity.ok(reportService.getLeadsBySource());
    }
    
    @GetMapping("/leads/conversion-rate")
    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER')")
    public ResponseEntity<Map<String, Object>> getLeadConversionRate() {
        return ResponseEntity.ok(reportService.getLeadConversionRate());
    }
    
    @GetMapping("/leads/funnel")
    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER')")
    public ResponseEntity<List<Map<String, Object>>> getLeadFunnel() {
        return ResponseEntity.ok(reportService.getLeadFunnel());
    }
    
    @GetMapping("/leads/aging")
    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER')")
    public ResponseEntity<List<Map<String, Object>>> getLeadAgingReport() {
        return ResponseEntity.ok(reportService.getLeadAgingReport());
    }
    
    @GetMapping("/leads/follow-up")
    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER', 'SALES_REP')")
    public ResponseEntity<List<Map<String, Object>>> getPendingFollowUps(
            @RequestParam(required = false) Long userId) {
        return ResponseEntity.ok(reportService.getPendingFollowUps(userId));
    }
    
    // ==================== DEAL REPORTS ====================
    
    @GetMapping("/deals/summary")
    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER')")
    public ResponseEntity<Map<String, Object>> getDealSummary() {
        return ResponseEntity.ok(reportService.getDealSummary());
    }
    
    @GetMapping("/deals/by-stage")
    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER')")
    public ResponseEntity<List<Map<String, Object>>> getDealsByStage() {
        return ResponseEntity.ok(reportService.getDealsByStage());
    }
    
    @GetMapping("/deals/revenue")
    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER')")
    public ResponseEntity<Map<String, Object>> getRevenueReport(
            @RequestParam(required = false) LocalDate startDate,
            @RequestParam(required = false) LocalDate endDate) {
        return ResponseEntity.ok(reportService.getRevenueReport(startDate, endDate));
    }
    
    @GetMapping("/deals/win-loss")
    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER')")
    public ResponseEntity<Map<String, Object>> getWinLossReport() {
        return ResponseEntity.ok(reportService.getWinLossReport());
    }
    
    @GetMapping("/deals/average-cycle")
    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER')")
    public ResponseEntity<Map<String, Object>> getAverageDealCycle() {
        return ResponseEntity.ok(reportService.getAverageDealCycle());
    }
    
    @GetMapping("/deals/top-customers")
    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER')")
    public ResponseEntity<List<Map<String, Object>>> getTopCustomers(
            @RequestParam(defaultValue = "10") int limit) {
        return ResponseEntity.ok(reportService.getTopCustomers(limit));
    }
    
    // ==================== CUSTOMER REPORTS ====================
    
    @GetMapping("/customers/summary")
    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER')")
    public ResponseEntity<Map<String, Object>> getCustomerSummary() {
        return ResponseEntity.ok(reportService.getCustomerSummary());
    }
    
    @GetMapping("/customers/by-region")
    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER')")
    public ResponseEntity<List<Map<String, Object>>> getCustomersByRegion() {
        return ResponseEntity.ok(reportService.getCustomersByRegion());
    }
    
    @GetMapping("/customers/lifetime-value")
    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER')")
    public ResponseEntity<List<Map<String, Object>>> getCustomerLifetimeValue() {
        return ResponseEntity.ok(reportService.getCustomerLifetimeValue());
    }
    
    @GetMapping("/customers/retention")
    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER')")
    public ResponseEntity<Map<String, Object>> getCustomerRetention() {
        return ResponseEntity.ok(reportService.getCustomerRetention());
    }
    
    // ==================== PERFORMANCE REPORTS ====================
    
    @GetMapping("/performance/team")
    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER')")
    public ResponseEntity<List<Map<String, Object>>> getTeamPerformance(
            @RequestParam(required = false) LocalDate startDate,
            @RequestParam(required = false) LocalDate endDate) {
        return ResponseEntity.ok(reportService.getTeamPerformance(startDate, endDate));
    }
    
    @GetMapping("/performance/user/{userId}")
    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER') or #userId == authentication.principal.id")
    public ResponseEntity<Map<String, Object>> getUserPerformance(@PathVariable Long userId) {
        return ResponseEntity.ok(reportService.getUserPerformance(userId));
    }
    
    @GetMapping("/performance/kpi")
    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER')")
    public ResponseEntity<Map<String, Object>> getKPIReport() {
        return ResponseEntity.ok(reportService.getKPIReport());
    }
    
    // ==================== EXPORT REPORTS ====================
    
    @GetMapping("/export/sales-csv")
    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER')")
    public ResponseEntity<String> exportSalesToCsv(
            @RequestParam(required = false) LocalDate startDate,
            @RequestParam(required = false) LocalDate endDate) {
        return ResponseEntity.ok(reportService.exportSalesToCsv(startDate, endDate));
    }
    
    @GetMapping("/export/leads-csv")
    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER')")
    public ResponseEntity<String> exportLeadsToCsv() {
        return ResponseEntity.ok(reportService.exportLeadsToCsv());
    }
    
    @GetMapping("/export/deals-csv")
    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER')")
    public ResponseEntity<String> exportDealsToCsv() {
        return ResponseEntity.ok(reportService.exportDealsToCsv());
    }
}