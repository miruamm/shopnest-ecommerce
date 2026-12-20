package com.ecommerce.backend.service;

import com.ecommerce.backend.entity.AppUser;
import com.ecommerce.backend.entity.Role;
import com.ecommerce.backend.repository.AppUserRepository;
import java.util.Arrays;
import java.util.Locale;
import java.util.Set;
import java.util.stream.Collectors;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.stereotype.Service;

/**
 * Links a Firebase account to a row in our app_users table.
 * The first time someone logs in we create the row; after that we just find it.
 */
@Service
public class UserService {

    private final AppUserRepository users;
    private final Set<String> adminEmails;

    public UserService(AppUserRepository users, @Value("${app.admin-emails:}") String adminEmails) {
        this.users = users;
        this.adminEmails = Arrays.stream(adminEmails.split(","))
                .map(s -> s.trim().toLowerCase(Locale.ROOT))
                .filter(s -> !s.isEmpty())
                .collect(Collectors.toSet());
    }

    /** Who is calling? Finds (or creates) the user for this verified Firebase token. */
    public AppUser currentUser(Jwt jwt) {
        String uid = jwt.getSubject();
        String email = jwt.getClaimAsString("email");
        String name = jwt.getClaimAsString("name");
        boolean emailVerified = Boolean.TRUE.equals(jwt.getClaimAsBoolean("email_verified"));

        AppUser user = users.findByFirebaseUid(uid).orElseGet(AppUser::new);
        boolean changed = user.getId() == null;
        if (changed) {
            user.setFirebaseUid(uid);
        }
        if (email != null && !email.equals(user.getEmail())) {
            user.setEmail(email);
            changed = true;
        }
        if (name != null && !name.equals(user.getDisplayName())) {
            user.setDisplayName(name);
            changed = true;
        }
        // Admins are listed in application.properties. The e-mail must be verified,
        // otherwise anyone could register with the admin's address.
        if (emailVerified && email != null && adminEmails.contains(email.toLowerCase(Locale.ROOT))
                && user.getRole() != Role.ADMIN) {
            user.setRole(Role.ADMIN);
            changed = true;
        }
        if (!changed) {
            return user;
        }
        try {
            return users.save(user);
        } catch (DataIntegrityViolationException sameUserCreatedByParallelRequest) {
            return users.findByFirebaseUid(uid).orElseThrow();
        }
    }
}
