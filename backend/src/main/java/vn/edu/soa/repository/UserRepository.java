package vn.edu.soa.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import vn.edu.soa.entity.UserEntity;

public interface UserRepository extends JpaRepository<UserEntity, String> {
}
