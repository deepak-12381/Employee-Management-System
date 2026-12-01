package com.deepak.employee_management_backend.admin;

import com.deepak.employee_management_backend.Employee;
import com.deepak.employee_management_backend.EmployeeRepository;
import com.deepak.employee_management_backend.user.Role;
import com.deepak.employee_management_backend.user.User;
import com.deepak.employee_management_backend.user.UserRepository;
import com.deepak.employee_management_backend.user.UserStatus;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

@Component
public class AdminInitializer implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(AdminInitializer.class);

    private final UserRepository userRepository;
    private final EmployeeRepository employeeRepository;
    private final PasswordEncoder passwordEncoder;
    private final String adminEmail;
    private final String adminPassword;

    public AdminInitializer(
            UserRepository userRepository,
            EmployeeRepository employeeRepository,
            PasswordEncoder passwordEncoder,
            @Value("${app.admin.email}") String adminEmail,
            @Value("${app.admin.password}") String adminPassword
    ) {
        this.userRepository = userRepository;
        this.employeeRepository = employeeRepository;
        this.passwordEncoder = passwordEncoder;
        this.adminEmail = adminEmail;
        this.adminPassword = adminPassword;
    }

    @Override
    @Transactional
    public void run(String... args) {
        if (userRepository.existsByRole(Role.ADMIN)) {
            return;
        }

        if (adminPassword == null || adminPassword.isBlank()) {
            throw new IllegalStateException(
                    "No ADMIN account exists and app.admin.password (ADMIN_PASSWORD) is empty. Set ADMIN_PASSWORD or add app.admin.password in application-local.properties."
            );
        }

        if (adminEmail == null || adminEmail.isBlank()) {
            throw new IllegalStateException(
                    "app.admin.email (ADMIN_EMAIL) must not be empty when creating the initial ADMIN account."
            );
        }

        String normalizedEmail = adminEmail.trim().toLowerCase();

        if (userRepository.existsByEmail(normalizedEmail)) {
            log.warn("No ADMIN user exists, but email {} is already in use. Skipping default admin creation.", normalizedEmail);
            return;
        }

        Employee adminEmployee = new Employee();
        adminEmployee.setName("Admin");
        adminEmployee.setEmail(normalizedEmail);
        adminEmployee.setDepartment("HR");
        Employee savedEmployee = employeeRepository.save(adminEmployee);

        User adminUser = new User();
        adminUser.setFullName("Admin");
        adminUser.setEmail(normalizedEmail);
        adminUser.setPassword(passwordEncoder.encode(adminPassword));
        adminUser.setDepartment("HR");
        adminUser.setRole(Role.ADMIN);
        adminUser.setStatus(UserStatus.ACTIVE);
        adminUser.setEmployee(savedEmployee);
        userRepository.save(adminUser);

        log.info("Default ADMIN account created (email: {}, department: HR)", normalizedEmail);
    }
}
