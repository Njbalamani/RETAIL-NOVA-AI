package com.retailnova.user;

import com.retailnova.common.BaseEntity;
import jakarta.persistence.*;
import lombok.*;

@Entity @Table(name = "users")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class User extends BaseEntity {
    @Column(nullable=false, unique=true)
    private String email;
    @Column(nullable=false)
    private String fullName;
    @Column(nullable=false)
    private String passwordHash;
    @Enumerated(EnumType.STRING) @Column(nullable=false)
    private Role role;
    @Column(nullable=false)
    private boolean active = true;
}
