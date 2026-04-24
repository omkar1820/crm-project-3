package com.rajwardhani.crm.service.impl;

import com.rajwardhani.crm.entity.User;
import com.rajwardhani.crm.repository.*;
import com.rajwardhani.crm.service.ReportService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class ReportServiceImpl implements ReportService {

    @Autowired
    private DealRepository dealRepository;
    
    @Autowired
    private LeadRepository leadRepository;
    
    @Autowired
    private UserRepository userRepository;
    
    @Autowired
    private CustomerRepository customerRepository;

    // ==================== DASHBOARD REPORTS ====================
    
    @Override
    public Map<String, Object> getDashboardSummary() {
        Map<String, Object> summary = new HashMap<>();
        
        long totalCustomers = customerRepository.count();
        long totalLeads = leadRepository.count();
        long totalDeals = dealRepository.count();
        
        BigDecimal totalRevenue = dealRepository.findAll().stream()
                .filter(d -> d.getStage().name().equals("WON"))
                .map(d -> d.getAmount() != null ? d.getAmount() : BigDecimal.ZERO)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        
        long wonLeads = leadRepository.findByStatus(com.rajwardhani.crm.enums.LeadStatus.WON).size();
        double conversionRate = totalLeads > 0 ? (wonLeads * 100.0 / totalLeads) : 0;
        
        long activeUsers = userRepository.findAll().stream().filter(u -> u.getIsActive()).count();
        
        summary.put("totalCustomers", totalCustomers);
        summary.put("totalLeads", totalLeads);
        summary.put("totalDeals", totalDeals);
        summary.put("totalRevenue", totalRevenue);
        summary.put("conversionRate", Math.round(conversionRate * 100) / 100.0);
        summary.put("activeUsers", activeUsers);
        summary.put("reportDate", LocalDate.now());
        
        return summary;
    }
    
    @Override
    public List<Map<String, Object>> getRecentActivities(int limit) {
        List<Map<String, Object>> activities = new ArrayList<>();
        
        // Recent leads
        leadRepository.findAll().stream()
                .sorted((a, b) -> b.getCreatedAt().compareTo(a.getCreatedAt()))
                .limit(limit)
                .forEach(lead -> {
                    Map<String, Object> activity = new HashMap<>();
                    activity.put("type", "LEAD_CREATED");
                    activity.put("description", "New lead created: " + lead.getName());
                    activity.put("timestamp", lead.getCreatedAt());
                    activity.put("user", lead.getAssignedTo() != null ? 
                        lead.getAssignedTo().getFirstName() : "Unassigned");
                    activities.add(activity);
                });
        
        // Recent deals
        dealRepository.findAll().stream()
                .sorted((a, b) -> b.getCreatedAt().compareTo(a.getCreatedAt()))
                .limit(limit)
                .forEach(deal -> {
                    Map<String, Object> activity = new HashMap<>();
                    activity.put("type", "DEAL_CREATED");
                    activity.put("description", "New deal created: " + deal.getName());
                    activity.put("timestamp", deal.getCreatedAt());
                    activity.put("user", deal.getOwner() != null ? 
                        deal.getOwner().getFirstName() : "Unassigned");
                    activities.add(activity);
                });
        
        return activities.stream().limit(limit).collect(Collectors.toList());
    }
    
    // ==================== SALES REPORTS ====================
    
    @Override
    public Map<String, Object> getSalesPipeline() {
        Map<String, Object> pipeline = new HashMap<>();
        
        // Leads by status
        Map<String, Long> leadsByStatus = new HashMap<>();
        for (com.rajwardhani.crm.enums.LeadStatus status : com.rajwardhani.crm.enums.LeadStatus.values()) {
            long count = leadRepository.findByStatus(status).size();
            if (count > 0) {
                leadsByStatus.put(status.name(), count);
            }
        }
        
        // Deals by stage with value
        Map<String, Object> dealsByStage = new HashMap<>();
        for (com.rajwardhani.crm.enums.DealStage stage : com.rajwardhani.crm.enums.DealStage.values()) {
            List<com.rajwardhani.crm.entity.Deal> deals = dealRepository.findByStage(stage);
            if (!deals.isEmpty()) {
                Map<String, Object> stageData = new HashMap<>();
                stageData.put("count", deals.size());
                stageData.put("totalValue", deals.stream()
                        .map(d -> d.getAmount() != null ? d.getAmount() : BigDecimal.ZERO)
                        .reduce(BigDecimal.ZERO, BigDecimal::add));
                dealsByStage.put(stage.name(), stageData);
            }
        }
        
        BigDecimal pipelineValue = dealRepository.findAll().stream()
                .filter(d -> !d.getStage().name().equals("WON") && !d.getStage().name().equals("LOST"))
                .map(d -> d.getAmount() != null ? d.getAmount() : BigDecimal.ZERO)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        
        pipeline.put("leadsByStatus", leadsByStatus);
        pipeline.put("dealsByStage", dealsByStage);
        pipeline.put("totalPipelineValue", pipelineValue);
        
        return pipeline;
    }
    
    @Override
    public List<Map<String, Object>> getSalesByRep() {
        List<Map<String, Object>> salesByRep = new ArrayList<>();
        
        userRepository.findAll().stream()
                .filter(u -> u.getRole().name().contains("SALES") || u.getRole().name().contains("MANAGER"))
                .forEach(user -> {
                    Map<String, Object> repData = new HashMap<>();
                    repData.put("userId", user.getId());
                    repData.put("name", user.getFirstName() + " " + user.getLastName());
                    repData.put("email", user.getEmail());
                    
                    long assignedLeads = leadRepository.findByAssignedToId(user.getId()).size();
                    long wonLeads = leadRepository.findByAssignedToIdAndStatus(
                        user.getId(), com.rajwardhani.crm.enums.LeadStatus.WON).size();
                    
                    List<com.rajwardhani.crm.entity.Deal> deals = dealRepository.findByOwnerId(user.getId());
                    BigDecimal totalRevenue = deals.stream()
                            .filter(d -> d.getStage().name().equals("WON"))
                            .map(d -> d.getAmount() != null ? d.getAmount() : BigDecimal.ZERO)
                            .reduce(BigDecimal.ZERO, BigDecimal::add);
                    
                    double conversionRate = assignedLeads > 0 ? (wonLeads * 100.0 / assignedLeads) : 0;
                    
                    repData.put("assignedLeads", assignedLeads);
                    repData.put("wonLeads", wonLeads);
                    repData.put("totalDeals", deals.size());
                    repData.put("totalRevenue", totalRevenue);
                    repData.put("conversionRate", Math.round(conversionRate * 100) / 100.0);
                    
                    salesByRep.add(repData);
                });
        
        return salesByRep;
    }
    
    @Override
    public List<Map<String, Object>> getSalesPerformance(LocalDate startDate, LocalDate endDate) {
        LocalDate effectiveStartDate = startDate != null ? startDate : LocalDate.now().minusMonths(1);
        LocalDate effectiveEndDate = endDate != null ? endDate : LocalDate.now();
        
        final LocalDate finalStartDate = effectiveStartDate;
        final LocalDate finalEndDate = effectiveEndDate;
        
        List<Map<String, Object>> performance = new ArrayList<>();
        
        userRepository.findAll().stream()
                .filter(u -> u.getRole().name().contains("SALES") || u.getRole().name().contains("MANAGER"))
                .forEach(user -> {
                    long newLeads = leadRepository.findByAssignedToId(user.getId()).stream()
                            .filter(l -> l.getCreatedAt().toLocalDate().isAfter(finalStartDate) &&
                                       l.getCreatedAt().toLocalDate().isBefore(finalEndDate))
                            .count();
                    
                    BigDecimal revenue = dealRepository.findByOwnerId(user.getId()).stream()
                            .filter(d -> d.getStage().name().equals("WON"))
                            .filter(d -> d.getActualCloseDate() != null)
                            .filter(d -> d.getActualCloseDate().isAfter(finalStartDate) &&
                                       d.getActualCloseDate().isBefore(finalEndDate))
                            .map(d -> d.getAmount() != null ? d.getAmount() : BigDecimal.ZERO)
                            .reduce(BigDecimal.ZERO, BigDecimal::add);
                    
                    Map<String, Object> perfData = new HashMap<>();
                    perfData.put("userId", user.getId());
                    perfData.put("name", user.getFirstName() + " " + user.getLastName());
                    perfData.put("newLeads", newLeads);
                    perfData.put("revenue", revenue);
                    perfData.put("period", finalStartDate + " to " + finalEndDate);
                    
                    performance.add(perfData);
                });
        
        return performance;
    }
    
    @Override
    public List<Map<String, Object>> getMonthlySales(int months) {
        List<Map<String, Object>> monthlySales = new ArrayList<>();
        LocalDate now = LocalDate.now();
        
        for (int i = months - 1; i >= 0; i--) {
            LocalDate monthStart = now.minusMonths(i).withDayOfMonth(1);
            LocalDate monthEnd = monthStart.withDayOfMonth(monthStart.lengthOfMonth());
            
            final LocalDate finalMonthStart = monthStart;
            final LocalDate finalMonthEnd = monthEnd;
            
            BigDecimal monthlyRevenue = dealRepository.findAll().stream()
                    .filter(d -> d.getStage().name().equals("WON"))
                    .filter(d -> d.getActualCloseDate() != null)
                    .filter(d -> d.getActualCloseDate().isAfter(finalMonthStart) &&
                               d.getActualCloseDate().isBefore(finalMonthEnd))
                    .map(d -> d.getAmount() != null ? d.getAmount() : BigDecimal.ZERO)
                    .reduce(BigDecimal.ZERO, BigDecimal::add);
            
            long monthlyLeads = leadRepository.findAll().stream()
                    .filter(l -> l.getCreatedAt().toLocalDate().isAfter(finalMonthStart) &&
                               l.getCreatedAt().toLocalDate().isBefore(finalMonthEnd))
                    .count();
            
            Map<String, Object> monthData = new HashMap<>();
            monthData.put("month", monthStart.getMonth().toString() + " " + monthStart.getYear());
            monthData.put("revenue", monthlyRevenue);
            monthData.put("leads", monthlyLeads);
            monthData.put("startDate", monthStart);
            monthData.put("endDate", monthEnd);
            
            monthlySales.add(monthData);
        }
        
        return monthlySales;
    }
    
    @Override
    public Map<String, Object> getSalesForecast() {
        Map<String, Object> forecast = new HashMap<>();
        
        LocalDate now = LocalDate.now();
        int currentQuarter = (now.getMonthValue() - 1) / 3 + 1;
        LocalDate quarterStart = LocalDate.of(now.getYear(), (currentQuarter - 1) * 3 + 1, 1);
        LocalDate quarterEnd = quarterStart.plusMonths(3).minusDays(1);
        
        final LocalDate finalQuarterStart = quarterStart;
        final LocalDate finalQuarterEnd = quarterEnd;
        
        BigDecimal currentQuarterRevenue = dealRepository.findAll().stream()
                .filter(d -> d.getStage().name().equals("WON"))
                .filter(d -> d.getActualCloseDate() != null)
                .filter(d -> d.getActualCloseDate().isAfter(finalQuarterStart) &&
                           d.getActualCloseDate().isBefore(finalQuarterEnd))
                .map(d -> d.getAmount() != null ? d.getAmount() : BigDecimal.ZERO)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        
        BigDecimal pipelineValue = dealRepository.findAll().stream()
                .filter(d -> !d.getStage().name().equals("WON") && !d.getStage().name().equals("LOST"))
                .map(d -> d.getAmount() != null ? d.getAmount() : BigDecimal.ZERO)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        
        BigDecimal projectedNextQuarter = pipelineValue.multiply(BigDecimal.valueOf(0.3));
        
        forecast.put("currentQuarterRevenue", currentQuarterRevenue);
        forecast.put("pipelineValue", pipelineValue);
        forecast.put("projectedNextQuarter", projectedNextQuarter);
        forecast.put("quarter", "Q" + currentQuarter + " " + now.getYear());
        
        return forecast;
    }
    
    // ==================== LEAD REPORTS ====================
    
    @Override
    public Map<String, Object> getLeadSummary() {
        Map<String, Object> summary = new HashMap<>();
        
        long totalLeads = leadRepository.count();
        long newLeads = leadRepository.findByStatus(com.rajwardhani.crm.enums.LeadStatus.NEW).size();
        long contactedLeads = leadRepository.findByStatus(com.rajwardhani.crm.enums.LeadStatus.CONTACTED).size();
        long qualifiedLeads = leadRepository.findByStatus(com.rajwardhani.crm.enums.LeadStatus.QUALIFIED).size();
        long proposalSent = leadRepository.findByStatus(com.rajwardhani.crm.enums.LeadStatus.PROPOSAL_SENT).size();
        long negotiation = leadRepository.findByStatus(com.rajwardhani.crm.enums.LeadStatus.NEGOTIATION).size();
        long wonLeads = leadRepository.findByStatus(com.rajwardhani.crm.enums.LeadStatus.WON).size();
        long lostLeads = leadRepository.findByStatus(com.rajwardhani.crm.enums.LeadStatus.LOST).size();
        
        double winRate = totalLeads > 0 ? (wonLeads * 100.0 / totalLeads) : 0;
        
        summary.put("totalLeads", totalLeads);
        summary.put("newLeads", newLeads);
        summary.put("contactedLeads", contactedLeads);
        summary.put("qualifiedLeads", qualifiedLeads);
        summary.put("proposalSent", proposalSent);
        summary.put("negotiation", negotiation);
        summary.put("wonLeads", wonLeads);
        summary.put("lostLeads", lostLeads);
        summary.put("winRate", Math.round(winRate * 100) / 100.0);
        
        return summary;
    }
    
    @Override
    public List<Map<String, Object>> getLeadsBySource() {
        Map<String, Long> sourceMap = new HashMap<>();
        
        leadRepository.findAll().forEach(lead -> {
            String source = lead.getSource() != null ? lead.getSource() : "Unknown";
            sourceMap.put(source, sourceMap.getOrDefault(source, 0L) + 1);
        });
        
        List<Map<String, Object>> leadsBySource = new ArrayList<>();
        for (Map.Entry<String, Long> entry : sourceMap.entrySet()) {
            Map<String, Object> sourceData = new HashMap<>();
            sourceData.put("source", entry.getKey());
            sourceData.put("count", entry.getValue());
            leadsBySource.add(sourceData);
        }
        
        return leadsBySource;
    }
    
    @Override
    public Map<String, Object> getLeadConversionRate() {
        Map<String, Object> conversionData = new HashMap<>();
        
        long totalLeads = leadRepository.count();
        long wonLeads = leadRepository.findByStatus(com.rajwardhani.crm.enums.LeadStatus.WON).size();
        long lostLeads = leadRepository.findByStatus(com.rajwardhani.crm.enums.LeadStatus.LOST).size();
        
        double conversionRate = totalLeads > 0 ? (wonLeads * 100.0 / totalLeads) : 0;
        double lossRate = totalLeads > 0 ? (lostLeads * 100.0 / totalLeads) : 0;
        
        conversionData.put("totalLeads", totalLeads);
        conversionData.put("convertedLeads", wonLeads);
        conversionData.put("lostLeads", lostLeads);
        conversionData.put("conversionRate", Math.round(conversionRate * 100) / 100.0);
        conversionData.put("lossRate", Math.round(lossRate * 100) / 100.0);
        
        return conversionData;
    }
    
    @Override
    public List<Map<String, Object>> getLeadFunnel() {
        List<Map<String, Object>> funnel = new ArrayList<>();
        
        for (com.rajwardhani.crm.enums.LeadStatus status : com.rajwardhani.crm.enums.LeadStatus.values()) {
            long count = leadRepository.findByStatus(status).size();
            Map<String, Object> stage = new HashMap<>();
            stage.put("stage", status.name());
            stage.put("count", count);
            funnel.add(stage);
        }
        
        return funnel;
    }
    
    @Override
    public List<Map<String, Object>> getLeadAgingReport() {
        List<Map<String, Object>> agingReport = new ArrayList<>();
        LocalDateTime now = LocalDateTime.now();
        
        leadRepository.findAll().stream()
                .filter(l -> !l.getStatus().name().equals("WON") && !l.getStatus().name().equals("LOST"))
                .forEach(lead -> {
                    long daysOld = ChronoUnit.DAYS.between(lead.getCreatedAt(), now);
                    String aging;
                    if (daysOld <= 7) aging = "0-7 days";
                    else if (daysOld <= 15) aging = "8-15 days";
                    else if (daysOld <= 30) aging = "16-30 days";
                    else aging = "30+ days";
                    
                    Map<String, Object> leadData = new HashMap<>();
                    leadData.put("id", lead.getId());
                    leadData.put("name", lead.getName());
                    leadData.put("company", lead.getCompany());
                    leadData.put("status", lead.getStatus().name());
                    leadData.put("daysOld", daysOld);
                    leadData.put("aging", aging);
                    leadData.put("createdAt", lead.getCreatedAt());
                    
                    agingReport.add(leadData);
                });
        
        return agingReport;
    }
    
    @Override
    public List<Map<String, Object>> getPendingFollowUps(Long userId) {
        List<Map<String, Object>> followUps = new ArrayList<>();
        LocalDateTime now = LocalDateTime.now();
        
        final Long finalUserId = userId;
        
        leadRepository.findAll().stream()
                .filter(l -> l.getFollowUpDate() != null)
                .filter(l -> l.getFollowUpDate().isAfter(now))
                .filter(l -> finalUserId == null || (l.getAssignedTo() != null && l.getAssignedTo().getId().equals(finalUserId)))
                .sorted((a, b) -> a.getFollowUpDate().compareTo(b.getFollowUpDate()))
                .forEach(lead -> {
                    Map<String, Object> followUp = new HashMap<>();
                    followUp.put("id", lead.getId());
                    followUp.put("name", lead.getName());
                    followUp.put("company", lead.getCompany());
                    followUp.put("phone", lead.getPhone());
                    followUp.put("email", lead.getEmail());
                    followUp.put("status", lead.getStatus().name());
                    followUp.put("followUpDate", lead.getFollowUpDate());
                    followUp.put("assignedTo", lead.getAssignedTo() != null ? 
                        lead.getAssignedTo().getFirstName() + " " + lead.getAssignedTo().getLastName() : "Unassigned");
                    followUp.put("daysRemaining", ChronoUnit.DAYS.between(now, lead.getFollowUpDate()));
                    
                    followUps.add(followUp);
                });
        
        return followUps;
    }
    
    // ==================== DEAL REPORTS ====================
    
    @Override
    public Map<String, Object> getDealSummary() {
        Map<String, Object> summary = new HashMap<>();
        
        long totalDeals = dealRepository.count();
        long wonDeals = dealRepository.findByStage(com.rajwardhani.crm.enums.DealStage.WON).size();
        long lostDeals = dealRepository.findByStage(com.rajwardhani.crm.enums.DealStage.LOST).size();
        long activeDeals = totalDeals - wonDeals - lostDeals;
        
        BigDecimal totalRevenue = dealRepository.findAll().stream()
                .filter(d -> d.getStage().name().equals("WON"))
                .map(d -> d.getAmount() != null ? d.getAmount() : BigDecimal.ZERO)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        
        BigDecimal averageDealSize = wonDeals > 0 ? 
            totalRevenue.divide(BigDecimal.valueOf(wonDeals), RoundingMode.HALF_UP) : BigDecimal.ZERO;
        
        double winRate = totalDeals > 0 ? (wonDeals * 100.0 / totalDeals) : 0;
        
        summary.put("totalDeals", totalDeals);
        summary.put("activeDeals", activeDeals);
        summary.put("wonDeals", wonDeals);
        summary.put("lostDeals", lostDeals);
        summary.put("totalRevenue", totalRevenue);
        summary.put("averageDealSize", averageDealSize);
        summary.put("winRate", Math.round(winRate * 100) / 100.0);
        
        return summary;
    }
    
    @Override
    public List<Map<String, Object>> getDealsByStage() {
        List<Map<String, Object>> dealsByStage = new ArrayList<>();
        
        for (com.rajwardhani.crm.enums.DealStage stage : com.rajwardhani.crm.enums.DealStage.values()) {
            List<com.rajwardhani.crm.entity.Deal> deals = dealRepository.findByStage(stage);
            
            Map<String, Object> stageData = new HashMap<>();
            stageData.put("stage", stage.name());
            stageData.put("count", deals.size());
            stageData.put("totalValue", deals.stream()
                    .map(d -> d.getAmount() != null ? d.getAmount() : BigDecimal.ZERO)
                    .reduce(BigDecimal.ZERO, BigDecimal::add));
            dealsByStage.add(stageData);
        }
        
        return dealsByStage;
    }
    
    @Override
    public Map<String, Object> getRevenueReport(LocalDate startDate, LocalDate endDate) {
        LocalDate effectiveStartDate = startDate != null ? startDate : LocalDate.now().minusMonths(1);
        LocalDate effectiveEndDate = endDate != null ? endDate : LocalDate.now();
        
        final LocalDate finalStartDate = effectiveStartDate;
        final LocalDate finalEndDate = effectiveEndDate;
        
        Map<String, Object> revenueReport = new HashMap<>();
        
        BigDecimal totalRevenue = dealRepository.findAll().stream()
                .filter(d -> d.getStage().name().equals("WON"))
                .filter(d -> d.getActualCloseDate() != null)
                .filter(d -> d.getActualCloseDate().isAfter(finalStartDate) &&
                           d.getActualCloseDate().isBefore(finalEndDate))
                .map(d -> d.getAmount() != null ? d.getAmount() : BigDecimal.ZERO)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        
        Map<String, BigDecimal> revenueByRep = new HashMap<>();
        dealRepository.findAll().stream()
                .filter(d -> d.getStage().name().equals("WON"))
                .filter(d -> d.getActualCloseDate() != null)
                .filter(d -> d.getActualCloseDate().isAfter(finalStartDate) &&
                           d.getActualCloseDate().isBefore(finalEndDate))
                .forEach(deal -> {
                    String repName = deal.getOwner() != null ? 
                        deal.getOwner().getFirstName() + " " + deal.getOwner().getLastName() : "Unassigned";
                    revenueByRep.put(repName, revenueByRep.getOrDefault(repName, BigDecimal.ZERO)
                        .add(deal.getAmount() != null ? deal.getAmount() : BigDecimal.ZERO));
                });
        
        revenueReport.put("startDate", effectiveStartDate);
        revenueReport.put("endDate", effectiveEndDate);
        revenueReport.put("totalRevenue", totalRevenue);
        revenueReport.put("revenueByRep", revenueByRep);
        
        return revenueReport;
    }
    
    @Override
    public Map<String, Object> getWinLossReport() {
        Map<String, Object> winLossReport = new HashMap<>();
        
        long wonDeals = dealRepository.findByStage(com.rajwardhani.crm.enums.DealStage.WON).size();
        long lostDeals = dealRepository.findByStage(com.rajwardhani.crm.enums.DealStage.LOST).size();
        long totalClosed = wonDeals + lostDeals;
        
        Map<String, Long> lossReasons = new HashMap<>();
        dealRepository.findByStage(com.rajwardhani.crm.enums.DealStage.LOST).forEach(deal -> {
            String notes = deal.getDescription() != null ? deal.getDescription() : "";
            if (notes.toLowerCase().contains("price") || notes.toLowerCase().contains("budget")) {
                lossReasons.put("Price/Budget", lossReasons.getOrDefault("Price/Budget", 0L) + 1);
            } else if (notes.toLowerCase().contains("competitor")) {
                lossReasons.put("Competitor", lossReasons.getOrDefault("Competitor", 0L) + 1);
            } else if (notes.toLowerCase().contains("timeline")) {
                lossReasons.put("Timeline", lossReasons.getOrDefault("Timeline", 0L) + 1);
            } else {
                lossReasons.put("Other", lossReasons.getOrDefault("Other", 0L) + 1);
            }
        });
        
        winLossReport.put("wonDeals", wonDeals);
        winLossReport.put("lostDeals", lostDeals);
        winLossReport.put("totalClosed", totalClosed);
        winLossReport.put("winRate", totalClosed > 0 ? (wonDeals * 100.0 / totalClosed) : 0);
        winLossReport.put("lossReasons", lossReasons);
        
        return winLossReport;
    }
    
    @Override
    public Map<String, Object> getAverageDealCycle() {
        Map<String, Object> cycleData = new HashMap<>();
        
        List<Long> cycleDays = new ArrayList<>();
        dealRepository.findAll().stream()
                .filter(d -> d.getStage().name().equals("WON"))
                .filter(d -> d.getActualCloseDate() != null)
                .forEach(deal -> {
                    long days = ChronoUnit.DAYS.between(deal.getCreatedAt().toLocalDate(), deal.getActualCloseDate());
                    cycleDays.add(days);
                });
        
        double averageDays = cycleDays.stream().mapToLong(Long::longValue).average().orElse(0);
        long minDays = cycleDays.stream().mapToLong(Long::longValue).min().orElse(0);
        long maxDays = cycleDays.stream().mapToLong(Long::longValue).max().orElse(0);
        
        cycleData.put("averageDays", Math.round(averageDays * 100) / 100.0);
        cycleData.put("minDays", minDays);
        cycleData.put("maxDays", maxDays);
        cycleData.put("totalDealsAnalyzed", cycleDays.size());
        
        return cycleData;
    }
    
    @Override
    public List<Map<String, Object>> getTopCustomers(int limit) {
        Map<Long, Map<String, Object>> customerStats = new HashMap<>();
        
        dealRepository.findAll().stream()
                .filter(d -> d.getStage().name().equals("WON"))
                .filter(d -> d.getCustomer() != null)
                .forEach(deal -> {
                    Long customerId = deal.getCustomer().getId();
                    if (!customerStats.containsKey(customerId)) {
                        Map<String, Object> stats = new HashMap<>();
                        stats.put("id", customerId);
                        stats.put("name", deal.getCustomer().getName());
                        stats.put("company", deal.getCustomer().getCompany());
                        stats.put("totalDeals", 0L);
                        stats.put("totalRevenue", BigDecimal.ZERO);
                        customerStats.put(customerId, stats);
                    }
                    
                    Map<String, Object> stats = customerStats.get(customerId);
                    stats.put("totalDeals", (Long) stats.get("totalDeals") + 1);
                    stats.put("totalRevenue", ((BigDecimal) stats.get("totalRevenue")).add(
                        deal.getAmount() != null ? deal.getAmount() : BigDecimal.ZERO));
                });
        
        return customerStats.values().stream()
                .sorted((a, b) -> ((BigDecimal) b.get("totalRevenue")).compareTo((BigDecimal) a.get("totalRevenue")))
                .limit(limit)
                .collect(Collectors.toList());
    }
    
    // ==================== CUSTOMER REPORTS ====================
    
    @Override
    public Map<String, Object> getCustomerSummary() {
        Map<String, Object> summary = new HashMap<>();
        
        long totalCustomers = customerRepository.count();
        long activeCustomers = customerRepository.findAll().stream().filter(c -> c.getIsActive()).count();
        
        long customersWithDeals = dealRepository.findAll().stream()
                .filter(d -> d.getCustomer() != null)
                .map(d -> d.getCustomer().getId())
                .distinct()
                .count();
        
        summary.put("totalCustomers", totalCustomers);
        summary.put("activeCustomers", activeCustomers);
        summary.put("customersWithDeals", customersWithDeals);
        summary.put("inactiveCustomers", totalCustomers - activeCustomers);
        
        return summary;
    }
    
    @Override
    public List<Map<String, Object>> getCustomersByRegion() {
        Map<String, Long> regionMap = new HashMap<>();
        
        customerRepository.findAll().forEach(customer -> {
            String city = customer.getCity() != null ? customer.getCity() : "Unknown";
            String state = customer.getState() != null ? customer.getState() : "Unknown";
            String region = city + ", " + state;
            regionMap.put(region, regionMap.getOrDefault(region, 0L) + 1);
        });
        
        List<Map<String, Object>> customersByRegion = new ArrayList<>();
        for (Map.Entry<String, Long> entry : regionMap.entrySet()) {
            Map<String, Object> regionData = new HashMap<>();
            regionData.put("region", entry.getKey());
            regionData.put("count", entry.getValue());
            customersByRegion.add(regionData);
        }
        
        return customersByRegion;
    }
    
    @Override
    public List<Map<String, Object>> getCustomerLifetimeValue() {
        Map<Long, Map<String, Object>> customerLTV = new HashMap<>();
        
        dealRepository.findAll().stream()
                .filter(d -> d.getStage().name().equals("WON"))
                .filter(d -> d.getCustomer() != null)
                .forEach(deal -> {
                    Long customerId = deal.getCustomer().getId();
                    if (!customerLTV.containsKey(customerId)) {
                        Map<String, Object> ltvData = new HashMap<>();
                        ltvData.put("id", customerId);
                        ltvData.put("name", deal.getCustomer().getName());
                        ltvData.put("company", deal.getCustomer().getCompany());
                        ltvData.put("email", deal.getCustomer().getEmail());
                        ltvData.put("phone", deal.getCustomer().getPhone());
                        ltvData.put("totalSpent", BigDecimal.ZERO);
                        ltvData.put("totalDeals", 0L);
                        ltvData.put("firstDealDate", deal.getCreatedAt());
                        ltvData.put("lastDealDate", deal.getCreatedAt());
                        customerLTV.put(customerId, ltvData);
                    }
                    
                    Map<String, Object> ltvData = customerLTV.get(customerId);
                    ltvData.put("totalSpent", ((BigDecimal) ltvData.get("totalSpent")).add(
                        deal.getAmount() != null ? deal.getAmount() : BigDecimal.ZERO));
                    ltvData.put("totalDeals", (Long) ltvData.get("totalDeals") + 1);
                    
                    if (deal.getCreatedAt().isBefore((LocalDateTime) ltvData.get("firstDealDate"))) {
                        ltvData.put("firstDealDate", deal.getCreatedAt());
                    }
                    if (deal.getCreatedAt().isAfter((LocalDateTime) ltvData.get("lastDealDate"))) {
                        ltvData.put("lastDealDate", deal.getCreatedAt());
                    }
                });
        
        return customerLTV.values().stream()
                .sorted((a, b) -> ((BigDecimal) b.get("totalSpent")).compareTo((BigDecimal) a.get("totalSpent")))
                .collect(Collectors.toList());
    }
    
    @Override
    public Map<String, Object> getCustomerRetention() {
        Map<String, Object> retention = new HashMap<>();
        
        LocalDateTime oneYearAgo = LocalDateTime.now().minusYears(1);
        
        long newCustomers = customerRepository.findAll().stream()
                .filter(c -> c.getCreatedAt().isAfter(oneYearAgo))
                .count();
        
        Map<Long, Long> customerDealCount = new HashMap<>();
        dealRepository.findAll().stream()
                .filter(d -> d.getCustomer() != null)
                .forEach(deal -> {
                    Long customerId = deal.getCustomer().getId();
                    customerDealCount.put(customerId, customerDealCount.getOrDefault(customerId, 0L) + 1);
                });
        
        long returningCustomers = customerDealCount.values().stream().filter(count -> count > 1).count();
        
        retention.put("newCustomersLastYear", newCustomers);
        retention.put("returningCustomers", returningCustomers);
        retention.put("retentionRate", newCustomers > 0 ? (returningCustomers * 100.0 / newCustomers) : 0);
        
        return retention;
    }
    
    // ==================== PERFORMANCE REPORTS ====================
    
    @Override
    public List<Map<String, Object>> getTeamPerformance(LocalDate startDate, LocalDate endDate) {
        LocalDate effectiveStartDate = startDate != null ? startDate : LocalDate.now().minusMonths(1);
        LocalDate effectiveEndDate = endDate != null ? endDate : LocalDate.now();
        
        final LocalDate finalStartDate = effectiveStartDate;
        final LocalDate finalEndDate = effectiveEndDate;
        
        List<Map<String, Object>> teamPerformance = new ArrayList<>();
        
        userRepository.findAll().stream()
                .filter(u -> u.getRole().name().contains("SALES") || u.getRole().name().contains("MANAGER"))
                .forEach(user -> {
                    long leadsCreated = leadRepository.findByAssignedToId(user.getId()).stream()
                            .filter(l -> l.getCreatedAt().toLocalDate().isAfter(finalStartDate) &&
                                       l.getCreatedAt().toLocalDate().isBefore(finalEndDate))
                            .count();
                    
                    long dealsWon = dealRepository.findByOwnerId(user.getId()).stream()
                            .filter(d -> d.getStage().name().equals("WON"))
                            .filter(d -> d.getActualCloseDate() != null)
                            .filter(d -> d.getActualCloseDate().isAfter(finalStartDate) &&
                                       d.getActualCloseDate().isBefore(finalEndDate))
                            .count();
                    
                    BigDecimal revenue = dealRepository.findByOwnerId(user.getId()).stream()
                            .filter(d -> d.getStage().name().equals("WON"))
                            .filter(d -> d.getActualCloseDate() != null)
                            .filter(d -> d.getActualCloseDate().isAfter(finalStartDate) &&
                                       d.getActualCloseDate().isBefore(finalEndDate))
                            .map(d -> d.getAmount() != null ? d.getAmount() : BigDecimal.ZERO)
                            .reduce(BigDecimal.ZERO, BigDecimal::add);
                    
                    double conversionRate = leadsCreated > 0 ? (dealsWon * 100.0 / leadsCreated) : 0;
                    
                    Map<String, Object> perf = new HashMap<>();
                    perf.put("userId", user.getId());
                    perf.put("name", user.getFirstName() + " " + user.getLastName());
                    perf.put("role", user.getRole().name());
                    perf.put("leadsCreated", leadsCreated);
                    perf.put("dealsWon", dealsWon);
                    perf.put("revenue", revenue);
                    perf.put("conversionRate", Math.round(conversionRate * 100) / 100.0);
                    
                    teamPerformance.add(perf);
                });
        
        return teamPerformance;
    }
    
    @Override
    public Map<String, Object> getUserPerformance(Long userId) {
        Map<String, Object> performance = new HashMap<>();
        
        userRepository.findById(userId).ifPresent(user -> {
            performance.put("userId", user.getId());
            performance.put("name", user.getFirstName() + " " + user.getLastName());
            performance.put("email", user.getEmail());
            performance.put("role", user.getRole().name());
            
            long totalLeads = leadRepository.findByAssignedToId(userId).size();
            long wonLeads = leadRepository.findByAssignedToIdAndStatus(userId, com.rajwardhani.crm.enums.LeadStatus.WON).size();
            long lostLeads = leadRepository.findByAssignedToIdAndStatus(userId, com.rajwardhani.crm.enums.LeadStatus.LOST).size();
            
            performance.put("totalLeads", totalLeads);
            performance.put("wonLeads", wonLeads);
            performance.put("lostLeads", lostLeads);
            performance.put("leadConversionRate", totalLeads > 0 ? (wonLeads * 100.0 / totalLeads) : 0);
            
            List<com.rajwardhani.crm.entity.Deal> deals = dealRepository.findByOwnerId(userId);
            long totalDeals = deals.size();
            long wonDeals = deals.stream().filter(d -> d.getStage().name().equals("WON")).count();
            BigDecimal totalRevenue = deals.stream()
                    .filter(d -> d.getStage().name().equals("WON"))
                    .map(d -> d.getAmount() != null ? d.getAmount() : BigDecimal.ZERO)
                    .reduce(BigDecimal.ZERO, BigDecimal::add);
            
            performance.put("totalDeals", totalDeals);
            performance.put("wonDeals", wonDeals);
            performance.put("totalRevenue", totalRevenue);
            performance.put("dealWinRate", totalDeals > 0 ? (wonDeals * 100.0 / totalDeals) : 0);
            
            BigDecimal avgDealSize = wonDeals > 0 ? 
                totalRevenue.divide(BigDecimal.valueOf(wonDeals), RoundingMode.HALF_UP) : BigDecimal.ZERO;
            performance.put("averageDealSize", avgDealSize);
            
            long pendingFollowUps = leadRepository.findByAssignedToId(userId).stream()
                    .filter(l -> l.getFollowUpDate() != null)
                    .filter(l -> l.getFollowUpDate().isAfter(LocalDateTime.now()))
                    .count();
            performance.put("pendingFollowUps", pendingFollowUps);
        });
        
        return performance;
    }
    
    @Override
    public Map<String, Object> getKPIReport() {
        Map<String, Object> kpi = new HashMap<>();
        
        long totalCustomers = customerRepository.count();
        long totalLeads = leadRepository.count();
        long totalDeals = dealRepository.count();
        
        BigDecimal totalRevenue = dealRepository.findAll().stream()
                .filter(d -> d.getStage().name().equals("WON"))
                .map(d -> d.getAmount() != null ? d.getAmount() : BigDecimal.ZERO)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        
        LocalDate monthStart = LocalDate.now().withDayOfMonth(1);
        final LocalDate finalMonthStart = monthStart;
        
        BigDecimal monthlyRevenue = dealRepository.findAll().stream()
                .filter(d -> d.getStage().name().equals("WON"))
                .filter(d -> d.getActualCloseDate() != null)
                .filter(d -> d.getActualCloseDate().isAfter(finalMonthStart))
                .map(d -> d.getAmount() != null ? d.getAmount() : BigDecimal.ZERO)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        
        long monthlyLeads = leadRepository.findAll().stream()
                .filter(l -> l.getCreatedAt().toLocalDate().isAfter(finalMonthStart))
                .count();
        
        long wonLeads = leadRepository.findByStatus(com.rajwardhani.crm.enums.LeadStatus.WON).size();
        double leadConversionRate = totalLeads > 0 ? (wonLeads * 100.0 / totalLeads) : 0;
        
        long activeCustomers = customerRepository.findAll().stream().filter(c -> c.getIsActive()).count();
        double customerActivityRate = totalCustomers > 0 ? (activeCustomers * 100.0 / totalCustomers) : 0;
        
        BigDecimal averageRevenuePerCustomer = totalCustomers > 0 ? 
            totalRevenue.divide(BigDecimal.valueOf(totalCustomers), RoundingMode.HALF_UP) : BigDecimal.ZERO;
        
        kpi.put("totalCustomers", totalCustomers);
        kpi.put("totalLeads", totalLeads);
        kpi.put("totalDeals", totalDeals);
        kpi.put("totalRevenue", totalRevenue);
        kpi.put("monthlyRevenue", monthlyRevenue);
        kpi.put("monthlyLeads", monthlyLeads);
        kpi.put("leadConversionRate", Math.round(leadConversionRate * 100) / 100.0);
        kpi.put("customerActivityRate", Math.round(customerActivityRate * 100) / 100.0);
        kpi.put("averageRevenuePerCustomer", averageRevenuePerCustomer);
        
        return kpi;
    }
    
    // ==================== EXPORT REPORTS ====================
    
    @Override
    public String exportSalesToCsv(LocalDate startDate, LocalDate endDate) {
        LocalDate effectiveStartDate = startDate != null ? startDate : LocalDate.now().minusMonths(1);
        LocalDate effectiveEndDate = endDate != null ? endDate : LocalDate.now();
        
        StringBuilder csv = new StringBuilder();
        csv.append("Sales Rep,Leads Created,Deals Won,Revenue,Conversion Rate\n");
        
        List<Map<String, Object>> teamPerformance = getTeamPerformance(effectiveStartDate, effectiveEndDate);
        for (Map<String, Object> rep : teamPerformance) {
            csv.append(rep.get("name")).append(",");
            csv.append(rep.get("leadsCreated")).append(",");
            csv.append(rep.get("dealsWon")).append(",");
            csv.append(rep.get("revenue")).append(",");
            csv.append(rep.get("conversionRate")).append("%\n");
        }
        
        return csv.toString();
    }
    
    @Override
    public String exportLeadsToCsv() {
        StringBuilder csv = new StringBuilder();
        csv.append("ID,Name,Email,Phone,Company,Source,Status,Created Date,Assigned To\n");
        
        leadRepository.findAll().forEach(lead -> {
            csv.append(lead.getId()).append(",");
            csv.append(escapeCsv(lead.getName())).append(",");
            csv.append(lead.getEmail() != null ? lead.getEmail() : "").append(",");
            csv.append(lead.getPhone() != null ? lead.getPhone() : "").append(",");
            csv.append(lead.getCompany() != null ? escapeCsv(lead.getCompany()) : "").append(",");
            csv.append(lead.getSource() != null ? lead.getSource() : "").append(",");
            csv.append(lead.getStatus().name()).append(",");
            csv.append(lead.getCreatedAt()).append(",");
            csv.append(lead.getAssignedTo() != null ? lead.getAssignedTo().getFirstName() : "Unassigned");
            csv.append("\n");
        });
        
        return csv.toString();
    }
    
    @Override
    public String exportDealsToCsv() {
        StringBuilder csv = new StringBuilder();
        csv.append("ID,Name,Customer,Amount,Stage,Expected Close Date,Actual Close Date,Owner\n");
        
        dealRepository.findAll().forEach(deal -> {
            csv.append(deal.getId()).append(",");
            csv.append(escapeCsv(deal.getName())).append(",");
            csv.append(deal.getCustomer() != null ? escapeCsv(deal.getCustomer().getName()) : "").append(",");
            csv.append(deal.getAmount() != null ? deal.getAmount() : 0).append(",");
            csv.append(deal.getStage().name()).append(",");
            csv.append(deal.getExpectedCloseDate() != null ? deal.getExpectedCloseDate() : "").append(",");
            csv.append(deal.getActualCloseDate() != null ? deal.getActualCloseDate() : "").append(",");
            csv.append(deal.getOwner() != null ? deal.getOwner().getFirstName() : "Unassigned");
            csv.append("\n");
        });
        
        return csv.toString();
    }
    
    // Helper method to escape CSV fields
    private String escapeCsv(String field) {
        if (field == null) return "";
        if (field.contains(",") || field.contains("\"") || field.contains("\n")) {
            return "\"" + field.replace("\"", "\"\"") + "\"";
        }
        return field;
    }
}