package com.retailnova.product;
import com.retailnova.common.BaseEntity;
import jakarta.persistence.*;
import lombok.*;
import java.math.BigDecimal;

@Entity @Table(name="products")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class Product extends BaseEntity {
    @Column(nullable=false) private String name;
    @Column(nullable=false, unique=true) private String sku;
    private String category;
    private String brand;
    private String description;
    @Column(nullable=false) private BigDecimal price;
    @Column(nullable=false) private BigDecimal cost;
    @Column(nullable=false) private String status; // ACTIVE, DISCONTINUED
}
