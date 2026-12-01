package com.deepak.employee_management_backend.auth;

import com.deepak.employee_management_backend.common.ConflictException;
import com.deepak.employee_management_backend.common.ForbiddenException;
import com.deepak.employee_management_backend.common.ResourceNotFoundException;
import com.deepak.employee_management_backend.common.UnauthorizedException;
import com.deepak.employee_management_backend.security.JwtService;
import com.deepak.employee_management_backend.user.Role;
import com.deepak.employee_management_backend.user.User;
import com.deepak.employee_management_backend.user.UserRepository;
import com.deepak.employee_management_backend.user.UserStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public AuthService(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder,
            JwtService jwtService
    ) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
    }

    public UserResponse register(RegisterRequest request) {
        String normalizedEmail = request.getEmail().trim().toLowerCase();

        if (userRepository.existsByEmail(normalizedEmail)) {
            throw new ConflictException("Email is already registered");
        }

        User user = new User();
        user.setFullName(request.getFullName().trim());
        user.setEmail(normalizedEmail);
        user.setPassword(passwordEncoder.encode(request.getPassword()));
        user.setDepartment(request.getDepartment().trim());
        user.setRole(Role.EMPLOYEE);
        user.setStatus(UserStatus.PENDING);

        User savedUser = userRepository.save(user);
        return UserResponse.from(savedUser);
    }

    public AuthResponse login(LoginRequest request) {
        String normalizedEmail = request.getEmail().trim().toLowerCase();

        User user = userRepository.findByEmail(normalizedEmail)
                .orElseThrow(() -> new UnauthorizedException("Invalid email or password"));

        if (!passwordEncoder.matches(request.getPassword(), user.getPassword())) {
            throw new UnauthorizedException("Invalid email or password");
        }

        if (user.getStatus() == UserStatus.PENDING) {
            throw new ForbiddenException("Your account is waiting for admin approval");
        }

        if (user.getStatus() == UserStatus.REJECTED) {
            throw new ForbiddenException("Your account request was rejected");
        }

        String token = jwtService.generateToken(user);

        return new AuthResponse(
                token,
                user.getId(),
                user.getFullName(),
                user.getEmail(),
                user.getRole(),
                user.getStatus()
        );
    }

    public UserResponse getCurrentUser(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        return UserResponse.from(user);
    }
}
