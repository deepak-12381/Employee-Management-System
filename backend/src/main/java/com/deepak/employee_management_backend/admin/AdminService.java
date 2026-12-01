package com.deepak.employee_management_backend.admin;

import com.deepak.employee_management_backend.Employee;
import com.deepak.employee_management_backend.EmployeeRepository;
import com.deepak.employee_management_backend.auth.UserResponse;
import com.deepak.employee_management_backend.common.BadRequestException;
import com.deepak.employee_management_backend.common.ResourceNotFoundException;
import com.deepak.employee_management_backend.user.Role;
import com.deepak.employee_management_backend.user.User;
import com.deepak.employee_management_backend.user.UserRepository;
import com.deepak.employee_management_backend.user.UserStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class AdminService {

    private final UserRepository userRepository;
    private final EmployeeRepository employeeRepository;

    public AdminService(UserRepository userRepository, EmployeeRepository employeeRepository) {
        this.userRepository = userRepository;
        this.employeeRepository = employeeRepository;
    }

    public List<UserResponse> getUsers(UserStatus status) {
        List<User> users = (status != null)
                ? userRepository.findByStatus(status)
                : userRepository.findAll();

        return users.stream()
                .map(UserResponse::from)
                .toList();
    }

    @Transactional
    public UserResponse approveUser(Long id) {
        User user = findUserById(id);
        user.setStatus(UserStatus.ACTIVE);

        if (user.getEmployee() == null) {
            Employee employee = new Employee();
            employee.setName(user.getFullName());
            employee.setEmail(user.getEmail());
            employee.setDepartment(user.getDepartment());
            Employee savedEmployee = employeeRepository.save(employee);
            user.setEmployee(savedEmployee);
        }

        User savedUser = userRepository.save(user);
        return UserResponse.from(savedUser);
    }

    @Transactional
    public UserResponse rejectUser(Long id, String currentAdminEmail) {
        User user = findUserById(id);

        if (user.getEmail().equalsIgnoreCase(currentAdminEmail)) {
            throw new BadRequestException("You cannot reject your own account");
        }

        user.setStatus(UserStatus.REJECTED);
        User savedUser = userRepository.save(user);
        return UserResponse.from(savedUser);
    }

    @Transactional
    public UserResponse updateUserRole(Long id, Role newRole, String currentAdminEmail) {
        User user = findUserById(id);

        if (user.getEmail().equalsIgnoreCase(currentAdminEmail) && newRole != Role.ADMIN) {
            throw new BadRequestException("You cannot demote your own account");
        }

        user.setRole(newRole);
        User savedUser = userRepository.save(user);
        return UserResponse.from(savedUser);
    }

    private User findUserById(Long id) {
        return userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + id));
    }
}
