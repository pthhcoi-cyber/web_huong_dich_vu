package vn.edu.soa.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import vn.edu.soa.entity.TraceLogEntity;
import java.util.List;

public interface TraceLogRepository extends JpaRepository<TraceLogEntity, String> {
    List<TraceLogEntity> findTop80ByOrderBySeqOrderDesc();
}
