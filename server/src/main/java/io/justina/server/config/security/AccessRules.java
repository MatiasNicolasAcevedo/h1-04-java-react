package io.justina.server.config.security;

/** Rules for {@code @PreAuthorize}, from docs/specs/authorization.md. Controllers default to {@link #ADMIN}. */
public final class AccessRules {

    public static final String ADMIN = "hasRole('ADMIN')";
    public static final String DOCTOR = "hasRole('DOCTOR')";
    public static final String STAFF = "hasAnyRole('ADMIN', 'DOCTOR')";
    public static final String ANY_ROLE = "hasAnyRole('ADMIN', 'DOCTOR', 'PATIENT')";

    private AccessRules() {
    }
}
