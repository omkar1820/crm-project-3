package com.rajwardhani.crm.service;

import com.rajwardhani.crm.dto.DealDTO;
import com.rajwardhani.crm.enums.DealStage;

import java.util.List;

public interface DealService {
    DealDTO createDeal(DealDTO dealDTO);
    DealDTO updateDeal(Long id, DealDTO dealDTO);
    DealDTO getDealById(Long id);
    List<DealDTO> getAllDeals();
    List<DealDTO> getDealsByOwner(Long ownerId);
    List<DealDTO> getDealsByStage(DealStage stage);
    DealDTO updateDealStage(Long id, DealStage stage);
    void deleteDeal(Long id);
}