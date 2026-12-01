package com.deepak.employee_management_backend;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class EmployeeService {

    @Autowired
    private EmployeeRepository employeeRepository;

    // GET

    public List<Employee> getAllEmployees() {

        return employeeRepository.findAll();

    }

    // ADD

    public Employee addEmployee(Employee employee) {

        return employeeRepository.save(employee);

    }

    // UPDATE

    public Employee updateEmployee(Employee employee) {

        return employeeRepository.save(employee);

    }

    // DELETE

    public void deleteEmployee(Long id) {

        employeeRepository.deleteById(id);

    }

}