package com.retailnova.product;
import jakarta.validation.constraints.*;
import org.springframework.web.bind.annotation.*;
import java.math.BigDecimal;
import java.util.List;

@RestController @RequestMapping("/api/v1/products")
public class ProductController {
    private final ProductRepository repo;
    public ProductController(ProductRepository repo){this.repo=repo;}
    public record ProductReq(@NotBlank String name, @NotBlank String sku, String category, String brand, String description,
                             @NotNull @DecimalMin("0.0") BigDecimal price, @NotNull @DecimalMin("0.0") BigDecimal cost, String status) {}
    @GetMapping public List<Product> list(){ return repo.findAll(); }
    @GetMapping("/{id}") public Product get(@PathVariable Long id){ return repo.findById(id).orElseThrow(() -> new IllegalArgumentException("Product not found")); }
    @PostMapping public Product create(@RequestBody @jakarta.validation.Valid ProductReq r){
        if(repo.existsBySku(r.sku())) throw new IllegalArgumentException("SKU already exists");
        return repo.save(Product.builder().name(r.name()).sku(r.sku()).category(r.category()).brand(r.brand()).description(r.description())
                .price(r.price()).cost(r.cost()).status(r.status()==null?"ACTIVE":r.status()).build());
    }
    @PutMapping("/{id}") public Product update(@PathVariable Long id, @RequestBody @jakarta.validation.Valid ProductReq r){
        Product p = repo.findById(id).orElseThrow(() -> new IllegalArgumentException("Product not found"));
        p.setName(r.name()); p.setSku(r.sku()); p.setCategory(r.category()); p.setBrand(r.brand()); p.setDescription(r.description());
        p.setPrice(r.price()); p.setCost(r.cost()); p.setStatus(r.status()==null?p.getStatus():r.status());
        return repo.save(p);
    }
    @DeleteMapping("/{id}") public void delete(@PathVariable Long id){ repo.deleteById(id); }
}
