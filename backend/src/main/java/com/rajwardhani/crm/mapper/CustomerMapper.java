package com.rajwardhani.crm.mapper;

import com.rajwardhani.crm.dto.CustomerDTO;
import com.rajwardhani.crm.entity.Customer;
import com.rajwardhani.crm.entity.User;
import org.springframework.stereotype.Component;

@Component
public class CustomerMapper {

    public CustomerDTO toDto(Customer customer) {
        if (customer == null) return null;

        CustomerDTO dto = new CustomerDTO();
        dto.setId(customer.getId());
        dto.setName(customer.getName());
        dto.setEmail(customer.getEmail());
        dto.setPhone(customer.getPhone());
        dto.setCompany(customer.getCompany());
        dto.setAddress(customer.getAddress());
        dto.setCity(customer.getCity());
        dto.setState(customer.getState());
        dto.setPincode(customer.getPincode());
        dto.setGstNumber(customer.getGstNumber());

        if (customer.getAssignedTo() != null) {
            dto.setAssignedToId(customer.getAssignedTo().getId());
            dto.setAssignedToName(customer.getAssignedTo().getFirstName() + " " + customer.getAssignedTo().getLastName());
        }

        return dto;
    }

    public Customer toEntity(CustomerDTO dto, User assignedTo) {
        if (dto == null) return null;

        Customer customer = new Customer();
        customer.setId(dto.getId());
        customer.setName(dto.getName());
        customer.setEmail(dto.getEmail());
        customer.setPhone(dto.getPhone());
        customer.setCompany(dto.getCompany());
        customer.setAddress(dto.getAddress());
        customer.setCity(dto.getCity());
        customer.setState(dto.getState());
        customer.setPincode(dto.getPincode());
        customer.setGstNumber(dto.getGstNumber());
        customer.setAssignedTo(assignedTo);

        return customer;
    }
}