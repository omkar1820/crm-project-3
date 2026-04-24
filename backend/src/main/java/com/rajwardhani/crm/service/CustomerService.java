package com.rajwardhani.crm.service;

import com.rajwardhani.crm.dto.CustomerDTO;

import java.util.List;

public interface CustomerService {
    CustomerDTO createCustomer(CustomerDTO customerDTO);
    CustomerDTO updateCustomer(Long id, CustomerDTO customerDTO);
    CustomerDTO getCustomerById(Long id);
    List<CustomerDTO> getAllCustomers();
    List<CustomerDTO> getCustomersByAssignedTo(Long userId);
    void deleteCustomer(Long id);
}