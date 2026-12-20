package com.ecommerce.backend.dto;

import com.ecommerce.backend.entity.AppUser;

public record UserResponse(Long id, String email, String displayName, String role) {

    public static UserResponse from(AppUser u) {
        return new UserResponse(u.getId(), u.getEmail(), u.getDisplayName(), u.getRole().name());
    }
}
