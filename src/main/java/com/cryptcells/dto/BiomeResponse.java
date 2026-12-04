package com.cryptcells.dto;

public class BiomeResponse {
    private String biomeName;
    private String buffDescription;
    private String buffCode;
    private double damageMultiplier;
    private double speedMultiplier;
    private double xpMultiplier;
    private double critBonus;
    private Double temperatureC;
    private boolean liveWeatherFetched;
    private double latitude;
    private double longitude;

    public String getBiomeName() { return biomeName; }
    public void setBiomeName(String biomeName) { this.biomeName = biomeName; }

    public String getBuffDescription() { return buffDescription; }
    public void setBuffDescription(String buffDescription) { this.buffDescription = buffDescription; }

    public String getBuffCode() { return buffCode; }
    public void setBuffCode(String buffCode) { this.buffCode = buffCode; }

    public double getDamageMultiplier() { return damageMultiplier; }
    public void setDamageMultiplier(double damageMultiplier) { this.damageMultiplier = damageMultiplier; }

    public double getSpeedMultiplier() { return speedMultiplier; }
    public void setSpeedMultiplier(double speedMultiplier) { this.speedMultiplier = speedMultiplier; }

    public double getXpMultiplier() { return xpMultiplier; }
    public void setXpMultiplier(double xpMultiplier) { this.xpMultiplier = xpMultiplier; }

    public double getCritBonus() { return critBonus; }
    public void setCritBonus(double critBonus) { this.critBonus = critBonus; }

    public Double getTemperatureC() { return temperatureC; }
    public void setTemperatureC(Double temperatureC) { this.temperatureC = temperatureC; }

    public boolean isLiveWeatherFetched() { return liveWeatherFetched; }
    public void setLiveWeatherFetched(boolean liveWeatherFetched) { this.liveWeatherFetched = liveWeatherFetched; }

    public double getLatitude() { return latitude; }
    public void setLatitude(double latitude) { this.latitude = latitude; }

    public double getLongitude() { return longitude; }
    public void setLongitude(double longitude) { this.longitude = longitude; }
}
