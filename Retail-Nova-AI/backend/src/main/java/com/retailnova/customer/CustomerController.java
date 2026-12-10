package com.retailnova.customer;
import jakarta.validation.constraints.NotBlank;
import org.springframework.web.bind.annotation.*;
import java.util.List;
@RestController @RequestMapping("/api/v1/customers")
public class CustomerController {
    private final CustomerRepository repo;
    public CustomerController(CustomerRepository repo){this.repo=repo;}
    public record CustomerReq(@NotBlank String name, String email, String phone, String segment) {}
    @GetMapping public List<Customer> list(){ return repo.findAll(); }
    @PostMapping public Customer create(@RequestBody @jakarta.validation.Valid CustomerReq r){
        return repo.save(Customer.builder().name(r.name()).email(r.email()).phone(r.phone()).segment(r.segment()==null?"NEW":r.segment()).build());
    }
    @PutMapping("/{id}") public Customer update(@PathVariable Long id, @RequestBody @jakarta.validation.Valid CustomerReq r){
        Customer c = repo.findById(id).orElseThrow(() -> new IllegalArgumentException("Customer not found"));
        c.setName(r.name()); c.setEmail(r.email()); c.setPhone(r.phone()); c.setSegment(r.segment()==null?c.getSegment():r.segment());
        return repo.save(c);
    }
    @DeleteMapping("/{id}") public void delete(@PathVariable Long id){ repo.deleteById(id); }
}
