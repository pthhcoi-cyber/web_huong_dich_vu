package vn.edu.soa.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import vn.edu.soa.entity.ShipmentEntity;
import java.util.List;

public interface ShipmentRepository extends JpaRepository<ShipmentEntity, String> {
    List<ShipmentEntity> findAllByOrderByCreatedAtDesc();
}
