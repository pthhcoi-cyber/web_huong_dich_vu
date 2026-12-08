package vn.edu.soa.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import vn.edu.soa.entity.NotificationEntity;
import java.util.List;

public interface NotificationRepository extends JpaRepository<NotificationEntity, String> {
    List<NotificationEntity> findAllByOrderByDeliveredAtDesc();
}
