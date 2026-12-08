package vn.edu.soa.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import vn.edu.soa.entity.InventoryEntity;

public interface InventoryRepository extends JpaRepository<InventoryEntity, String> {
}
