package com.retailnova.config;
import com.retailnova.customer.Customer;
import com.retailnova.customer.CustomerRepository;
import com.retailnova.inventory.InventoryItem;
import com.retailnova.inventory.InventoryRepository;
import com.retailnova.order.*;
import com.retailnova.product.Product;
import com.retailnova.product.ProductRepository;
import com.retailnova.store.Store;
import com.retailnova.store.StoreRepository;
import com.retailnova.user.*;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Profile;
import org.springframework.security.crypto.password.PasswordEncoder;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@Configuration
public class DataSeeder {
    @Bean
    @Profile("!test")
    CommandLineRunner seed(UserRepository users, PasswordEncoder encoder, StoreRepository stores, ProductRepository products,
                           CustomerRepository customers, InventoryRepository inventory, SalesOrderRepository orders) {
        return args -> {
            if (users.count() == 0) {
                users.save(User.builder().email("admin@retailnova.ai").fullName("Nova Admin").passwordHash(encoder.encode("Admin@123")).role(Role.ADMIN).active(true).build());
                users.save(User.builder().email("manager@retailnova.ai").fullName("Store Manager").passwordHash(encoder.encode("Manager@123")).role(Role.MANAGER).active(true).build());
            }
            if (stores.count() == 0) {
                Store s1 = stores.save(Store.builder().name("Downtown Flagship").code("ST-001").city("Chennai").region("South").address("T Nagar").managerName("Arun Kumar").status("ACTIVE").build());
                Store s2 = stores.save(Store.builder().name("Marina Mall").code("ST-002").city("Chennai").region("South").address("OMR").managerName("Priya S").status("ACTIVE").build());
                Store s3 = stores.save(Store.builder().name("Coimbatore Hub").code("ST-003").city("Coimbatore").region("West").address("RS Puram").managerName("Vikram R").status("ACTIVE").build());

                Product p1 = products.save(Product.builder().name("Wireless Earbuds").sku("ELEC-001").category("Electronics").brand("NovaAudio").description("Noise-isolating earbuds").price(new BigDecimal("2499")).cost(new BigDecimal("1500")).status("ACTIVE").build());
                Product p2 = products.save(Product.builder().name("Smart Watch").sku("ELEC-002").category("Electronics").brand("NovaWear").description("Fitness smart watch").price(new BigDecimal("4999")).cost(new BigDecimal("3200")).status("ACTIVE").build());
                Product p3 = products.save(Product.builder().name("Organic Oats 1kg").sku("GROC-001").category("Grocery").brand("FarmFresh").description("Whole grain oats").price(new BigDecimal("299")).cost(new BigDecimal("180")).status("ACTIVE").build());
                Product p4 = products.save(Product.builder().name("Cold Brew Coffee").sku("BEV-001").category("Beverages").brand("BrewLab").description("Ready to drink").price(new BigDecimal("199")).cost(new BigDecimal("90")).status("ACTIVE").build());
                Product p5 = products.save(Product.builder().name("Protein Bar Box").sku("SNACK-001").category("Snacks").brand("FitBite").description("12-pack protein bars").price(new BigDecimal("899")).cost(new BigDecimal("520")).status("ACTIVE").build());

                inventory.saveAll(List.of(
                        InventoryItem.builder().store(s1).product(p1).quantity(45).reorderLevel(10).reorderQty(30).build(),
                        InventoryItem.builder().store(s1).product(p2).quantity(18).reorderLevel(8).reorderQty(20).build(),
                        InventoryItem.builder().store(s1).product(p3).quantity(120).reorderLevel(30).reorderQty(80).build(),
                        InventoryItem.builder().store(s2).product(p1).quantity(8).reorderLevel(10).reorderQty(30).build(),
                        InventoryItem.builder().store(s2).product(p4).quantity(60).reorderLevel(20).reorderQty(50).build(),
                        InventoryItem.builder().store(s3).product(p5).quantity(35).reorderLevel(12).reorderQty(40).build()
                ));

                Customer c1 = customers.save(Customer.builder().name("Meera Iyer").email("meera@example.com").phone("9000000001").segment("LOYAL").build());
                Customer c2 = customers.save(Customer.builder().name("Rahul Dev").email("rahul@example.com").phone("9000000002").segment("VIP").build());
                Customer c3 = customers.save(Customer.builder().name("Walk-in Customer").email("walkin@retailnova.local").segment("NEW").build());

                createOrder(orders, s1, c1, "IN_STORE", "FULFILLED", LocalDate.now().minusDays(5), p1, 2, p3, 3);
                createOrder(orders, s2, c2, "ONLINE", "PAID", LocalDate.now().minusDays(3), p2, 1, p4, 4);
                createOrder(orders, s1, c3, "CLICK_COLLECT", "PENDING", LocalDate.now().minusDays(1), p5, 2, p3, 2);
                createOrder(orders, s3, c1, "IN_STORE", "FULFILLED", LocalDate.now().minusDays(2), p4, 6, p5, 1);
            }
        };
    }

    private void createOrder(SalesOrderRepository orders, Store store, Customer customer, String channel, String status, LocalDate date, Product pA, int qA, Product pB, int qB) {
        SalesOrder o = SalesOrder.builder().store(store).customer(customer).channel(channel).status(status).orderDate(date).totalAmount(BigDecimal.ZERO).build();
        OrderItem i1 = OrderItem.builder().order(o).product(pA).quantity(qA).unitPrice(pA.getPrice()).lineTotal(pA.getPrice().multiply(BigDecimal.valueOf(qA))).build();
        OrderItem i2 = OrderItem.builder().order(o).product(pB).quantity(qB).unitPrice(pB.getPrice()).lineTotal(pB.getPrice().multiply(BigDecimal.valueOf(qB))).build();
        o.getItems().add(i1); o.getItems().add(i2);
        o.setTotalAmount(i1.getLineTotal().add(i2.getLineTotal()));
        orders.save(o);
    }
}
