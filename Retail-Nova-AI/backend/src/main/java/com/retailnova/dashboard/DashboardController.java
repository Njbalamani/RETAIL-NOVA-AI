package com.retailnova.dashboard;
import com.retailnova.customer.CustomerRepository;
import com.retailnova.inventory.InventoryRepository;
import com.retailnova.order.SalesOrder;
import com.retailnova.order.SalesOrderRepository;
import com.retailnova.product.ProductRepository;
import com.retailnova.store.StoreRepository;
import org.springframework.web.bind.annotation.*;
import org.springframework.transaction.annotation.Transactional;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.*;
import java.util.stream.Collectors;

@RestController @RequestMapping("/api/v1/dashboard")
public class DashboardController {
    private final SalesOrderRepository orderRepo;
    private final ProductRepository productRepo;
    private final StoreRepository storeRepo;
    private final InventoryRepository inventoryRepo;
    private final CustomerRepository customerRepo;
    public DashboardController(SalesOrderRepository orderRepo, ProductRepository productRepo, StoreRepository storeRepo, InventoryRepository inventoryRepo, CustomerRepository customerRepo){
        this.orderRepo=orderRepo; this.productRepo=productRepo; this.storeRepo=storeRepo; this.inventoryRepo=inventoryRepo; this.customerRepo=customerRepo;
    }

    @GetMapping("/summary")
    @Transactional(readOnly = true)
    public Map<String,Object> summary(){
        var orders = orderRepo.findAll();
        BigDecimal revenue = orders.stream().filter(o -> !"CANCELLED".equals(o.getStatus()))
                .map(SalesOrder::getTotalAmount).reduce(BigDecimal.ZERO, BigDecimal::add);
        long fulfilled = orders.stream().filter(o -> "FULFILLED".equals(o.getStatus()) || "PAID".equals(o.getStatus())).count();
        long pending = orders.stream().filter(o -> "PENDING".equals(o.getStatus())).count();
        var inv = inventoryRepo.findAll();
        long lowStock = inv.stream().filter(i -> i.getQuantity() <= i.getReorderLevel()).count();
        long inventoryUnits = inv.stream().mapToLong(i -> i.getQuantity()).sum();

        Map<String, BigDecimal> byStore = new LinkedHashMap<>();
        for (SalesOrder o : orders) {
            if ("CANCELLED".equals(o.getStatus())) continue;
            byStore.merge(o.getStore().getName(), o.getTotalAmount(), BigDecimal::add);
        }
        List<Map<String,Object>> storePerf = byStore.entrySet().stream()
                .map(e -> Map.<String,Object>of("store", e.getKey(), "revenue", e.getValue()))
                .sorted((a,b)-> ((BigDecimal)b.get("revenue")).compareTo((BigDecimal)a.get("revenue")))
                .limit(5).toList();

        Map<String, Integer> productSales = new HashMap<>();
        for (SalesOrder o : orders) {
            if ("CANCELLED".equals(o.getStatus())) continue;
            o.getItems().forEach(it -> productSales.merge(it.getProduct().getName(), it.getQuantity(), Integer::sum));
        }
        List<Map<String,Object>> topProducts = productSales.entrySet().stream()
                .sorted((a,b)->Integer.compare(b.getValue(), a.getValue())).limit(5)
                .map(e -> Map.<String,Object>of("name", e.getKey(), "units", e.getValue())).toList();

        Map<String, BigDecimal> revenueByDay = new TreeMap<>();
        for (SalesOrder o : orders) {
            if ("CANCELLED".equals(o.getStatus())) continue;
            String day = o.getOrderDate().toString();
            revenueByDay.merge(day, o.getTotalAmount(), BigDecimal::add);
        }
        List<Map<String,Object>> trend = revenueByDay.entrySet().stream()
                .map(e -> Map.<String,Object>of("date", e.getKey(), "revenue", e.getValue())).toList();

        List<Map<String,Object>> recent = orderRepo.findTop10ByOrderByCreatedAtDesc().stream().map(o -> Map.<String,Object>of(
                "id", o.getId(), "store", o.getStore().getName(), "customer", o.getCustomer()==null?"Walk-in":o.getCustomer().getName(),
                "total", o.getTotalAmount(), "status", o.getStatus(), "channel", o.getChannel(), "date", o.getOrderDate().toString()
        )).toList();

        Map<String,Object> out = new LinkedHashMap<>();
        out.put("totalRevenue", revenue.setScale(2, RoundingMode.HALF_UP));
        out.put("totalOrders", orders.size());
        out.put("fulfilledOrders", fulfilled);
        out.put("pendingOrders", pending);
        out.put("totalProducts", productRepo.count());
        out.put("totalStores", storeRepo.count());
        out.put("totalCustomers", customerRepo.count());
        out.put("inventoryUnits", inventoryUnits);
        out.put("lowStockItems", lowStock);
        out.put("storePerformance", storePerf);
        out.put("topProducts", topProducts);
        out.put("revenueTrend", trend);
        out.put("recentOrders", recent);
        out.put("alerts", buildAlerts(lowStock, pending));
        return out;
    }

    private List<Map<String,String>> buildAlerts(long lowStock, long pending){
        List<Map<String,String>> alerts = new ArrayList<>();
        if (lowStock > 0) alerts.add(Map.of("level","warning","message", lowStock + " inventory items are at or below reorder level"));
        if (pending > 0) alerts.add(Map.of("level","info","message", pending + " orders are pending fulfillment"));
        if (alerts.isEmpty()) alerts.add(Map.of("level","success","message","All monitored operations are within thresholds"));
        return alerts;
    }
}
