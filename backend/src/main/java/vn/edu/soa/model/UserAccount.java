package vn.edu.soa.model;

public class UserAccount {
    private String username;
    private String password;
    private String fullName;
    private String role; // PROVIDER | REGISTRY | CONSUMER | GOVERNANCE
    private String organization;
    private String createdAt;

    public UserAccount() {
    }

    public UserAccount(String username, String password, String fullName, String role, String organization, String createdAt) {
        this.username = username;
        this.password = password;
        this.fullName = fullName;
        this.role = role;
        this.organization = organization;
        this.createdAt = createdAt;
    }

    public UserAccount withoutPassword() {
        return new UserAccount(username, null, fullName, role, organization, createdAt);
    }

    public String getUsername() {
        return username;
    }

    public void setUsername(String username) {
        this.username = username;
    }

    public String getPassword() {
        return password;
    }

    public void setPassword(String password) {
        this.password = password;
    }

    public String getFullName() {
        return fullName;
    }

    public void setFullName(String fullName) {
        this.fullName = fullName;
    }

    public String getRole() {
        return role;
    }

    public void setRole(String role) {
        this.role = role;
    }

    public String getOrganization() {
        return organization;
    }

    public void setOrganization(String organization) {
        this.organization = organization;
    }

    public String getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(String createdAt) {
        this.createdAt = createdAt;
    }
}
