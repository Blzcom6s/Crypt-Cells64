package com.cryptcells.dto;

import com.cryptcells.model.PlayerProfile;
import com.cryptcells.model.RunRecord;
import java.util.Map;

public class RunSubmissionResponse {
    private PlayerProfile profile;
    private RunRecord runRecord;
    private long xpEarned;
    private int previousLevel;
    private int newLevel;
    private boolean leveledUp;
    private String rankTitle;
    private Map<String, Object> computedAttributes;

    public PlayerProfile getProfile() { return profile; }
    public void setProfile(PlayerProfile profile) { this.profile = profile; }

    public RunRecord getRunRecord() { return runRecord; }
    public void setRunRecord(RunRecord runRecord) { this.runRecord = runRecord; }

    public long getXpEarned() { return xpEarned; }
    public void setXpEarned(long xpEarned) { this.xpEarned = xpEarned; }

    public int getPreviousLevel() { return previousLevel; }
    public void setPreviousLevel(int previousLevel) { this.previousLevel = previousLevel; }

    public int getNewLevel() { return newLevel; }
    public void setNewLevel(int newLevel) { this.newLevel = newLevel; }

    public boolean isLeveledUp() { return leveledUp; }
    public void setLeveledUp(boolean leveledUp) { this.leveledUp = leveledUp; }

    public String getRankTitle() { return rankTitle; }
    public void setRankTitle(String rankTitle) { this.rankTitle = rankTitle; }

    public Map<String, Object> getComputedAttributes() { return computedAttributes; }
    public void setComputedAttributes(Map<String, Object> computedAttributes) { this.computedAttributes = computedAttributes; }
}
