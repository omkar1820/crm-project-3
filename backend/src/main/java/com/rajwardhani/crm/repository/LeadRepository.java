package com.rajwardhani.crm.repository;

import com.rajwardhani.crm.entity.Lead;
import com.rajwardhani.crm.enums.LeadStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface LeadRepository extends JpaRepository<Lead, Long> {
    List<Lead> findByAssignedToId(Long assignedToId);
    List<Lead> findByStatus(LeadStatus status);
    List<Lead> findByAssignedToIdAndStatus(Long assignedToId, LeadStatus status);
}