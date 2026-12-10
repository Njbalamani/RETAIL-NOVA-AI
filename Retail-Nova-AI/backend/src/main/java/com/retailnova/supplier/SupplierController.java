package com.retailnova.supplier;
import jakarta.validation.constraints.*;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController @RequestMapping("/api/v1/suppliers")
public class SupplierController {
    private final SupplierRepository repo;
    public SupplierController(SupplierRepository repo){ this.repo = repo; }
    public record SupplierReq(@NotBlank String name, String contactName, String email, String phone, String category, String status, @Min(1) @Max(5) Integer rating, String notes) {}

    @GetMapping public List<Supplier> list(){ return repo.findAll(); }
    @GetMapping("/{id}") public Supplier get(@PathVariable Long id){ return repo.findById(id).orElseThrow(() -> new IllegalArgumentException("Supplier not found")); }
    @PostMapping public Supplier create(@RequestBody @jakarta.validation.Valid SupplierReq r){
        return repo.save(Supplier.builder().name(r.name()).contactName(r.contactName()).email(r.email()).phone(r.phone()).category(r.category())
                .status(r.status()==null||r.status().isBlank()?"ACTIVE":r.status().toUpperCase()).rating(r.rating()).notes(r.notes()).build());
    }
    @PutMapping("/{id}") public Supplier update(@PathVariable Long id, @RequestBody @jakarta.validation.Valid SupplierReq r){
        Supplier s = repo.findById(id).orElseThrow(() -> new IllegalArgumentException("Supplier not found"));
        s.setName(r.name()); s.setContactName(r.contactName()); s.setEmail(r.email()); s.setPhone(r.phone()); s.setCategory(r.category());
        s.setStatus(r.status()==null||r.status().isBlank()?s.getStatus():r.status().toUpperCase()); s.setRating(r.rating()); s.setNotes(r.notes());
        return repo.save(s);
    }
    @DeleteMapping("/{id}") public void delete(@PathVariable Long id){ repo.deleteById(id); }
}
