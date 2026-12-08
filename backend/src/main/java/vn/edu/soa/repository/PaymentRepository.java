package vn.edu.soa.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import vn.edu.soa.entity.PaymentEntity;
import java.util.List;

public interface PaymentRepository extends JpaRepository<PaymentEntity, String> {
    List<PaymentEntity> findAllByOrderByPaidAtDesc();
}
