package io.justina.server.config.security;

import io.justina.server.repositories.UserRepository;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Component;

/** Ownership checks for {@code @PreAuthorize("... or @userAccess.isSelf(#id, authentication)")}. */
@Component
public class UserAccess {

    private final UserRepository userRepository;

    public UserAccess(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    /** Whether {@code userId} is the account of the authenticated user, whose name is their email. */
    public boolean isSelf(Long userId, Authentication authentication) {
        return userRepository.findByEmail(authentication.getName())
                .map(user -> user.getId().equals(userId))
                .orElse(false);
    }
}
