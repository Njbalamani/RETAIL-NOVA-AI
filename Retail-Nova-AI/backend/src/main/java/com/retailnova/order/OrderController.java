package com.retailnova.order;
import com.retailnova.customer.CustomerRepository;
import com.retailnova.inventory.InventoryRepository;
import com.retailnova.product.ProductRepository;
import com.retailnova.store.StoreRepository;
import org.springframework.transaction.annotation.Transactional;
import jakarta.validation.constraints.*;
import org.springframework.web.bind.annotation.*;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.*;

@RestController @RequestMapping("/api/v1/orders")
public class OrderController {
    private final SalesOrderRepository orderRepo;
    private final StoreRepository storeRepo;
    private final CustomerRepository customerRepo;
    private final ProductRepository productRepo;
    private final InventoryRepository inventoryRepo;
    public OrderController(SalesOrderRepository orderRepo, StoreRepository storeRepo, CustomerRepository customerRepo, ProductRepository productRepo, InventoryRepository inventoryRepo){
        this.orderRepo=orderRepo; this.storeRepo=storeRepo; this.customerRepo=customerRepo; this.productRepo=productRepo; this.inventoryRepo=inventoryRepo;
    }
    public record ItemReq(@NotNull Long productId, @Min(1) int quantity) {}
    public record OrderReq(@NotNull Long storeId, Long customerId, @NotBlank String channel, String status, @NotNull List<ItemReq> items) {}

    @GetMapping @Transactional(readOnly = true)
    public List<Map<String,Object>> list(){
        return orderRepo.findAll().stream().sorted(Comparator.comparing(SalesOrder::getId).reversed()).map(this::toMap).toList();
    }
    @GetMapping("/{id}") @Transactional(readOnly = true)
    public Map<String,Object> get(@PathVariable Long id){
        return toMap(orderRepo.findById(id).orElseThrow(() -> new IllegalArgumentException("Order not found")));
    }

    @PostMapping @Transactional
    public Map<String,Object> create(@RequestBody @jakarta.validation.Valid OrderReq r){
        var store = storeRepo.findById(r.storeId()).orElseThrow(() -> new IllegalArgumentException("Store not found"));
        var customer = r.customerId()==null? null : customerRepo.findById(r.customerId()).orElseThrow(() -> new IllegalArgumentException("Customer not found"));
        if (r.items()==null || r.items().isEmpty()) throw new IllegalArgumentException("Order must have at least one item");
        String channel = r.channel().trim().toUpperCase();
        if (!Set.of("IN_STORE","ONLINE","CLICK_COLLECT").contains(channel)) throw new IllegalArgumentException("Invalid channel");
        String status = (r.status()==null?"PAID":r.status().trim().toUpperCase());
        if (!Set.of("PENDING","PAID","FULFILLED","CANCELLED","RETURNED").contains(status)) throw new IllegalArgumentException("Invalid status");
        SalesOrder order = SalesOrder.builder().store(store).customer(customer).channel(channel)
                .status(status).orderDate(LocalDate.now()).totalAmount(BigDecimal.ZERO).build();
        BigDecimal total = BigDecimal.ZERO;
        for (ItemReq ir : r.items()) {
            var product = productRepo.findById(ir.productId()).orElseThrow(() -> new IllegalArgumentException("Product not found: "+ir.productId()));
            if ("DISCONTINUED".equalsIgnoreCase(product.getStatus())) throw new IllegalArgumentException("Product is discontinued: " + product.getName());
            inventoryRepo.findByStoreAndProduct(store, product).ifPresent(inv -> {
                if (inv.getQuantity() < ir.quantity()) throw new IllegalArgumentException("Insufficient stock for " + product.getName());
                inv.setQuantity(inv.getQuantity() - ir.quantity());
                inventoryRepo.save(inv);
            });
            BigDecimal line = product.getPrice().multiply(BigDecimal.valueOf(ir.quantity()));
            total = total.add(line);
            OrderItem item = OrderItem.builder().order(order).product(product).quantity(ir.quantity()).unitPrice(product.getPrice()).lineTotal(line).build();
            order.getItems().add(item);
        }
        order.setTotalAmount(total);
        return toMap(orderRepo.save(order));
    }

    @PatchMapping("/{id}/status")
    public Map<String,Object> updateStatus(@PathVariable Long id, @RequestBody Map<String,String> body){
        SalesOrder o = orderRepo.findById(id).orElseThrow(() -> new IllegalArgumentException("Order not found"));
        String status = body.get("status");
        if (status == null || status.isBlank()) throw new IllegalArgumentException("status required");
        String normalized = status.trim().toUpperCase();
        if (!Set.of("PENDING","PAID","FULFILLED","CANCELLED","RETURNED").contains(normalized)) throw new IllegalArgumentException("Invalid status");
        o.setStatus(normalized);
        return toMap(orderRepo.save(o));
    }

    private Map<String,Object> toMap(SalesOrder o){
        Map<String,Object> m = new LinkedHashMap<>();
        m.put("id", o.getId());
        m.put("storeId", o.getStore().getId());
        m.put("storeName", o.getStore().getName());
        m.put("customerId", o.getCustomer()==null?null:o.getCustomer().getId());
        m.put("customerName", o.getCustomer()==null?"Walk-in":o.getCustomer().getName());
        m.put("channel", o.getChannel());
        m.put("status", o.getStatus());
        m.put("orderDate", o.getOrderDate().toString());
        m.put("totalAmount", o.getTotalAmount());
        m.put("items", o.getItems().stream().map(i -> Map.of(
                "productId", i.getProduct().getId(), "productName", i.getProduct().getName(), "sku", i.getProduct().getSku(),
                "quantity", i.getQuantity(), "unitPrice", i.getUnitPrice(), "lineTotal", i.getLineTotal()
        )).toList());
        return m;
    }
}
