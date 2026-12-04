package com.cryptcells.repository;

import com.cryptcells.model.PlayerProfile;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface PlayerProfileRepository extends JpaRepository<PlayerProfile, Long> {
    Optional<PlayerProfile> findByUsernameIgnoreCase(String username);
    List<PlayerProfile> findTop10ByOrderByBestScoreDesc();
}
