package com.retailnova.inventory;
import com.retailnova.product.Product;
import com.retailnova.store.Store;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.*;
public interface InventoryRepository extends JpaRepository<InventoryItem, Long> {
    Optional<InventoryItem> findByStoreAndProduct(Store store, Product product);
    List<InventoryItem> findByStoreId(Long storeId);
}
