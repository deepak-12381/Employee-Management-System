package com.deepak.employee_management_backend;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/employees")
public class EmployeeController {

    @Autowired
    private EmployeeService employeeService;

    // GET ALL

    @GetMapping
    public List<Employee> getAllEmployees() {

        return employeeService.getAllEmployees();

    }

    // ADD

    @PostMapping
    public Employee addEmployee(@RequestBody Employee employee) {

        employee.setId(null);

        return employeeService.addEmployee(employee);

    }

    // UPDATE

    @PutMapping("/{id}")
    public Employee updateEmployee(
            @PathVariable Long id,
            @RequestBody Employee employee
    ) {

        employee.setId(id);

        return employeeService.updateEmployee(employee);

    }

    // DELETE

    @DeleteMapping("/{id}")
    public void deleteEmployee(@PathVariable Long id) {

        employeeService.deleteEmployee(id);

    }

}