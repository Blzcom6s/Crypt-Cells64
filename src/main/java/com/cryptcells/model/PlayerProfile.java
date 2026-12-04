package com.cryptcells.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "player_profiles")
public class PlayerProfile {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(unique = true, nullable = false, length = 40)
    private String username;

    private int level = 1;
    private long currentXp = 0;
    private long totalXp = 0;
    private long xpToNextLevel = 100;

    private long totalScore = 0;
    private long bestScore = 0;
    private int totalCoins = 0;
    private int totalCells = 0;
    private int totalKills = 0;
    private int totalDeaths = 0;
    private int totalVictories = 0;
    private int totalRuns = 0;
    private int maxStageReached = 1;

    @Lob
    @Column(columnDefinition = "CLOB")
    private String avatarDataUrl;

    private Double lastLatitude;
    private Double lastLongitude;
    private String lastBiome = "Celas Sombrias";

    // Configuracoes salvas do jogador
    private double soundVolume = 0.7;
    private boolean musicEnabled = true;
    private boolean sfxEnabled = true;
    private String controlMode = "TOUCH_AND_GYRO";
    private double gyroSensitivity = 1.0;
    private double micThreshold = 0.25;

    private LocalDateTime createdAt = LocalDateTime.now();
    private LocalDateTime updatedAt = LocalDateTime.now();

    public PlayerProfile() {}

    public PlayerProfile(String username) {
        this.username = username;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getUsername() { return username; }
    public void setUsername(String username) { this.username = username; }

    public int getLevel() { return level; }
    public void setLevel(int level) { this.level = level; }

    public long getCurrentXp() { return currentXp; }
    public void setCurrentXp(long currentXp) { this.currentXp = currentXp; }

    public long getTotalXp() { return totalXp; }
    public void setTotalXp(long totalXp) { this.totalXp = totalXp; }

    public long getXpToNextLevel() { return xpToNextLevel; }
    public void setXpToNextLevel(long xpToNextLevel) { this.xpToNextLevel = xpToNextLevel; }

    public long getTotalScore() { return totalScore; }
    public void setTotalScore(long totalScore) { this.totalScore = totalScore; }

    public long getBestScore() { return bestScore; }
    public void setBestScore(long bestScore) { this.bestScore = bestScore; }

    public int getTotalCoins() { return totalCoins; }
    public void setTotalCoins(int totalCoins) { this.totalCoins = totalCoins; }

    public int getTotalCells() { return totalCells; }
    public void setTotalCells(int totalCells) { this.totalCells = totalCells; }

    public int getTotalKills() { return totalKills; }
    public void setTotalKills(int totalKills) { this.totalKills = totalKills; }

    public int getTotalDeaths() { return totalDeaths; }
    public void setTotalDeaths(int totalDeaths) { this.totalDeaths = totalDeaths; }

    public int getTotalVictories() { return totalVictories; }
    public void setTotalVictories(int totalVictories) { this.totalVictories = totalVictories; }

    public int getTotalRuns() { return totalRuns; }
    public void setTotalRuns(int totalRuns) { this.totalRuns = totalRuns; }

    public int getMaxStageReached() { return maxStageReached; }
    public void setMaxStageReached(int maxStageReached) { this.maxStageReached = maxStageReached; }

    public String getAvatarDataUrl() { return avatarDataUrl; }
    public void setAvatarDataUrl(String avatarDataUrl) { this.avatarDataUrl = avatarDataUrl; }

    public Double getLastLatitude() { return lastLatitude; }
    public void setLastLatitude(Double lastLatitude) { this.lastLatitude = lastLatitude; }

    public Double getLastLongitude() { return lastLongitude; }
    public void setLastLongitude(Double lastLongitude) { this.lastLongitude = lastLongitude; }

    public String getLastBiome() { return lastBiome; }
    public void setLastBiome(String lastBiome) { this.lastBiome = lastBiome; }

    public double getSoundVolume() { return soundVolume; }
    public void setSoundVolume(double soundVolume) { this.soundVolume = soundVolume; }

    public boolean isMusicEnabled() { return musicEnabled; }
    public void setMusicEnabled(boolean musicEnabled) { this.musicEnabled = musicEnabled; }

    public boolean isSfxEnabled() { return sfxEnabled; }
    public void setSfxEnabled(boolean sfxEnabled) { this.sfxEnabled = sfxEnabled; }

    public String getControlMode() { return controlMode; }
    public void setControlMode(String controlMode) { this.controlMode = controlMode; }

    public double getGyroSensitivity() { return gyroSensitivity; }
    public void setGyroSensitivity(double gyroSensitivity) { this.gyroSensitivity = gyroSensitivity; }

    public double getMicThreshold() { return micThreshold; }
    public void setMicThreshold(double micThreshold) { this.micThreshold = micThreshold; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }

    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }
}
