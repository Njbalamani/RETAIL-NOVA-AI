package com.retailnova.store;
import org.springframework.data.jpa.repository.JpaRepository;
public interface StoreRepository extends JpaRepository<Store, Long> { boolean existsByCode(String code); }
