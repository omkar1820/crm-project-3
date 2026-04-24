package com.rajwardhani.crm.mapper;

import com.rajwardhani.crm.dto.LeadDTO;
import com.rajwardhani.crm.entity.Lead;
import com.rajwardhani.crm.entity.User;
import org.springframework.stereotype.Component;

@Component
public class LeadMapper {

    public LeadDTO toDto(Lead lead) {
        if (lead == null) return null;

        LeadDTO dto = new LeadDTO();
        dto.setId(lead.getId());
        dto.setName(lead.getName());
        dto.setEmail(lead.getEmail());
        dto.setPhone(lead.getPhone());
        dto.setCompany(lead.getCompany());
        dto.setSource(lead.getSource());
        dto.setStatus(lead.getStatus());
        dto.setNotes(lead.getNotes());
        dto.setFollowUpDate(lead.getFollowUpDate());
        dto.setCreatedAt(lead.getCreatedAt());

        if (lead.getAssignedTo() != null) {
            dto.setAssignedToId(lead.getAssignedTo().getId());
            dto.setAssignedToName(lead.getAssignedTo().getFirstName() + " " + lead.getAssignedTo().getLastName());
        }

        return dto;
    }

    public Lead toEntity(LeadDTO dto, User assignedTo) {
        if (dto == null) return null;

        Lead lead = new Lead();
        lead.setId(dto.getId());
        lead.setName(dto.getName());
        lead.setEmail(dto.getEmail());
        lead.setPhone(dto.getPhone());
        lead.setCompany(dto.getCompany());
        lead.setSource(dto.getSource());
        lead.setStatus(dto.getStatus());
        lead.setNotes(dto.getNotes());
        lead.setFollowUpDate(dto.getFollowUpDate());
        lead.setAssignedTo(assignedTo);

        return lead;
    }
}