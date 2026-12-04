package com.cryptcells.dto;

public class PlayerSettingsRequest {
    private Double soundVolume;
    private Boolean musicEnabled;
    private Boolean sfxEnabled;
    private String controlMode;
    private Double gyroSensitivity;
    private Double micThreshold;
    private String avatarDataUrl;
    private Double lastLatitude;
    private Double lastLongitude;
    private String lastBiome;

    public Double getSoundVolume() { return soundVolume; }
    public void setSoundVolume(Double soundVolume) { this.soundVolume = soundVolume; }

    public Boolean getMusicEnabled() { return musicEnabled; }
    public void setMusicEnabled(Boolean musicEnabled) { this.musicEnabled = musicEnabled; }

    public Boolean getSfxEnabled() { return sfxEnabled; }
    public void setSfxEnabled(Boolean sfxEnabled) { this.sfxEnabled = sfxEnabled; }

    public String getControlMode() { return controlMode; }
    public void setControlMode(String controlMode) { this.controlMode = controlMode; }

    public Double getGyroSensitivity() { return gyroSensitivity; }
    public void setGyroSensitivity(Double gyroSensitivity) { this.gyroSensitivity = gyroSensitivity; }

    public Double getMicThreshold() { return micThreshold; }
    public void setMicThreshold(Double micThreshold) { this.micThreshold = micThreshold; }

    public String getAvatarDataUrl() { return avatarDataUrl; }
    public void setAvatarDataUrl(String avatarDataUrl) { this.avatarDataUrl = avatarDataUrl; }

    public Double getLastLatitude() { return lastLatitude; }
    public void setLastLatitude(Double lastLatitude) { this.lastLatitude = lastLatitude; }

    public Double getLastLongitude() { return lastLongitude; }
    public void setLastLongitude(Double lastLongitude) { this.lastLongitude = lastLongitude; }

    public String getLastBiome() { return lastBiome; }
    public void setLastBiome(String lastBiome) { this.lastBiome = lastBiome; }
}
