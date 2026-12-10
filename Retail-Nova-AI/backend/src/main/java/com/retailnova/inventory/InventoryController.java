package com.retailnova.inventory;
import com.retailnova.product.ProductRepository;
import com.retailnova.store.StoreRepository;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;

@RestController @RequestMapping("/api/v1/inventory")
public class InventoryController {
    private final InventoryRepository repo;
    private final StoreRepository storeRepo;
    private final ProductRepository productRepo;
    public InventoryController(InventoryRepository repo, StoreRepository storeRepo, ProductRepository productRepo){
        this.repo=repo; this.storeRepo=storeRepo; this.productRepo=productRepo;
    }
    public record InvReq(@NotNull Long storeId, @NotNull Long productId, @Min(0) int quantity, @Min(0) int reorderLevel, @Min(1) int reorderQty) {}
    public record AdjustReq(@NotNull Long storeId, @NotNull Long productId, int delta) {}

    @GetMapping public List<?> list(@RequestParam(required=false) Long storeId){
        List<InventoryItem> items = storeId==null ? repo.findAll() : repo.findByStoreId(storeId);
        return items.stream().map(i -> Map.of(
                "id", i.getId(),
                "storeId", i.getStore().getId(), "storeName", i.getStore().getName(),
                "productId", i.getProduct().getId(), "productName", i.getProduct().getName(), "sku", i.getProduct().getSku(),
                "quantity", i.getQuantity(), "reorderLevel", i.getReorderLevel(), "reorderQty", i.getReorderQty(),
                "lowStock", i.getQuantity() <= i.getReorderLevel()
        )).toList();
    }

    @PostMapping public InventoryItem upsert(@RequestBody @jakarta.validation.Valid InvReq r){
        var store = storeRepo.findById(r.storeId()).orElseThrow(() -> new IllegalArgumentException("Store not found"));
        var product = productRepo.findById(r.productId()).orElseThrow(() -> new IllegalArgumentException("Product not found"));
        var item = repo.findByStoreAndProduct(store, product).orElse(InventoryItem.builder().store(store).product(product).build());
        item.setQuantity(r.quantity()); item.setReorderLevel(r.reorderLevel()); item.setReorderQty(r.reorderQty());
        return repo.save(item);
    }

    @PostMapping("/adjust")
    public InventoryItem adjust(@RequestBody @jakarta.validation.Valid AdjustReq r){
        var store = storeRepo.findById(r.storeId()).orElseThrow(() -> new IllegalArgumentException("Store not found"));
        var product = productRepo.findById(r.productId()).orElseThrow(() -> new IllegalArgumentException("Product not found"));
        var item = repo.findByStoreAndProduct(store, product).orElseThrow(() -> new IllegalArgumentException("Inventory item not found"));
        int next = item.getQuantity() + r.delta();
        if (next < 0) throw new IllegalArgumentException("Insufficient stock");
        item.setQuantity(next);
        return repo.save(item);
    }
}
