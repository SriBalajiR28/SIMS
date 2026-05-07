package com.stockapp.stockapp.entity;

import jakarta.persistence.*;
import lombok.*;
import com.fasterxml.jackson.annotation.JsonIgnore;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;
import java.time.LocalDateTime;
import java.util.Map;
import java.util.Set;
import java.util.HashSet;

@Entity
@Table(name = "users")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class User {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(length = 100)
    private String name;

    @Column(nullable = false, unique = true, length = 150)
    private String email;

    @Column(unique = true, length = 50)
    private String username;

    @JsonIgnore
    @Column(name = "password_hash")
    private String passwordHash;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    @Builder.Default
    private Role role = Role.USER;

    // ── CHANGED: String column storing comma-separated modules ────────
    // e.g. "PURCHASE_SALES" or "PURCHASE_SALES,WAREHOUSE" or "WAREHOUSE,INCOMING"
    @Column(name = "user_modules", length = 100)
    @Builder.Default
    private String userModules = "PURCHASE_SALES";

    @Column(name = "is_registered", nullable = false)
    @Builder.Default
    private boolean registered = false;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(columnDefinition = "JSON")
    private Map<String, Boolean> restrictions;

    @Column(name = "created_at", updatable = false)
    @Builder.Default
    private LocalDateTime createdAt = LocalDateTime.now();

    @Column(name = "created_by")
    private Long createdBy;

    // ── Helper to get modules as Set ──────────────────────────────────
    public Set<String> getModuleSet() {
        if (userModules == null || userModules.isBlank())
            return new HashSet<>();
        Set<String> set = new HashSet<>();
        for (String m : userModules.split(",")) {
            set.add(m.trim());
        }
        return set;
    }

    // ── Helper to set modules from Set ────────────────────────────────
    public void setModuleSet(Set<String> modules) {
        this.userModules = modules == null ? "PURCHASE_SALES"
                : String.join(",", modules);
    }

    public enum Role { ADMIN, USER }
}