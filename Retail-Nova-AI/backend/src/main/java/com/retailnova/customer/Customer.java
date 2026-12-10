package com.retailnova.customer;
import com.retailnova.common.BaseEntity;
import jakarta.persistence.*;
import lombok.*;
@Entity @Table(name="customers")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class Customer extends BaseEntity {
    @Column(nullable=false) private String name;
    @Column(unique=true) private String email;
    private String phone;
    private String segment; // NEW, LOYAL, VIP, AT_RISK
}
