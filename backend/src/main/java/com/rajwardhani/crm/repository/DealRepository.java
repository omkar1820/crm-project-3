package com.rajwardhani.crm.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import com.rajwardhani.crm.entity.Deal;
import com.rajwardhani.crm.enums.DealStage;

@Repository
public interface DealRepository extends JpaRepository<Deal, Long> {
    List<Deal> findByOwnerId(Long ownerId);
    List<Deal> findByStage(DealStage stage);
    List<Deal> findByCustomerId(Long customerId);
    
    @Query("SELECT d.stage, SUM(d.amount) FROM Deal d WHERE d.stage = 'WON' GROUP BY d.stage")
    List<Object[]> findRevenueByStage();
}