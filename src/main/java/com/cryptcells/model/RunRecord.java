package com.cryptcells.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "run_records")
public class RunRecord {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 40)
    private String username;

    private long score;
    private int stageReached;
    private int coinsCollected;
    private int cellsCollected;
    private int enemiesDefeated;
    private boolean victory;
    private String causeOfDeath;
    private long xpEarned;
    private int levelAfterRun;
    private int durationSeconds;

    private Double latitude;
    private Double longitude;
    private String biomeName;
    private String sensorsUsed;

    private LocalDateTime playedAt = LocalDateTime.now();

    public RunRecord() {}

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getUsername() { return username; }
    public void setUsername(String username) { this.username = username; }

    public long getScore() { return score; }
    public void setScore(long score) { this.score = score; }

    public int getStageReached() { return stageReached; }
    public void setStageReached(int stageReached) { this.stageReached = stageReached; }

    public int getCoinsCollected() { return coinsCollected; }
    public void setCoinsCollected(int coinsCollected) { this.coinsCollected = coinsCollected; }

    public int getCellsCollected() { return cellsCollected; }
    public void setCellsCollected(int cellsCollected) { this.cellsCollected = cellsCollected; }

    public int getEnemiesDefeated() { return enemiesDefeated; }
    public void setEnemiesDefeated(int enemiesDefeated) { this.enemiesDefeated = enemiesDefeated; }

    public boolean isVictory() { return victory; }
    public void setVictory(boolean victory) { this.victory = victory; }

    public String getCauseOfDeath() { return causeOfDeath; }
    public void setCauseOfDeath(String causeOfDeath) { this.causeOfDeath = causeOfDeath; }

    public long getXpEarned() { return xpEarned; }
    public void setXpEarned(long xpEarned) { this.xpEarned = xpEarned; }

    public int getLevelAfterRun() { return levelAfterRun; }
    public void setLevelAfterRun(int levelAfterRun) { this.levelAfterRun = levelAfterRun; }

    public int getDurationSeconds() { return durationSeconds; }
    public void setDurationSeconds(int durationSeconds) { this.durationSeconds = durationSeconds; }

    public Double getLatitude() { return latitude; }
    public void setLatitude(Double latitude) { this.latitude = latitude; }

    public Double getLongitude() { return longitude; }
    public void setLongitude(Double longitude) { this.longitude = longitude; }

    public String getBiomeName() { return biomeName; }
    public void setBiomeName(String biomeName) { this.biomeName = biomeName; }

    public String getSensorsUsed() { return sensorsUsed; }
    public void setSensorsUsed(String sensorsUsed) { this.sensorsUsed = sensorsUsed; }

    public LocalDateTime getPlayedAt() { return playedAt; }
    public void setPlayedAt(LocalDateTime playedAt) { this.playedAt = playedAt; }
}
