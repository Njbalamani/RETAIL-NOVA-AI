package com.retailnova.order;
import com.retailnova.common.BaseEntity;
import com.retailnova.product.Product;
import jakarta.persistence.*;
import lombok.*;
import java.math.BigDecimal;
@Entity @Table(name="order_items")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class OrderItem extends BaseEntity {
    @ManyToOne(optional=false) @JoinColumn(name="order_id") private SalesOrder order;
    @ManyToOne(optional=false) @JoinColumn(name="product_id") private Product product;
    @Column(nullable=false) private int quantity;
    @Column(nullable=false) private BigDecimal unitPrice;
    @Column(nullable=false) private BigDecimal lineTotal;
}
