package com.rajwardhani.crm.service;

import com.rajwardhani.crm.dto.LeadDTO;
import com.rajwardhani.crm.enums.LeadStatus;

import java.util.List;

public interface LeadService {
    LeadDTO createLead(LeadDTO leadDTO);
    LeadDTO updateLead(Long id, LeadDTO leadDTO);
    LeadDTO getLeadById(Long id);
    List<LeadDTO> getAllLeads();
    List<LeadDTO> getLeadsByAssignedTo(Long userId);
    List<LeadDTO> getLeadsByStatus(LeadStatus status);
    LeadDTO updateLeadStatus(Long id, LeadStatus status);
    void deleteLead(Long id);
}