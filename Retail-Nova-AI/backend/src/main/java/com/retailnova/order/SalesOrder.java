package com.retailnova.order;
import com.retailnova.common.BaseEntity;
import com.retailnova.customer.Customer;
import com.retailnova.store.Store;
import jakarta.persistence.*;
import lombok.*;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.*;

@Entity @Table(name="sales_orders")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class SalesOrder extends BaseEntity {
    @ManyToOne(optional=false) @JoinColumn(name="store_id") private Store store;
    @ManyToOne @JoinColumn(name="customer_id") private Customer customer;
    @Column(nullable=false) private String channel; // IN_STORE, ONLINE, CLICK_COLLECT
    @Column(nullable=false) private String status; // PENDING, PAID, FULFILLED, CANCELLED, RETURNED
    @Column(nullable=false) private LocalDate orderDate;
    @Column(nullable=false) private BigDecimal totalAmount;
    @OneToMany(mappedBy="order", cascade=CascadeType.ALL, orphanRemoval=true)
    @Builder.Default private List<OrderItem> items = new ArrayList<>();
}
