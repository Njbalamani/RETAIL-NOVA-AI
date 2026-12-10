package com.retailnova.store;
import com.retailnova.common.BaseEntity;
import jakarta.persistence.*;
import lombok.*;
@Entity @Table(name="stores")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class Store extends BaseEntity {
    @Column(nullable=false) private String name;
    @Column(nullable=false) private String code;
    private String city;
    private String region;
    private String address;
    private String managerName;
    @Column(nullable=false) private String status; // ACTIVE, INACTIVE
}
