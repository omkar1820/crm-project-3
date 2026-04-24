package com.rajwardhani.crm.service.impl;

import com.rajwardhani.crm.dto.LeadDTO;
import com.rajwardhani.crm.entity.Lead;
import com.rajwardhani.crm.entity.User;
import com.rajwardhani.crm.enums.LeadStatus;
import com.rajwardhani.crm.mapper.LeadMapper;
import com.rajwardhani.crm.repository.LeadRepository;
import com.rajwardhani.crm.repository.UserRepository;
import com.rajwardhani.crm.service.LeadService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class LeadServiceImpl implements LeadService {

    @Autowired
    private LeadRepository leadRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private LeadMapper leadMapper;

    @Override
    public LeadDTO createLead(LeadDTO leadDTO) {
        User assignedTo = null;
        if (leadDTO.getAssignedToId() != null) {
            assignedTo = userRepository.findById(leadDTO.getAssignedToId())
                .orElseThrow(() -> new RuntimeException("User not found"));
        }

        if (leadDTO.getStatus() == null) {
            leadDTO.setStatus(LeadStatus.NEW);
        }

        Lead lead = leadMapper.toEntity(leadDTO, assignedTo);
        lead = leadRepository.save(lead);
        return leadMapper.toDto(lead);
    }

    @Override
    public LeadDTO updateLead(Long id, LeadDTO leadDTO) {
        Lead existingLead = leadRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Lead not found"));

        User assignedTo = null;
        if (leadDTO.getAssignedToId() != null) {
            assignedTo = userRepository.findById(leadDTO.getAssignedToId())
                .orElseThrow(() -> new RuntimeException("User not found"));
        }

        Lead updatedLead = leadMapper.toEntity(leadDTO, assignedTo);
        updatedLead.setId(id);
        updatedLead.setCreatedAt(existingLead.getCreatedAt());
        updatedLead = leadRepository.save(updatedLead);
        
        return leadMapper.toDto(updatedLead);
    }

    @Override
    public LeadDTO getLeadById(Long id) {
        Lead lead = leadRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Lead not found"));
        return leadMapper.toDto(lead);
    }

    @Override
    public List<LeadDTO> getAllLeads() {
        return leadRepository.findAll().stream()
            .map(leadMapper::toDto)
            .collect(Collectors.toList());
    }

    @Override
    public List<LeadDTO> getLeadsByAssignedTo(Long userId) {
        return leadRepository.findByAssignedToId(userId).stream()
            .map(leadMapper::toDto)
            .collect(Collectors.toList());
    }

    @Override
    public List<LeadDTO> getLeadsByStatus(LeadStatus status) {
        return leadRepository.findByStatus(status).stream()
            .map(leadMapper::toDto)
            .collect(Collectors.toList());
    }

    @Override
    public LeadDTO updateLeadStatus(Long id, LeadStatus status) {
        Lead lead = leadRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Lead not found"));
        lead.setStatus(status);
        lead = leadRepository.save(lead);
        return leadMapper.toDto(lead);
    }

    @Override
    public void deleteLead(Long id) {
        Lead lead = leadRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Lead not found"));
        lead.setIsActive(false);
        leadRepository.save(lead);
    }
}