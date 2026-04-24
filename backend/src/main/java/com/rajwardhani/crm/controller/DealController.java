package com.rajwardhani.crm.controller;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.rajwardhani.crm.dto.DealDTO;
import com.rajwardhani.crm.enums.DealStage;
import com.rajwardhani.crm.service.DealService;
import com.rajwardhani.crm.service.EmailService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/deals")
@CrossOrigin(origins = "*")
public class DealController {

    @Autowired
    private DealService dealService;

    @Autowired
    private EmailService emailService;

    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER', 'SALES_REP')")
    public ResponseEntity<DealDTO> createDeal(@Valid @RequestBody DealDTO dealDTO) {
        DealDTO created = dealService.createDeal(dealDTO);
        return new ResponseEntity<>(created, HttpStatus.CREATED);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER', 'SALES_REP')")
    public ResponseEntity<DealDTO> updateDeal(@PathVariable Long id, @Valid @RequestBody DealDTO dealDTO) {
        DealDTO updated = dealService.updateDeal(id, dealDTO);
        return ResponseEntity.ok(updated);
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER', 'SALES_REP', 'USER')")
    public ResponseEntity<DealDTO> getDealById(@PathVariable Long id) {
        DealDTO deal = dealService.getDealById(id);
        return ResponseEntity.ok(deal);
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER')")
    public ResponseEntity<List<DealDTO>> getAllDeals() {
        List<DealDTO> deals = dealService.getAllDeals();
        return ResponseEntity.ok(deals);
    }

    @GetMapping("/owner/{ownerId}")
    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER', 'SALES_REP')")
    public ResponseEntity<List<DealDTO>> getDealsByOwner(@PathVariable Long ownerId) {
        List<DealDTO> deals = dealService.getDealsByOwner(ownerId);
        return ResponseEntity.ok(deals);
    }

    @GetMapping("/stage/{stage}")
    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER', 'SALES_REP')")
    public ResponseEntity<List<DealDTO>> getDealsByStage(@PathVariable DealStage stage) {
        List<DealDTO> deals = dealService.getDealsByStage(stage);
        return ResponseEntity.ok(deals);
    }

    @PatchMapping("/{id}/stage")
    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER', 'SALES_REP')")
    public ResponseEntity<DealDTO> updateDealStage(@PathVariable Long id, @RequestBody DealStage stage) {
        DealDTO updated = dealService.updateDealStage(id, stage);
        
        // Send email notification when deal stage changes to WON or LOST
        if (stage == DealStage.WON || stage == DealStage.LOST) {
            if (updated.getOwnerName() != null && updated.getCustomerName() != null) {
                // You can implement email notification logic here
            }
        }
        
        return ResponseEntity.ok(updated);
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER')")
    public ResponseEntity<Void> deleteDeal(@PathVariable Long id) {
        dealService.deleteDeal(id);
        return ResponseEntity.noContent().build();
    }
}