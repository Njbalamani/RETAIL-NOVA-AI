package com.retailnova.store;
import jakarta.validation.constraints.NotBlank;
import org.springframework.web.bind.annotation.*;
import java.util.List;
@RestController @RequestMapping("/api/v1/stores")
public class StoreController {
    private final StoreRepository repo;
    public StoreController(StoreRepository repo){this.repo=repo;}
    public record StoreReq(@NotBlank String name, @NotBlank String code, String city, String region, String address, String managerName, String status) {}
    @GetMapping public List<Store> list(){ return repo.findAll(); }
    @GetMapping("/{id}") public Store get(@PathVariable Long id){ return repo.findById(id).orElseThrow(() -> new IllegalArgumentException("Store not found")); }
    @PostMapping public Store create(@RequestBody @jakarta.validation.Valid StoreReq r){
        if(repo.existsByCode(r.code())) throw new IllegalArgumentException("Store code already exists");
        return repo.save(Store.builder().name(r.name()).code(r.code()).city(r.city()).region(r.region()).address(r.address()).managerName(r.managerName()).status(r.status()==null?"ACTIVE":r.status()).build());
    }
    @PutMapping("/{id}") public Store update(@PathVariable Long id, @RequestBody @jakarta.validation.Valid StoreReq r){
        Store s = repo.findById(id).orElseThrow(() -> new IllegalArgumentException("Store not found"));
        s.setName(r.name()); s.setCode(r.code()); s.setCity(r.city()); s.setRegion(r.region()); s.setAddress(r.address()); s.setManagerName(r.managerName()); s.setStatus(r.status()==null?s.getStatus():r.status());
        return repo.save(s);
    }
    @DeleteMapping("/{id}") public void delete(@PathVariable Long id){ repo.deleteById(id); }
}
