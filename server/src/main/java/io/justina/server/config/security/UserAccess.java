package io.justina.server.config.security;

import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Component;

/** Ownership checks for {@code @PreAuthorize("... or @userAccess.isSelf(#id, authentication)")}. */
@Component
public class UserAccess {

    /** Whether {@code userId} is the account of the authenticated user, whose name is their id. */
    public boolean isSelf(Long userId, Authentication authentication) {
        return authentication.getName().equals(String.valueOf(userId));
    }
}
