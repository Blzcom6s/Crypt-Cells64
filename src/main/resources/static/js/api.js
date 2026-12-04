class GameApiClient {
  constructor() {
    this.baseUrl = '';
    this.online = navigator.onLine;
    this.latencyMs = null;
    this.queueKey = 'cryptcells_offline_runs';
    this.profileCacheKey = 'cryptcells_profile_cache';
  }

  async checkHealth() {
    const t0 = performance.now();
    try {
      const res = await fetch(`${this.baseUrl}/api/health`, { cache: 'no-store' });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      this.latencyMs = Math.round(performance.now() - t0);
      this.online = true;
      return { online: true, latencyMs: this.latencyMs };
    } catch {
      this.online = false;
      this.latencyMs = null;
      return { online: false, latencyMs: null };
    }
  }

  async loadPlayer(username) {
    try {
      const res = await fetch(`${this.baseUrl}/api/player/${encodeURIComponent(username)}`);
      if (!res.ok) throw new Error('Falha ao carregar jogador');
      const data = await res.json();
      localStorage.setItem(this.profileCacheKey, JSON.stringify(data));
      this.online = true;
      return data;
    } catch {
      this.online = false;
      const cached = localStorage.getItem(this.profileCacheKey);
      if (cached) return JSON.parse(cached);
      return this.buildOfflineProfile(username);
    }
  }

  buildOfflineProfile(username) {
    return {
      profile: {
        username,
        level: 1,
        currentXp: 0,
        xpToNextLevel: 100,
        bestScore: 0,
        totalKills: 0,
        totalDeaths: 0,
        totalVictories: 0,
        totalRuns: 0,
        totalCoins: 0,
        totalCells: 0,
        maxStageReached: 1,
        lastBiome: 'Celas Sombrias',
        soundVolume: 0.7,
        musicEnabled: true,
        sfxEnabled: true,
        controlMode: 'TOUCH_AND_GYRO',
        gyroSensitivity: 1.0,
        micThreshold: 0.25,
        avatarDataUrl: null
      },
      rankTitle: 'Prisioneiro',
      computedAttributes: { maxHp: 100, attackDamage: 25, critChance: 8, moveSpeedBonus: 0, extraLives: 3 }
    };
  }

  async saveSettings(username, settings) {
    try {
      const res = await fetch(`${this.baseUrl}/api/player/${encodeURIComponent(username)}/settings`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(settings)
      });
      if (!res.ok) throw new Error('Falha ao salvar configuracoes');
      this.online = true;
      return await res.json();
    } catch {
      this.online = false;
      return null;
    }
  }

  async submitRun(payload) {
    try {
      const res = await fetch(`${this.baseUrl}/api/runs`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (!res.ok) throw new Error('Falha ao enviar partida');
      const data = await res.json();
      localStorage.setItem(this.profileCacheKey, JSON.stringify({
        profile: data.profile,
        rankTitle: data.rankTitle,
        computedAttributes: data.computedAttributes
      }));
      this.online = true;
      return data;
    } catch {
      this.online = false;
      this.enqueueOfflineRun(payload);
      return this.simulateOfflineRunResult(payload);
    }
  }

  enqueueOfflineRun(payload) {
    const queue = JSON.parse(localStorage.getItem(this.queueKey) || '[]');
    queue.push(payload);
    localStorage.setItem(this.queueKey, JSON.stringify(queue));
  }

  async flushOfflineQueue() {
    const queue = JSON.parse(localStorage.getItem(this.queueKey) || '[]');
    if (queue.length === 0) return 0;
    let synced = 0;
    const remaining = [];
    for (const item of queue) {
      try {
        const res = await fetch(`${this.baseUrl}/api/runs`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(item)
        });
        if (res.ok) synced++;
        else remaining.push(item);
      } catch {
        remaining.push(item);
      }
    }
    localStorage.setItem(this.queueKey, JSON.stringify(remaining));
    return synced;
  }

  simulateOfflineRunResult(payload) {
    const xpEarned = Math.max(15, payload.coinsCollected * 4 + payload.cellsCollected * 18 + payload.enemiesDefeated * 22 + payload.stageReached * 35 + (payload.victory ? 180 : 15));
    const cached = JSON.parse(localStorage.getItem(this.profileCacheKey) || 'null') || this.buildOfflineProfile(payload.username);
    const p = cached.profile;
    const prevLvl = p.level;
    p.currentXp += xpEarned;
    while (p.currentXp >= p.xpToNextLevel) {
      p.currentXp -= p.xpToNextLevel;
      p.level += 1;
      p.xpToNextLevel = Math.round(100 * Math.pow(p.level, 1.65));
    }
    p.bestScore = Math.max(p.bestScore, payload.score);
    localStorage.setItem(this.profileCacheKey, JSON.stringify(cached));
    return {
      profile: p,
      xpEarned,
      previousLevel: prevLvl,
      newLevel: p.level,
      leveledUp: p.level > prevLvl,
      rankTitle: cached.rankTitle,
      computedAttributes: cached.computedAttributes,
      offlineSaved: true
    };
  }

  async getStats(username) {
    const res = await fetch(`${this.baseUrl}/api/stats/${encodeURIComponent(username)}`);
    if (!res.ok) throw new Error('Sem conexao');
    return await res.json();
  }

  async getLeaderboard() {
    const res = await fetch(`${this.baseUrl}/api/leaderboard`);
    if (!res.ok) throw new Error('Sem conexao');
    return await res.json();
  }

  async fetchBiome(lat, lon) {
    const res = await fetch(`${this.baseUrl}/api/biome?lat=${lat}&lon=${lon}`);
    if (!res.ok) throw new Error('Erro GPS Bioma');
    return await res.json();
  }
}

window.gameApi = new GameApiClient();
