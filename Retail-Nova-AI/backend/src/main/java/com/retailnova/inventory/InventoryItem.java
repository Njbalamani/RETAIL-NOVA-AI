package com.retailnova.inventory;
import com.retailnova.common.BaseEntity;
import com.retailnova.product.Product;
import com.retailnova.store.Store;
import jakarta.persistence.*;
import lombok.*;

@Entity @Table(name="inventory_items", uniqueConstraints=@UniqueConstraint(columnNames={"store_id","product_id"}))
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class InventoryItem extends BaseEntity {
    @ManyToOne(optional=false) @JoinColumn(name="store_id") private Store store;
    @ManyToOne(optional=false) @JoinColumn(name="product_id") private Product product;
    @Column(nullable=false) private int quantity;
    @Column(nullable=false) private int reorderLevel;
    @Column(nullable=false) private int reorderQty;
}
