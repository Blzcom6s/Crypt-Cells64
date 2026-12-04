package com.cryptcells.dto;

public class RunSubmissionRequest {
    private String username;
    private long score;
    private int stageReached;
    private int coinsCollected;
    private int cellsCollected;
    private int enemiesDefeated;
    private boolean victory;
    private String causeOfDeath;
    private int durationSeconds;
    private Double latitude;
    private Double longitude;
    private String biomeName;
    private String sensorsUsed;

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
}
