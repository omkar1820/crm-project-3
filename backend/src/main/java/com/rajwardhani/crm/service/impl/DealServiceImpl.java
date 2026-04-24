package com.rajwardhani.crm.service.impl;

import com.rajwardhani.crm.dto.DealDTO;
import com.rajwardhani.crm.entity.Customer;
import com.rajwardhani.crm.entity.Deal;
import com.rajwardhani.crm.entity.Lead;
import com.rajwardhani.crm.entity.User;
import com.rajwardhani.crm.enums.DealStage;
import com.rajwardhani.crm.mapper.DealMapper;
import com.rajwardhani.crm.repository.CustomerRepository;
import com.rajwardhani.crm.repository.DealRepository;
import com.rajwardhani.crm.repository.LeadRepository;
import com.rajwardhani.crm.repository.UserRepository;
import com.rajwardhani.crm.service.DealService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class DealServiceImpl implements DealService {

    @Autowired
    private DealRepository dealRepository;

    @Autowired
    private CustomerRepository customerRepository;

    @Autowired
    private LeadRepository leadRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private DealMapper dealMapper;

    @Override
    public DealDTO createDeal(DealDTO dealDTO) {
        Customer customer = null;
        if (dealDTO.getCustomerId() != null) {
            customer = customerRepository.findById(dealDTO.getCustomerId())
                .orElseThrow(() -> new RuntimeException("Customer not found"));
        }

        Lead lead = null;
        if (dealDTO.getLeadId() != null) {
            lead = leadRepository.findById(dealDTO.getLeadId())
                .orElseThrow(() -> new RuntimeException("Lead not found"));
        }

        User owner = null;
        if (dealDTO.getOwnerId() != null) {
            owner = userRepository.findById(dealDTO.getOwnerId())
                .orElseThrow(() -> new RuntimeException("Owner not found"));
        }

        if (dealDTO.getStage() == null) {
            dealDTO.setStage(DealStage.PROSPECTING);
        }

        Deal deal = dealMapper.toEntity(dealDTO, customer, lead, owner);
        deal = dealRepository.save(deal);
        return dealMapper.toDto(deal);
    }

    @Override
    public DealDTO updateDeal(Long id, DealDTO dealDTO) {
        Deal existingDeal = dealRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Deal not found"));

        Customer customer = null;
        if (dealDTO.getCustomerId() != null) {
            customer = customerRepository.findById(dealDTO.getCustomerId())
                .orElseThrow(() -> new RuntimeException("Customer not found"));
        }

        Lead lead = null;
        if (dealDTO.getLeadId() != null) {
            lead = leadRepository.findById(dealDTO.getLeadId())
                .orElseThrow(() -> new RuntimeException("Lead not found"));
        }

        User owner = null;
        if (dealDTO.getOwnerId() != null) {
            owner = userRepository.findById(dealDTO.getOwnerId())
                .orElseThrow(() -> new RuntimeException("Owner not found"));
        }

        Deal updatedDeal = dealMapper.toEntity(dealDTO, customer, lead, owner);
        updatedDeal.setId(id);
        updatedDeal.setCreatedAt(existingDeal.getCreatedAt());
        updatedDeal = dealRepository.save(updatedDeal);
        
        return dealMapper.toDto(updatedDeal);
    }

    @Override
    public DealDTO getDealById(Long id) {
        Deal deal = dealRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Deal not found"));
        return dealMapper.toDto(deal);
    }

    @Override
    public List<DealDTO> getAllDeals() {
        return dealRepository.findAll().stream()
            .map(dealMapper::toDto)
            .collect(Collectors.toList());
    }

    @Override
    public List<DealDTO> getDealsByOwner(Long ownerId) {
        return dealRepository.findByOwnerId(ownerId).stream()
            .map(dealMapper::toDto)
            .collect(Collectors.toList());
    }

    @Override
    public List<DealDTO> getDealsByStage(DealStage stage) {
        return dealRepository.findByStage(stage).stream()
            .map(dealMapper::toDto)
            .collect(Collectors.toList());
    }

    @Override
    public DealDTO updateDealStage(Long id, DealStage stage) {
        Deal deal = dealRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Deal not found"));
        deal.setStage(stage);
        deal = dealRepository.save(deal);
        return dealMapper.toDto(deal);
    }

    @Override
    public void deleteDeal(Long id) {
        Deal deal = dealRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Deal not found"));
        deal.setIsActive(false);
        dealRepository.save(deal);
    }
}