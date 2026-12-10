package com.retailnova.supplier;
import com.retailnova.common.BaseEntity;
import jakarta.persistence.*;
import lombok.*;

@Entity @Table(name="suppliers")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class Supplier extends BaseEntity {
    @Column(nullable=false) private String name;
    private String contactName;
    private String email;
    private String phone;
    private String category;
    @Column(nullable=false) private String status; // ACTIVE/INACTIVE
    private Integer rating;
    @Column(length=1000) private String notes;
}
