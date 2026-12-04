package com.cryptcells.controller;

import com.cryptcells.dto.*;
import com.cryptcells.model.PlayerProfile;
import com.cryptcells.model.RunRecord;
import com.cryptcells.repository.PlayerProfileRepository;
import com.cryptcells.repository.RunRecordRepository;
import com.cryptcells.service.BiomeWeatherService;
import com.cryptcells.service.ProgressionService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.Instant;
import java.time.LocalDateTime;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api")
@CrossOrigin(origins = "*")
public class GameApiController {

    private final PlayerProfileRepository playerRepo;
    private final RunRecordRepository runRepo;
    private final ProgressionService progressionService;
    private final BiomeWeatherService biomeWeatherService;

    public GameApiController(PlayerProfileRepository playerRepo,
                             RunRecordRepository runRepo,
                             ProgressionService progressionService,
                             BiomeWeatherService biomeWeatherService) {
        this.playerRepo = playerRepo;
        this.runRepo = runRepo;
        this.progressionService = progressionService;
        this.biomeWeatherService = biomeWeatherService;
    }

    private PlayerProfile getOrCreateProfile(String rawUsername) {
        String cleanName = (rawUsername == null || rawUsername.isBlank())
                ? "Prisioneiro"
                : rawUsername.trim().substring(0, Math.min(rawUsername.trim().length(), 30));

        return playerRepo.findByUsernameIgnoreCase(cleanName)
                .orElseGet(() -> {
                    PlayerProfile created = new PlayerProfile(cleanName);
                    created.setXpToNextLevel(progressionService.calculateXpForNextLevel(1));
                    return playerRepo.save(created);
                });
    }

    @GetMapping("/health")
    public Map<String, Object> health() {
        Map<String, Object> map = new LinkedHashMap<>();
        map.put("status", "ONLINE");
        map.put("serverTime", Instant.now().toString());
        map.put("game", "Crypt Cells 64");
        return map;
    }

    @GetMapping("/player/{username}")
    public ResponseEntity<Map<String, Object>> getPlayer(@PathVariable String username) {
        PlayerProfile profile = getOrCreateProfile(username);
        Map<String, Object> resp = new LinkedHashMap<>();
        resp.put("profile", profile);
        resp.put("rankTitle", progressionService.getRankTitle(profile.getLevel()));
        resp.put("computedAttributes", progressionService.computeAttributes(profile.getLevel()));
        return ResponseEntity.ok(resp);
    }

    @PutMapping("/player/{username}/settings")
    public ResponseEntity<PlayerProfile> updateSettings(@PathVariable String username,
                                                        @RequestBody PlayerSettingsRequest req) {
        PlayerProfile profile = getOrCreateProfile(username);
        if (req.getSoundVolume() != null) profile.setSoundVolume(req.getSoundVolume());
        if (req.getMusicEnabled() != null) profile.setMusicEnabled(req.getMusicEnabled());
        if (req.getSfxEnabled() != null) profile.setSfxEnabled(req.getSfxEnabled());
        if (req.getControlMode() != null) profile.setControlMode(req.getControlMode());
        if (req.getGyroSensitivity() != null) profile.setGyroSensitivity(req.getGyroSensitivity());
        if (req.getMicThreshold() != null) profile.setMicThreshold(req.getMicThreshold());
        if (req.getAvatarDataUrl() != null) profile.setAvatarDataUrl(req.getAvatarDataUrl());
        if (req.getLastLatitude() != null) profile.setLastLatitude(req.getLastLatitude());
        if (req.getLastLongitude() != null) profile.setLastLongitude(req.getLastLongitude());
        if (req.getLastBiome() != null) profile.setLastBiome(req.getLastBiome());
        profile.setUpdatedAt(LocalDateTime.now());

        return ResponseEntity.ok(playerRepo.save(profile));
    }

