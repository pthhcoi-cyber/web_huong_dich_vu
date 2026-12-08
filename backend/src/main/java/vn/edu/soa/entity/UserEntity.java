package vn.edu.soa.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "users")
public class UserEntity {
    @Id
    @Column(length = 64)
    private String username;

    @Column(nullable = false, length = 128)
    private String password;

    @Column(nullable = false, length = 128)
    private String fullName;

    @Column(nullable = false, length = 32)
    private String role;

    @Column(length = 128)
    private String organization;

    @Column(length = 64)
    private String createdAt;

    public UserEntity() {
    }

    public UserEntity(String username, String password, String fullName, String role, String organization, String createdAt) {
        this.username = username;
        this.password = password;
        this.fullName = fullName;
        this.role = role;
        this.organization = organization;
        this.createdAt = createdAt;
    }

    public String getUsername() { return username; }
    public void setUsername(String username) { this.username = username; }
    public String getPassword() { return password; }
    public void setPassword(String password) { this.password = password; }
    public String getFullName() { return fullName; }
    public void setFullName(String fullName) { this.fullName = fullName; }
    public String getRole() { return role; }
    public void setRole(String role) { this.role = role; }
    public String getOrganization() { return organization; }
    public void setOrganization(String organization) { this.organization = organization; }
    public String getCreatedAt() { return createdAt; }
    public void setCreatedAt(String createdAt) { this.createdAt = createdAt; }
}
