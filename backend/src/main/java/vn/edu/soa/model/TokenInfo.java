package vn.edu.soa.model;

public class TokenInfo {
    private final String username;
    private final String role;
    private final long expiresAtEpochMs;

    public TokenInfo(String username, String role, long expiresAtEpochMs) {
        this.username = username;
        this.role = role;
        this.expiresAtEpochMs = expiresAtEpochMs;
    }

    public String getUsername() {
        return username;
    }

    public String getRole() {
        return role;
    }

    public long getExpiresAtEpochMs() {
        return expiresAtEpochMs;
    }
}