    @PostMapping("/runs")
    public ResponseEntity<RunSubmissionResponse> submitRun(@RequestBody RunSubmissionRequest req) {
        PlayerProfile profile = getOrCreateProfile(req.getUsername());
        int previousLevel = profile.getLevel();
        long xpEarned = progressionService.calculateRunXp(req);

        progressionService.applyXp(profile, xpEarned);

        profile.setTotalRuns(profile.getTotalRuns() + 1);
        profile.setTotalScore(profile.getTotalScore() + Math.max(0, req.getScore()));
        profile.setBestScore(Math.max(profile.getBestScore(), req.getScore()));
        profile.setTotalCoins(profile.getTotalCoins() + Math.max(0, req.getCoinsCollected()));
        profile.setTotalCells(profile.getTotalCells() + Math.max(0, req.getCellsCollected()));
        profile.setTotalKills(profile.getTotalKills() + Math.max(0, req.getEnemiesDefeated()));
        profile.setMaxStageReached(Math.max(profile.getMaxStageReached(), Math.max(1, req.getStageReached())));

        if (req.isVictory()) {
            profile.setTotalVictories(profile.getTotalVictories() + 1);
        } else {
            profile.setTotalDeaths(profile.getTotalDeaths() + 1);
        }

        if (req.getLatitude() != null) profile.setLastLatitude(req.getLatitude());
        if (req.getLongitude() != null) profile.setLastLongitude(req.getLongitude());
        if (req.getBiomeName() != null && !req.getBiomeName().isBlank()) {
            profile.setLastBiome(req.getBiomeName());
        }
        profile.setUpdatedAt(LocalDateTime.now());
        profile = playerRepo.save(profile);

        RunRecord record = new RunRecord();
        record.setUsername(profile.getUsername());
        record.setScore(req.getScore());
        record.setStageReached(req.getStageReached());
        record.setCoinsCollected(req.getCoinsCollected());
        record.setCellsCollected(req.getCellsCollected());
        record.setEnemiesDefeated(req.getEnemiesDefeated());
        record.setVictory(req.isVictory());
        record.setCauseOfDeath(req.isVictory() ? "Vitoria na Cripta" :
                (req.getCauseOfDeath() != null ? req.getCauseOfDeath() : "Abatido na masmorra"));
        record.setXpEarned(xpEarned);
        record.setLevelAfterRun(profile.getLevel());
        record.setDurationSeconds(req.getDurationSeconds());
        record.setLatitude(req.getLatitude());
        record.setLongitude(req.getLongitude());
        record.setBiomeName(req.getBiomeName());
        record.setSensorsUsed(req.getSensorsUsed());
        record = runRepo.save(record);

        RunSubmissionResponse resp = new RunSubmissionResponse();
        resp.setProfile(profile);
        resp.setRunRecord(record);
        resp.setXpEarned(xpEarned);
        resp.setPreviousLevel(previousLevel);
        resp.setNewLevel(profile.getLevel());
        resp.setLeveledUp(profile.getLevel() > previousLevel);
        resp.setRankTitle(progressionService.getRankTitle(profile.getLevel()));
        resp.setComputedAttributes(progressionService.computeAttributes(profile.getLevel()));

        return ResponseEntity.ok(resp);
    }

    @GetMapping("/stats/{username}")
    public ResponseEntity<PlayerStatsResponse> getStats(@PathVariable String username) {
        PlayerProfile profile = getOrCreateProfile(username);
        List<RunRecord> recent = runRepo.findTop15ByUsernameIgnoreCaseOrderByPlayedAtDesc(profile.getUsername());

        PlayerStatsResponse resp = new PlayerStatsResponse();
        resp.setProfile(profile);
        resp.setRankTitle(progressionService.getRankTitle(profile.getLevel()));
        resp.setComputedAttributes(progressionService.computeAttributes(profile.getLevel()));
        double winRate = profile.getTotalRuns() > 0
                ? (profile.getTotalVictories() * 100.0) / profile.getTotalRuns()
                : 0.0;
        double avgScore = profile.getTotalRuns() > 0
                ? (double) profile.getTotalScore() / profile.getTotalRuns()
                : 0.0;
        resp.setWinRatePercent(Math.round(winRate * 10.0) / 10.0);
        resp.setAvgScore(Math.round(avgScore * 10.0) / 10.0);
        resp.setRecentRuns(recent);
        return ResponseEntity.ok(resp);
    }

    @GetMapping("/leaderboard")
    public ResponseEntity<List<Map<String, Object>>> getLeaderboard() {
        List<PlayerProfile> top = playerRepo.findTop10ByOrderByBestScoreDesc();
        List<Map<String, Object>> result = top.stream().map(p -> {
            Map<String, Object> m = new LinkedHashMap<>();
            m.put("username", p.getUsername());
            m.put("level", p.getLevel());
            m.put("rankTitle", progressionService.getRankTitle(p.getLevel()));
            m.put("bestScore", p.getBestScore());
            m.put("totalKills", p.getTotalKills());
            m.put("totalVictories", p.getTotalVictories());
            m.put("maxStageReached", p.getMaxStageReached());
            m.put("lastBiome", p.getLastBiome());
            return m;
        }).toList();
        return ResponseEntity.ok(result);
    }

    @GetMapping("/biome")
    public ResponseEntity<BiomeResponse> getBiome(@RequestParam double lat, @RequestParam double lon) {
        return ResponseEntity.ok(biomeWeatherService.resolveBiome(lat, lon));
    }
}
