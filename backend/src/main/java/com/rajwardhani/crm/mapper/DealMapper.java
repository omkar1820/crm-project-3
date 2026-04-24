package com.rajwardhani.crm.mapper;

import com.rajwardhani.crm.dto.DealDTO;
import com.rajwardhani.crm.entity.Customer;
import com.rajwardhani.crm.entity.Deal;
import com.rajwardhani.crm.entity.Lead;
import com.rajwardhani.crm.entity.User;
import org.springframework.stereotype.Component;

@Component
public class DealMapper {

    public DealDTO toDto(Deal deal) {
        if (deal == null) return null;

        DealDTO dto = new DealDTO();
        dto.setId(deal.getId());
        dto.setName(deal.getName());
        dto.setAmount(deal.getAmount());
        dto.setStage(deal.getStage());
        dto.setExpectedCloseDate(deal.getExpectedCloseDate());
        dto.setActualCloseDate(deal.getActualCloseDate());
        dto.setDescription(deal.getDescription());

        if (deal.getCustomer() != null) {
            dto.setCustomerId(deal.getCustomer().getId());
            dto.setCustomerName(deal.getCustomer().getName());
        }

        if (deal.getLead() != null) {
            dto.setLeadId(deal.getLead().getId());
            dto.setLeadName(deal.getLead().getName());
        }

        if (deal.getOwner() != null) {
            dto.setOwnerId(deal.getOwner().getId());
            dto.setOwnerName(deal.getOwner().getFirstName() + " " + deal.getOwner().getLastName());
        }

        return dto;
    }

    public Deal toEntity(DealDTO dto, Customer customer, Lead lead, User owner) {
        if (dto == null) return null;

        Deal deal = new Deal();
        deal.setId(dto.getId());
        deal.setName(dto.getName());
        deal.setAmount(dto.getAmount());
        deal.setStage(dto.getStage());
        deal.setExpectedCloseDate(dto.getExpectedCloseDate());
        deal.setActualCloseDate(dto.getActualCloseDate());
        deal.setDescription(dto.getDescription());
        deal.setCustomer(customer);
        deal.setLead(lead);
        deal.setOwner(owner);

        return deal;
    }
}