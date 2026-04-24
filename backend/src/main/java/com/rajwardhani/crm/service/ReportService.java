package com.rajwardhani.crm.service;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

public interface ReportService {
    
    // Dashboard Reports
    Map<String, Object> getDashboardSummary();
    List<Map<String, Object>> getRecentActivities(int limit);
    
    // Sales Reports
    Map<String, Object> getSalesPipeline();
    List<Map<String, Object>> getSalesByRep();
    List<Map<String, Object>> getSalesPerformance(LocalDate startDate, LocalDate endDate);
    List<Map<String, Object>> getMonthlySales(int months);
    Map<String, Object> getSalesForecast();
    
    // Lead Reports
    Map<String, Object> getLeadSummary();
    List<Map<String, Object>> getLeadsBySource();
    Map<String, Object> getLeadConversionRate();
    List<Map<String, Object>> getLeadFunnel();
    List<Map<String, Object>> getLeadAgingReport();
    List<Map<String, Object>> getPendingFollowUps(Long userId);
    
    // Deal Reports
    Map<String, Object> getDealSummary();
    List<Map<String, Object>> getDealsByStage();
    Map<String, Object> getRevenueReport(LocalDate startDate, LocalDate endDate);
    Map<String, Object> getWinLossReport();
    Map<String, Object> getAverageDealCycle();
    List<Map<String, Object>> getTopCustomers(int limit);
    
    // Customer Reports
    Map<String, Object> getCustomerSummary();
    List<Map<String, Object>> getCustomersByRegion();
    List<Map<String, Object>> getCustomerLifetimeValue();
    Map<String, Object> getCustomerRetention();
    
    // Performance Reports
    List<Map<String, Object>> getTeamPerformance(LocalDate startDate, LocalDate endDate);
    Map<String, Object> getUserPerformance(Long userId);
    Map<String, Object> getKPIReport();
    
    // Export
    String exportSalesToCsv(LocalDate startDate, LocalDate endDate);
    String exportLeadsToCsv();
    String exportDealsToCsv();
}