package com.rajwardhani.crm.service.impl;

import com.rajwardhani.crm.dto.CustomerDTO;
import com.rajwardhani.crm.entity.Customer;
import com.rajwardhani.crm.entity.User;
import com.rajwardhani.crm.mapper.CustomerMapper;
import com.rajwardhani.crm.repository.CustomerRepository;
import com.rajwardhani.crm.repository.UserRepository;
import com.rajwardhani.crm.service.CustomerService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class CustomerServiceImpl implements CustomerService {

    @Autowired
    private CustomerRepository customerRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private CustomerMapper customerMapper;

    @Override
    public CustomerDTO createCustomer(CustomerDTO customerDTO) {
        User assignedTo = null;
        if (customerDTO.getAssignedToId() != null) {
            assignedTo = userRepository.findById(customerDTO.getAssignedToId())
                .orElseThrow(() -> new RuntimeException("User not found"));
        }

        Customer customer = customerMapper.toEntity(customerDTO, assignedTo);
        customer = customerRepository.save(customer);
        return customerMapper.toDto(customer);
    }

    @Override
    public CustomerDTO updateCustomer(Long id, CustomerDTO customerDTO) {
        Customer existingCustomer = customerRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Customer not found"));

        User assignedTo = null;
        if (customerDTO.getAssignedToId() != null) {
            assignedTo = userRepository.findById(customerDTO.getAssignedToId())
                .orElseThrow(() -> new RuntimeException("User not found"));
        }

        Customer updatedCustomer = customerMapper.toEntity(customerDTO, assignedTo);
        updatedCustomer.setId(id);
        updatedCustomer.setCreatedAt(existingCustomer.getCreatedAt());
        updatedCustomer = customerRepository.save(updatedCustomer);
        
        return customerMapper.toDto(updatedCustomer);
    }

    @Override
    public CustomerDTO getCustomerById(Long id) {
        Customer customer = customerRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Customer not found"));
        return customerMapper.toDto(customer);
    }

    @Override
    public List<CustomerDTO> getAllCustomers() {
        return customerRepository.findAll().stream()
            .map(customerMapper::toDto)
            .collect(Collectors.toList());
    }

    @Override
    public List<CustomerDTO> getCustomersByAssignedTo(Long userId) {
        return customerRepository.findByAssignedToId(userId).stream()
            .map(customerMapper::toDto)
            .collect(Collectors.toList());
    }

    @Override
    public void deleteCustomer(Long id) {
        Customer customer = customerRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Customer not found"));
        customer.setIsActive(false);
        customerRepository.save(customer);
    }
}