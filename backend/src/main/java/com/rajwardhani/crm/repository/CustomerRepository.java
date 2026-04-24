package com.rajwardhani.crm.repository;

import com.rajwardhani.crm.entity.Customer;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface CustomerRepository extends JpaRepository<Customer, Long> {
    List<Customer> findByAssignedToId(Long assignedToId);
    List<Customer> findByCompanyContaining(String company);
}