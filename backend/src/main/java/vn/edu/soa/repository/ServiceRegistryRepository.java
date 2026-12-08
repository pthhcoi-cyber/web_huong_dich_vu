package vn.edu.soa.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import vn.edu.soa.entity.ServiceRegistryEntity;

public interface ServiceRegistryRepository extends JpaRepository<ServiceRegistryEntity, String> {
}
