package com.cryptcells.repository;

import com.cryptcells.model.RunRecord;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface RunRecordRepository extends JpaRepository<RunRecord, Long> {
    List<RunRecord> findTop15ByUsernameIgnoreCaseOrderByPlayedAtDesc(String username);
}
