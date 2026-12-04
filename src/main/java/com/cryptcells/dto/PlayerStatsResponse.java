package com.cryptcells.dto;

import com.cryptcells.model.PlayerProfile;
import com.cryptcells.model.RunRecord;
import java.util.List;
import java.util.Map;

public class PlayerStatsResponse {
    private PlayerProfile profile;
    private String rankTitle;
    private Map<String, Object> computedAttributes;
    private double winRatePercent;
    private double avgScore;
    private List<RunRecord> recentRuns;

    public PlayerProfile getProfile() { return profile; }
    public void setProfile(PlayerProfile profile) { this.profile = profile; }

    public String getRankTitle() { return rankTitle; }
    public void setRankTitle(String rankTitle) { this.rankTitle = rankTitle; }

    public Map<String, Object> getComputedAttributes() { return computedAttributes; }
    public void setComputedAttributes(Map<String, Object> computedAttributes) { this.computedAttributes = computedAttributes; }

    public double getWinRatePercent() { return winRatePercent; }
    public void setWinRatePercent(double winRatePercent) { this.winRatePercent = winRatePercent; }

    public double getAvgScore() { return avgScore; }
    public void setAvgScore(double avgScore) { this.avgScore = avgScore; }

    public List<RunRecord> getRecentRuns() { return recentRuns; }
    public void setRecentRuns(List<RunRecord> recentRuns) { this.recentRuns = recentRuns; }
}
