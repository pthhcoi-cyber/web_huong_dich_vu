package vn.edu.soa.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import vn.edu.soa.entity.StudentEntity;

public interface StudentRepository extends JpaRepository<StudentEntity, String> {
}
