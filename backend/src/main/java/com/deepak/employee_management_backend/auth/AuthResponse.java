package com.deepak.employee_management_backend.auth;

import com.deepak.employee_management_backend.user.Role;
import com.deepak.employee_management_backend.user.UserStatus;

public class AuthResponse {

    private String token;
    private Long id;
    private String fullName;
    private String email;
    private Role role;
    private UserStatus status;

    public AuthResponse() {
    }

    public AuthResponse(String token, Long id, String fullName, String email, Role role, UserStatus status) {
        this.token = token;
        this.id = id;
        this.fullName = fullName;
        this.email = email;
        this.role = role;
        this.status = status;
    }

    public String getToken() {
        return token;
    }

    public void setToken(String token) {
        this.token = token;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getFullName() {
        return fullName;
    }

    public void setFullName(String fullName) {
        this.fullName = fullName;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public Role getRole() {
        return role;
    }

    public void setRole(Role role) {
        this.role = role;
    }

    public UserStatus getStatus() {
        return status;
    }

    public void setStatus(UserStatus status) {
        this.status = status;
    }
}
