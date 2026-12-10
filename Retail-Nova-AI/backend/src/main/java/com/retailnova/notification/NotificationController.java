package com.retailnova.notification;
import com.retailnova.inventory.InventoryRepository;
import org.springframework.web.bind.annotation.*;
import java.util.*;

@RestController @RequestMapping("/api/v1/notifications")
public class NotificationController {
    private final NotificationRepository repo;
    private final InventoryRepository inventoryRepo;
    public NotificationController(NotificationRepository repo, InventoryRepository inventoryRepo){ this.repo = repo; this.inventoryRepo = inventoryRepo; }

    @GetMapping
    public List<Map<String,Object>> list(){
        ensureLowStockAlerts();
        return repo.findTop50ByOrderByCreatedAtDesc().stream().map(n -> {
            Map<String,Object> m = new LinkedHashMap<>();
            m.put("id", n.getId());
            m.put("type", n.getType());
            m.put("severity", n.getSeverity());
            m.put("title", n.getTitle());
            m.put("message", n.getMessage());
            m.put("refKey", n.getRefKey());
            m.put("read", n.isReadFlag());
            m.put("createdAt", n.getCreatedAt());
            return m;
        }).toList();
    }

    @GetMapping("/unread-count")
    public Map<String,Object> unreadCount(){ ensureLowStockAlerts(); return Map.of("count", repo.countByReadFlagFalse()); }

    @PatchMapping("/{id}/read")
    public Map<String,Object> markRead(@PathVariable Long id){
        Notification n = repo.findById(id).orElseThrow(() -> new IllegalArgumentException("Notification not found"));
        n.setReadFlag(true); repo.save(n);
        return Map.of("id", n.getId(), "read", true);
    }

    @PostMapping("/read-all")
    public Map<String,Object> readAll(){
        var all = repo.findAll();
        all.forEach(n -> n.setReadFlag(true));
        repo.saveAll(all);
        return Map.of("updated", all.size());
    }

    private void ensureLowStockAlerts(){
        inventoryRepo.findAll().stream().filter(i -> i.getQuantity() <= i.getReorderLevel()).forEach(i -> {
            String ref = "low-stock-" + i.getStore().getId() + "-" + i.getProduct().getId();
            boolean exists = repo.findTop50ByOrderByCreatedAtDesc().stream().anyMatch(n -> ref.equals(n.getRefKey()) && !n.isReadFlag());
            if (!exists) {
                repo.save(Notification.builder().type("INVENTORY").severity("WARNING")
                        .title("Low stock: " + i.getProduct().getName())
                        .message(i.getProduct().getName() + " is at " + i.getQuantity() + " units in " + i.getStore().getName() + " (reorder level " + i.getReorderLevel() + ").")
                        .refKey(ref).readFlag(false).build());
            }
        });
    }
}
