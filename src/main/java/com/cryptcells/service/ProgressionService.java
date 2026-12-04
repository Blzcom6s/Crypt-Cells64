package com.cryptcells.service;

import com.cryptcells.dto.RunSubmissionRequest;
import com.cryptcells.model.PlayerProfile;
import org.springframework.stereotype.Service;
import java.util.LinkedHashMap;
import java.util.Map;

@Service
public class ProgressionService {

    /**
     * Curva progressiva exponencial: quanto maior o nivel, mais XP e necessario.
     * Nivel 1 -> 100 XP | Nivel 2 -> 314 XP | Nivel 3 -> 612 XP | Nivel 5 -> 1423 XP | Nivel 10 -> 4467 XP
     */
    public long calculateXpForNextLevel(int level) {
        return Math.round(100.0 * Math.pow(Math.max(1, level), 1.65));
    }

    /**
     * Calcula XP obtido em uma partida com base em moedas, celulas, abates, fase e vitoria.
     */
    public long calculateRunXp(RunSubmissionRequest req) {
        long base = (req.getCoinsCollected() * 4L)
                + (req.getCellsCollected() * 18L)
                + (req.getEnemiesDefeated() * 22L)
                + (req.getStageReached() * 35L)
                + (req.isVictory() ? 180L : 15L);
        return Math.max(15L, base);
    }

    /**
     * Aplica XP no perfil e sobe quantos niveis forem alcancados.
     */
    public int applyXp(PlayerProfile profile, long xpEarned) {
        int startLevel = profile.getLevel();
        profile.setTotalXp(profile.getTotalXp() + xpEarned);
        long xpPool = profile.getCurrentXp() + xpEarned;

        long needed = calculateXpForNextLevel(profile.getLevel());
        while (xpPool >= needed) {
            xpPool -= needed;
            profile.setLevel(profile.getLevel() + 1);
            needed = calculateXpForNextLevel(profile.getLevel());
        }

        profile.setCurrentXp(xpPool);
        profile.setXpToNextLevel(needed);
        return profile.getLevel() - startLevel;
    }

    /**
     * Atributos RPG derivados do nivel do personagem.
     */
    public Map<String, Object> computeAttributes(int level) {
        int lvl = Math.max(1, level);
        Map<String, Object> stats = new LinkedHashMap<>();
        stats.put("maxHp", 100 + (lvl - 1) * 15);
        stats.put("attackDamage", 25 + (lvl - 1) * 5);
        stats.put("critChance", Math.min(45, 8 + (lvl - 1) * 2));
        stats.put("moveSpeedBonus", Math.min(30, (lvl - 1) * 2));
        stats.put("extraLives", lvl >= 5 ? 4 : 3);
        return stats;
    }

    public String getRankTitle(int level) {
        if (level >= 15) return "Soberano Imortal";
        if (level >= 10) return "Algoz da Cripta";
        if (level >= 6)  return "Cacador de Celulas";
        if (level >= 3)  return "Sobrevivente";
        return "Prisioneiro";
    }
}
