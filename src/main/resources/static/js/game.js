(() => {
  const canvas = document.getElementById('gameCanvas');
  const ctx = canvas.getContext('2d');
  // Espaco logico 960x540 projetado no canvas 1280x720 HD para ultra nitidez dos sprites 128x128
  const W = 960, H = 540;
  const SCALE_X = canvas.width / W;
  const SCALE_Y = canvas.height / H;

  const appState = {
    mode: 'MENU', // MENU, PLAYING, PAUSED, DEAD, VICTORY, EXITED
    username: localStorage.getItem('cryptcells_username') || 'Prisioneiro',
    profile: null,
    rankTitle: 'Prisioneiro',
    attributes: { maxHp: 100, attackDamage: 25, critChance: 8, moveSpeedBonus: 0, extraLives: 3 },
    settings: {
      soundVolume: 0.7,
      musicEnabled: true,
      sfxEnabled: true,
      controlMode: 'TOUCH_AND_GYRO',
      gyroSensitivity: 1.0,
      micThreshold: 0.25
    },
    stageIndex: 0,
    stages: [],
    currentStage: null,
    runStartMs: 0,
    score: 0,
    coins: 0,
    cells: 0,
    kills: 0,
    lives: 3,
    camX: 0,
    shakeTime: 0,
    hitstopTimer: 0,
    damageFlash: 0,
    time: 0
  };

  const keys = { left: false, right: false, jump: false, atk: false, roll: false };
  const touch = { left: false, right: false, atkHeld: false };
  let portraitPromptDismissed = false;

  let player = null;
  let enemies = [];
  let projectiles = [];
  let particles = [];
  let ambientEmbers = [];
  let floatingTexts = [];
  let warCryWaves = [];

  let toastTimeout = null;
  window.showToast = (msg) => {
    const el = document.getElementById('toastBanner');
    if (!el) return;
    el.textContent = msg;
    el.classList.remove('hidden');
    clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => el.classList.add('hidden'), 2800);
  };

  function resizeViewport() {
    const vv = window.visualViewport;
    const vw = Math.floor(vv ? vv.width : window.innerWidth);
    const vh = Math.floor(vv ? vv.height : window.innerHeight);

    document.documentElement.style.setProperty('--app-height', vh + 'px');

    // Ajusta o canvas 16:9 exatamente dentro da area visivel sem cortar bordas
    const scale = Math.min(vw / W, vh / H);
    const cssW = Math.max(1, Math.floor(W * scale));
    const cssH = Math.max(1, Math.floor(H * scale));
    canvas.style.width = cssW + 'px';
    canvas.style.height = cssH + 'px';

    updateOrientationPrompt(vw, vh);
  }

  function updateOrientationPrompt(vw, vh) {
    const promptEl = document.getElementById('portraitPrompt');
    if (!promptEl) return;
    const isTouchDevice = ('ontouchstart' in window) || (navigator.maxTouchPoints > 0);
    const isPortrait = vh > vw;
    if (isTouchDevice && isPortrait && !portraitPromptDismissed) {
      promptEl.classList.remove('hidden');
    } else {
      promptEl.classList.add('hidden');
      if (!isPortrait) portraitPromptDismissed = false;
    }
  }

  async function requestLandscapeFullscreen() {
    try {
      const root = document.documentElement;
      if (!document.fullscreenElement && !document.webkitFullscreenElement) {
        if (root.requestFullscreen) {
          await root.requestFullscreen({ navigationUI: 'hide' }).catch(() => {});
        } else if (root.webkitRequestFullscreen) {
          root.webkitRequestFullscreen();
        }
      }
      if (screen.orientation && typeof screen.orientation.lock === 'function') {
        await screen.orientation.lock('landscape').catch(() => {});
      }
    } catch {
      // Alguns navegadores (ex.: iOS Safari) nao permitem lock programatico
    } finally {
      setTimeout(resizeViewport, 120);
      setTimeout(resizeViewport, 400);
    }
  }

  async function initApp() {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js').catch(() => {});
    }

    resizeViewport();
    window.addEventListener('resize', resizeViewport);
    window.addEventListener('orientationchange', () => {
      setTimeout(resizeViewport, 120);
      setTimeout(resizeViewport, 350);
    });
    if (window.visualViewport) {
      window.visualViewport.addEventListener('resize', resizeViewport);
    }

    bindUIEvents();
    bindInputEvents();

    // Brasas flutuantes atmosfericas
    ambientEmbers = Array.from({ length: 34 }, () => ({
      x: Math.random() * W,
      y: Math.random() * H,
      vx: -12 - Math.random() * 18,
      vy: -14 - Math.random() * 24,
      size: 1.5 + Math.random() * 2.4,
      phase: Math.random() * Math.PI * 2
    }));

    window.sensors.onWarCryCallback = (source) => {
      if (appState.mode === 'PLAYING') triggerWarCry(source);
    };
    window.sensors.onGyroRollCallback = () => {
      if (appState.mode === 'PLAYING' && appState.settings.controlMode !== 'TOUCH_ONLY') {
        triggerRoll();
      }
    };

    const health = await window.gameApi.checkHealth();
    updateNetworkUI(health);
    await loadPlayerProfile(appState.username);

    let lastTs = performance.now();
    function loop(ts) {
      const dt = Math.min(0.04, (ts - lastTs) / 1000);
      lastTs = ts;
      appState.time += dt;

      if (appState.mode === 'PLAYING') {
        if (appState.hitstopTimer > 0) {
          appState.hitstopTimer -= dt;
        } else {
          updateGame(dt);
        }
        renderGame();
      } else {
        renderMenuBackdrop(dt);
      }
      requestAnimationFrame(loop);
    }
    requestAnimationFrame(loop);
  }

  async function loadPlayerProfile(username) {
    appState.username = username || 'Prisioneiro';
    localStorage.setItem('cryptcells_username', appState.username);

    const data = await window.gameApi.loadPlayer(appState.username);
    appState.profile = data.profile;
    appState.rankTitle = data.rankTitle || 'Prisioneiro';
    appState.attributes = data.computedAttributes || appState.attributes;

    const p = appState.profile;
    appState.settings = {
      soundVolume: p.soundVolume ?? 0.7,
      musicEnabled: p.musicEnabled ?? true,
      sfxEnabled: p.sfxEnabled ?? true,
      controlMode: p.controlMode || 'TOUCH_AND_GYRO',
      gyroSensitivity: p.gyroSensitivity ?? 1.0,
      micThreshold: p.micThreshold ?? 0.25
    };

    window.soundEngine.applySettings(appState.settings);
    window.sensors.gyroSensitivity = appState.settings.gyroSensitivity;
    window.sensors.micThreshold = appState.settings.micThreshold;

    if (p.avatarDataUrl) window.sensors.applyAvatarToUI(p.avatarDataUrl);
    if (p.lastBiome) window.sensors.biome.biomeName = p.lastBiome;

    syncMenuSummaryUI();
    syncSettingsFormUI();
    window.sensors.updatePills();
  }

  function updateNetworkUI(health) {
    window.sensors.netOnline = health.online;
    window.sensors.updatePills();
    const sum = document.getElementById('menuSensorSummary');
    const netText = document.getElementById('netStatusText');
    if (health.online) {
      if (sum) sum.textContent = `🌐 Spring Boot Online (${health.latencyMs} ms) • Banco H2 sincronizado`;
      if (netText) netText.textContent = `✅ Servidor Spring Boot ONLINE (${health.latencyMs} ms)`;
    } else {
      if (sum) sum.textContent = '⚠️ Modo Offline local (sincroniza ao reconectar)';
      if (netText) netText.textContent = '⚠️ Sem conexão com o servidor — fila offline ativa';
    }
  }

  function syncMenuSummaryUI() {
    const p = appState.profile;
    if (!p) return;
    document.getElementById('menuPlayerName').textContent = p.username;
    document.getElementById('menuRankTitle').textContent = appState.rankTitle;
    document.getElementById('menuLevelText').textContent = `Nível ${p.level}`;
    document.getElementById('menuXpText').textContent = `${p.currentXp} / ${p.xpToNextLevel} XP`;
    document.getElementById('menuBestScore').textContent = `Recorde: ${p.bestScore}`;
  }

  function syncSettingsFormUI() {
    document.getElementById('setUsername').value = appState.username;
    document.getElementById('setControlMode').value = appState.settings.controlMode;
    document.getElementById('setVolume').value = appState.settings.soundVolume;
    document.getElementById('lblVol').textContent = Math.round(appState.settings.soundVolume * 100) + '%';
    document.getElementById('setMusic').checked = appState.settings.musicEnabled;
    document.getElementById('setSfx').checked = appState.settings.sfxEnabled;
    document.getElementById('setGyroSens').value = appState.settings.gyroSensitivity;
    document.getElementById('lblGyroSens').textContent = appState.settings.gyroSensitivity.toFixed(1) + 'x';
    document.getElementById('setMicThresh').value = appState.settings.micThreshold;
    document.getElementById('lblMicThresh').textContent = Math.round(appState.settings.micThreshold * 100) + '%';
    const line = document.getElementById('modalMicThreshLine');
    if (line) line.style.left = Math.round(appState.settings.micThreshold * 100) + '%';
  }

  function startNewRun() {
    window.soundEngine.ensureContext();
    if (('ontouchstart' in window) || (navigator.maxTouchPoints > 0)) {
      requestLandscapeFullscreen();
    }
    appState.stages = window.createStages();
    appState.stageIndex = 0;
    appState.score = 0;
    appState.coins = 0;
    appState.cells = 0;
    appState.kills = 0;
    appState.lives = appState.attributes.extraLives || 3;
    appState.damageFlash = 0;
    appState.hitstopTimer = 0;
    appState.runStartMs = Date.now();

    hideAllScreens();
    document.getElementById('hud').classList.remove('hidden');
    loadStage(0, true);
    appState.mode = 'PLAYING';
    window.soundEngine.startBgm(0);
    window.showToast(`🔥 ${appState.currentStage.name}`);
  }

  function loadStage(index, fullHeal = false) {
    appState.stageIndex = index;
    const raw = appState.stages[index];
    appState.currentStage = raw;

    raw.platforms.forEach((pl) => {
      pl.baseX = pl.x;
      pl.baseY = pl.y;
      pl.vx = 0;
      pl.vy = 0;
    });

    const maxHp = appState.attributes.maxHp || 100;
    const prevHp = player ? Math.min(maxHp, player.hp + 35) : maxHp;

    player = {
      x: raw.spawn.x,
      y: raw.spawn.y,
      w: 32,
      h: 46,
      vx: 0,
      vy: 0,
      facing: 1,
      onGround: false,
      jumpsLeft: 2,
      hp: fullHeal ? maxHp : prevHp,
      maxHp: maxHp,
      invulnTimer: 0,
      atkTimer: 0,
      atkCooldown: 0,
      atkHitSet: new Set(),
      rollTimer: 0,
      rollCooldown: 0,
      warCryCooldown: 0,
      scarf: Array.from({ length: 10 }, () => ({ x: raw.spawn.x, y: raw.spawn.y + 15 })),
      afterimages: []
    };

    enemies = raw.enemies.map((e, idx) => ({
      ...e,
      id: idx,
      w: e.type === 'BOSS' ? 76 : (e.type === 'KNIGHT' ? 44 : (e.type === 'RAT' ? 40 : 38)),
      h: e.type === 'BOSS' ? 88 : (e.type === 'KNIGHT' ? 54 : (e.type === 'RAT' ? 28 : 48)),
      maxHp: e.hp,
      dir: -1,
      alive: true,
      stunTimer: 0,
      hurtTimer: 0,
      shootCooldown: 1.5 + Math.random(),
      baseY: e.y
    }));

    projectiles = [];
    particles = [];
    floatingTexts = [];
    warCryWaves = [];
    appState.camX = 0;

    document.getElementById('hudStageName').textContent = raw.name;
    document.getElementById('hudBiomeTag').textContent = `🌍 ${window.sensors.biome.biomeName}`;
    updateHud();
  }

  function triggerJump() {
    if (!player || appState.mode !== 'PLAYING') return;
    if (player.jumpsLeft > 0) {
      const isDouble = !player.onGround;
      player.vy = isDouble ? -520 : -570;
      player.onGround = false;
      player.jumpsLeft--;
      window.soundEngine.playJump(isDouble);
      spawnParticles(player.x + player.w / 2, player.y + player.h, isDouble ? '#2de2e6' : '#cbd5e1', 12);
    }
  }

  function triggerAttack() {
    if (!player || appState.mode !== 'PLAYING') return;
    if (player.atkCooldown > 0) return;
    player.atkTimer = 0.22;
    player.atkCooldown = 0.34;
    player.atkHitSet.clear();
    window.soundEngine.playSlash();
  }

  function triggerRoll() {
    if (!player || appState.mode !== 'PLAYING') return;
    if (player.rollCooldown > 0) return;
    player.rollTimer = 0.28;
    player.rollCooldown = 0.75;
    player.invulnTimer = Math.max(player.invulnTimer, 0.32);
    window.soundEngine.playRoll();
    spawnParticles(player.x + player.w / 2, player.y + player.h, '#2de2e6', 14);
  }

  function triggerWarCry(source = 'BOTAO') {
    if (!player || appState.mode !== 'PLAYING') return;
    if (player.warCryCooldown > 0) return;
    player.warCryCooldown = 4.0;
    appState.shakeTime = 0.28;
    window.soundEngine.playWarCry();

    const cx = player.x + player.w / 2;
    const cy = player.y + player.h / 2;
    warCryWaves.push({ x: cx, y: cy, radius: 18, maxRadius: 230, alpha: 1 });
    warCryWaves.push({ x: cx, y: cy, radius: 6, maxRadius: 175, alpha: 0.8 });
    window.showToast(source === 'MICROFONE' ? '🎤 GRITO DE GUERRA (MICROFONE)!' : '📢 GRITO DE GUERRA!');

    const baseDmg = Math.round((appState.attributes.attackDamage || 25) * 0.9 * (window.sensors.biome.damageMultiplier || 1));
    enemies.forEach((en) => {
      if (!en.alive) return;
      const dist = Math.hypot((en.x + en.w / 2) - cx, (en.y + en.h / 2) - cy);
      if (dist <= 230) {
        damageEnemy(en, baseDmg, true, cx);
        en.stunTimer = 1.7;
      }
    });
  }

  function updateGame(dt) {
    const st = appState.currentStage;
    if (!st || !player) return;

    if (appState.shakeTime > 0) appState.shakeTime -= dt;
    if (appState.damageFlash > 0) appState.damageFlash = Math.max(0, appState.damageFlash - dt * 2.4);

    // Brasas atmosfericas
    ambientEmbers.forEach((em) => {
      em.x += em.vx * dt;
      em.y += em.vy * dt;
      if (em.y < -10) { em.y = H + 10; em.x = Math.random() * W; }
      if (em.x < -10) em.x = W + 10;
    });

    // Plataformas moveis
    st.platforms.forEach((pl) => {
      if (!pl.moving) return;
      const prevX = pl.x, prevY = pl.y;
      if (pl.axis === 'x') pl.x = pl.baseX + Math.sin(appState.time * pl.speed) * pl.range;
      else pl.y = pl.baseY + Math.sin(appState.time * pl.speed) * pl.range;
      pl.vx = (pl.x - prevX) / dt;
      pl.vy = (pl.y - prevY) / dt;
    });

    // Movimento horizontal
    let moveAxis = 0;
    if (keys.left || touch.left) moveAxis -= 1;
    if (keys.right || touch.right) moveAxis += 1;
    if (moveAxis === 0 && appState.settings.controlMode !== 'TOUCH_ONLY') {
      moveAxis = window.sensors.getGyroMoveAxis();
    }

    const speedBonus = 1 + (appState.attributes.moveSpeedBonus || 0) / 100;
    const biomeSpeed = window.sensors.biome.speedMultiplier || 1.0;
    const baseSpeed = 275 * speedBonus * biomeSpeed;

    if (player.rollTimer > 0) {
      player.rollTimer -= dt;
      player.vx = player.facing * 490;
      player.afterimages.push({ x: player.x, y: player.y, facing: player.facing, alpha: 0.6 });
    } else {
      player.vx = moveAxis * baseSpeed;
      if (Math.abs(moveAxis) > 0.15) player.facing = moveAxis > 0 ? 1 : -1;
    }

    if (player.invulnTimer > 0) player.invulnTimer -= dt;
    if (player.atkTimer > 0) player.atkTimer -= dt;
    if (player.atkCooldown > 0) player.atkCooldown -= dt;
    if (player.rollCooldown > 0) player.rollCooldown -= dt;
    if (player.warCryCooldown > 0) player.warCryCooldown -= dt;

    if (touch.atkHeld && player.atkCooldown <= 0) {
      triggerAttack();
    }

    // Faisca sutil saindo da cabeca em chamas do Prisioneiro
    if (Math.random() < 0.35) {
      const lvl = appState.profile ? appState.profile.level : 1;
      const flameCol = lvl >= 6 ? '#f5c542' : (lvl >= 3 ? '#ff3b6b' : '#2de2e6');
      particles.push({
        x: player.x + player.w / 2 + (Math.random() - 0.5) * 10,
        y: player.y + 4,
        vx: -player.vx * 0.15 + (Math.random() - 0.5) * 28,
        vy: -45 - Math.random() * 55,
        color: flameCol,
        size: 3,
        life: 0.3 + Math.random() * 0.25,
        noGravity: true
      });
    }

    // Gravidade e colisoes
    player.vy += 1500 * dt;
    if (player.vy > 860) player.vy = 860;

    player.x += player.vx * dt;
    if (player.x < 0) player.x = 0;
    if (player.x + player.w > st.width) player.x = st.width - player.w;

    const prevBottom = player.y + player.h;
    player.y += player.vy * dt;
    player.onGround = false;

    for (const pl of st.platforms) {
      if (player.x + player.w > pl.x + 2 && player.x < pl.x + pl.w - 2) {
        if (player.vy >= 0 && prevBottom <= pl.y + 16 && player.y + player.h >= pl.y) {
          player.y = pl.y - player.h;
          player.vy = 0;
          player.onGround = true;
          player.jumpsLeft = 2;
          if (pl.moving) player.x += pl.vx * dt;
        }
      }
    }

    if (player.y > H + 90) {
      hurtPlayer(999, 'Caiu no abismo da masmorra');
      return;
    }

    // Fisica do cachecol Dead Cells (10 segmentos)
    player.scarf[0].x = player.x + (player.facing > 0 ? 7 : player.w - 7);
    player.scarf[0].y = player.y + 17;
    for (let i = 1; i < player.scarf.length; i++) {
      const prev = player.scarf[i - 1];
      const cur = player.scarf[i];
      cur.x += ((prev.x - player.facing * 5.2) - cur.x) * 0.45;
      cur.y += (prev.y + Math.sin(appState.time * 14 + i * 0.8) * 1.5 - cur.y) * 0.45;
    }
    player.afterimages.forEach((a) => (a.alpha -= dt * 2.6));
    player.afterimages = player.afterimages.filter((a) => a.alpha > 0);

    // Armadilhas
    for (const hz of st.hazards) {
      if (aabb(player, hz)) {
        const cause = hz.type === 'ACID' ? 'Dissolvido no ácido dos Esgotos Tóxicos' : 'Empalado em armadilha de espinhos';
        hurtPlayer(hz.type === 'ACID' ? 45 : 22, cause);
        if (appState.mode !== 'PLAYING') return;
        player.vy = -380;
      }
    }

    // Coletaveis
    st.coins = st.coins.filter((c) => {
      if (Math.hypot((player.x + player.w / 2) - c.x, (player.y + player.h / 2) - c.y) < 30) {
        appState.coins++;
        appState.score += 50;
        window.soundEngine.playCoin();
        spawnParticles(c.x, c.y, '#f5c542', 10);
        addFloatingText(c.x, c.y - 12, '+50', '#f5c542');
        return false;
      }
      return true;
    });

    st.cells = st.cells.filter((c) => {
      if (Math.hypot((player.x + player.w / 2) - c.x, (player.y + player.h / 2) - c.y) < 32) {
        appState.cells++;
        appState.score += 120;
        window.soundEngine.playCell();
        spawnParticles(c.x, c.y, '#2de2e6', 16);
        addFloatingText(c.x, c.y - 14, '+1 CÉLULA', '#2de2e6');
        return false;
      }
      return true;
    });

    st.potions = st.potions.filter((pot) => {
      if (Math.hypot((player.x + player.w / 2) - pot.x, (player.y + player.h / 2) - pot.y) < 32) {
        player.hp = Math.min(player.maxHp, player.hp + Math.round(player.maxHp * 0.45));
        window.soundEngine.playCell();
        spawnParticles(pot.x, pot.y, '#38e59d', 16);
        addFloatingText(pot.x, pot.y - 14, '+HP', '#38e59d');
        return false;
      }
      return true;
    });

    // Hitbox da espada
    if (player.atkTimer > 0) {
      const slashBox = {
        x: player.facing > 0 ? player.x + player.w - 4 : player.x - 58,
        y: player.y - 8,
        w: 62,
        h: player.h + 12
      };
      enemies.forEach((en) => {
        if (!en.alive || player.atkHitSet.has(en.id)) return;
        if (aabb(slashBox, en)) {
          player.atkHitSet.add(en.id);
          const critRoll = Math.random() * 100;
          const totalCrit = (appState.attributes.critChance || 8) + (window.sensors.biome.critBonus || 0);
          const stealthCrit = window.sensors.camActive && window.sensors.ambientLight < 0.35 ? 12 : 0;
          const isCrit = critRoll < (totalCrit + stealthCrit);
          const dmg = Math.round((appState.attributes.attackDamage || 25) * (window.sensors.biome.damageMultiplier || 1) * (isCrit ? 1.75 : 1));
          damageEnemy(en, dmg, isCrit, player.x + player.w / 2);
        }
      });
    }

    // IA Inimigos
    let bossRef = null;
    enemies.forEach((en) => {
      if (!en.alive) return;
      if (en.type === 'BOSS') bossRef = en;
      if (en.hurtTimer > 0) en.hurtTimer -= dt;
      if (en.stunTimer > 0) {
        en.stunTimer -= dt;
        return;
      }

      if (en.type === 'BAT') {
        en.x += en.dir * en.speed * dt;
        en.y = en.baseY + Math.sin(appState.time * 4.5 + en.id) * 32;
        if (en.x < en.minX) en.dir = 1;
        if (en.x > en.maxX) en.dir = -1;
      } else {
        if (en.type === 'BOSS' && Math.abs(player.x - en.x) < 480) {
          en.dir = player.x < en.x ? -1 : 1;
        }
        en.x += en.dir * en.speed * dt;
        if (en.x < en.minX) { en.x = en.minX; en.dir = 1; }
        if (en.x > en.maxX) { en.x = en.maxX; en.dir = -1; }
      }

      if ((en.type === 'ARCHER' || en.type === 'BOSS') && Math.abs(player.x - en.x) < 460) {
        en.shootCooldown -= dt;
        if (en.shootCooldown <= 0) {
          en.shootCooldown = en.type === 'BOSS' ? 1.8 : 2.35;
          const dir = player.x < en.x ? -1 : 1;
          projectiles.push({
            x: en.x + en.w / 2,
            y: en.y + en.h * 0.44,
            vx: dir * (en.type === 'BOSS' ? 320 : 255),
            vy: 0,
            r: en.type === 'BOSS' ? 10 : 6,
            dmg: en.dmg,
            color: en.type === 'BOSS' ? '#ff2e63' : '#f5c542'
          });
        }
      }

      if (aabb(player, en)) {
        const stomping = player.vy > 80 && (player.y + player.h - player.vy * dt) <= en.y + 20;
        if (stomping) {
          player.vy = -440;
          player.jumpsLeft = 1;
          const stompDmg = Math.round((appState.attributes.attackDamage || 25) * 1.15);
          damageEnemy(en, stompDmg, true, player.x);
        } else {
          const names = {
            ZOMBIE: 'Zumbi das Celas',
            ARCHER: 'Arqueiro Esqueleto',
            RAT: 'Rato Mutante',
            BAT: 'Morcego de Sangue',
            KNIGHT: 'Cavaleiro Sombrio',
            BOSS: 'Guardião da Cripta'
          };
          hurtPlayer(en.dmg, `Derrotado por ${names[en.type] || 'Inimigo'}`);
        }
      }
    });

    const bossBar = document.getElementById('bossBarContainer');
    if (bossRef && Math.abs(player.x - bossRef.x) < 620) {
      bossBar.classList.remove('hidden');
      document.getElementById('bossHpBar').style.width = Math.max(0, (bossRef.hp / bossRef.maxHp) * 100) + '%';
    } else {
      bossBar.classList.add('hidden');
    }

    projectiles = projectiles.filter((pr) => {
      pr.x += pr.vx * dt;
      pr.y += pr.vy * dt;
      if (Math.abs(pr.x - player.x) > 720) return false;
      const box = { x: pr.x - pr.r, y: pr.y - pr.r, w: pr.r * 2, h: pr.r * 2 };
      if (aabb(player, box)) {
        hurtPlayer(pr.dmg, 'Atingido por projétil sombrio');
        return false;
      }
      return true;
    });

    particles.forEach((pt) => {
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      if (!pt.noGravity) pt.vy += 470 * dt;
      pt.life -= dt;
    });
    particles = particles.filter((pt) => pt.life > 0);

    floatingTexts.forEach((ft) => { ft.y -= 44 * dt; ft.life -= dt; });
    floatingTexts = floatingTexts.filter((ft) => ft.life > 0);

    warCryWaves.forEach((w) => { w.radius += 580 * dt; w.alpha = Math.max(0, 1 - w.radius / w.maxRadius); });
    warCryWaves = warCryWaves.filter((w) => w.alpha > 0);

    const portal = st.portal;
    const bossAlive = enemies.some((e) => e.type === 'BOSS' && e.alive);
    if (aabb(player, portal)) {
      if (portal.lockedUntilBossDead && bossAlive) {
        window.showToast('⚔️ Derrote o Guardião da Cripta para abrir o Portal!');
      } else {
        advanceStage();
        return;
      }
    }

    const targetCam = Math.max(0, Math.min(st.width - W, player.x - W * 0.36));
    appState.camX += (targetCam - appState.camX) * Math.min(1, dt * 8);

    updateHud();
  }

  function damageEnemy(en, dmg, isCrit, srcX) {
    en.hp -= dmg;
    en.hurtTimer = 0.16;
    en.x += (en.x > srcX ? 16 : -16);
    appState.shakeTime = isCrit ? 0.16 : 0.08;
    if (isCrit) appState.hitstopTimer = 0.042; // Hitstop estilo Dead Cells!
    window.soundEngine.playHit(isCrit);
    spawnParticles(en.x + en.w / 2, en.y + en.h / 2, isCrit ? '#f5c542' : '#ff4769', isCrit ? 18 : 10);
    addFloatingText(en.x + en.w / 2, en.y - 10, isCrit ? `CRIT ${dmg}!` : `${dmg}`, isCrit ? '#f5c542' : '#ffffff');

    if (en.hp <= 0) {
      en.alive = false;
      appState.kills++;
      appState.hitstopTimer = 0.055;
      const pts = en.type === 'BOSS' ? 1200 : (en.type === 'KNIGHT' ? 300 : 150);
      appState.score += pts;
      appState.cells += en.type === 'BOSS' ? 5 : 1;
      spawnParticles(en.x + en.w / 2, en.y + en.h / 2, '#2de2e6', en.type === 'BOSS' ? 48 : 22);
      addFloatingText(en.x, en.y - 18, `+${pts}`, '#2de2e6');
      if (en.type === 'BOSS') {
        window.soundEngine.playStageClear();
        window.showToast('🏆 GUARDIÃO DERROTADO! Entre no Portal!');
      }
    }
  }

  function hurtPlayer(dmg, cause) {
    if (!player || player.invulnTimer > 0 || appState.mode !== 'PLAYING') return;
    player.hp -= dmg;
    player.invulnTimer = 1.05;
    appState.shakeTime = 0.24;
    appState.damageFlash = 1.0;
    window.soundEngine.playHurt();
    spawnParticles(player.x + player.w / 2, player.y + player.h / 2, '#ff3355', 18);
    addFloatingText(player.x, player.y - 14, `-${dmg}`, '#ff4769');

    if (player.hp <= 0) {
      appState.lives--;
      if (appState.lives > 0) {
        player.hp = player.maxHp;
        player.x = appState.currentStage.spawn.x;
        player.y = appState.currentStage.spawn.y;
        player.vx = 0;
        player.vy = 0;
        window.showToast(`💔 Vida perdida! Restam ${appState.lives} vida(s).`);
      } else {
        finishRun(false, cause);
      }
    }
    updateHud();
  }

  function advanceStage() {
    window.soundEngine.playStageClear();
    appState.score += 500;
    if (appState.stageIndex + 1 < appState.stages.length) {
      loadStage(appState.stageIndex + 1, false);
      window.soundEngine.startBgm(appState.stageIndex);
      window.showToast(`✨ ${appState.currentStage.name}`);
    } else {
      finishRun(true, 'Conquistou a Torre do Relógio Carmesim!');
    }
  }

  async function finishRun(victory, cause) {
    appState.mode = victory ? 'VICTORY' : 'DEAD';
    window.soundEngine.stopBgm();
    if (victory) window.soundEngine.playLevelUp();
    else window.soundEngine.playDeath();

    const durationSec = Math.max(1, Math.round((Date.now() - appState.runStartMs) / 1000));
    const payload = {
      username: appState.username,
      score: appState.score,
      stageReached: appState.stageIndex + 1,
      coinsCollected: appState.coins,
      cellsCollected: appState.cells,
      enemiesDefeated: appState.kills,
      victory,
      causeOfDeath: cause,
      durationSeconds: durationSec,
      latitude: window.sensors.latitude,
      longitude: window.sensors.longitude,
      biomeName: window.sensors.biome.biomeName,
      sensorsUsed: window.sensors.getActiveSensorsList()
    };

    const result = await window.gameApi.submitRun(payload);
    if (result && result.profile) {
      appState.profile = result.profile;
      appState.rankTitle = result.rankTitle || appState.rankTitle;
      appState.attributes = result.computedAttributes || appState.attributes;
      syncMenuSummaryUI();
    }

    const titleEl = document.getElementById('deathMainTitle');
    titleEl.textContent = victory ? '🏆 VITÓRIA NA CRIPTA!' : 'VOCÊ MORREU';
    titleEl.classList.toggle('victory', victory);

    document.getElementById('deathCauseText').textContent = cause;
    document.getElementById('dStage').textContent = `${appState.stageIndex + 1} / 3`;
    document.getElementById('dScore').textContent = appState.score;
    document.getElementById('dLoot').textContent = `${appState.coins} 🪙 / ${appState.cells} 💠`;
    document.getElementById('dKills').textContent = appState.kills;

    const p = result.profile || appState.profile;
    document.getElementById('dXpGainText').textContent = `+${result.xpEarned || 0} XP OBTIDO`;
    const lvlBadge = document.getElementById('dLevelUpBadge');
    if (result.leveledUp) {
      lvlBadge.textContent = `⬆️ SUBIU PARA O NÍVEL ${result.newLevel}!`;
      lvlBadge.classList.remove('hidden');
      window.soundEngine.playLevelUp();
    } else {
      lvlBadge.classList.add('hidden');
    }

    const xpPct = Math.min(100, Math.round((p.currentXp / Math.max(1, p.xpToNextLevel)) * 100));
    document.getElementById('dXpBar').style.width = xpPct + '%';
    document.getElementById('dXpLabel').textContent = `Nível ${p.level} (${p.currentXp} / ${p.xpToNextLevel} XP)`;

    document.getElementById('hud').classList.add('hidden');
    document.getElementById('screenDeath').classList.remove('hidden');
  }

  // =========================================================================
  // RENDERIZACAO HD 1280x720 + SPRITES 128x128 + ILUMINACAO VOLUMETRICA
  // =========================================================================
  function renderMenuBackdrop(dt) {
    ctx.save();
    ctx.scale(SCALE_X, SCALE_Y);
    window.textureForge.drawParallaxBackground(ctx, appState.time * 36, 0, appState.time, 0.45);
    ambientEmbers.forEach((em) => {
      em.x += em.vx * dt;
      em.y += em.vy * dt;
      if (em.y < -10) { em.y = H + 10; em.x = Math.random() * W; }
      if (em.x < -10) em.x = W + 10;
      ctx.fillStyle = `rgba(45, 226, 230, ${(0.35 + Math.sin(appState.time * 4 + em.phase) * 0.25).toFixed(2)})`;
      ctx.fillRect(em.x, em.y, em.size, em.size);
    });
    window.textureForge.drawPostProcessing(ctx, 0, 0.45);
    ctx.restore();
  }

  function renderGame() {
    const st = appState.currentStage;
    const theme = window.textureForge.getStageTheme(appState.stageIndex);

    ctx.save();
    ctx.scale(SCALE_X, SCALE_Y);
    ctx.imageSmoothingEnabled = false;

    if (appState.shakeTime > 0) {
      ctx.translate((Math.random() - 0.5) * 9, (Math.random() - 0.5) * 9);
    }

    // 1. Cenario Parallax 5 camadas
    window.textureForge.drawParallaxBackground(ctx, appState.camX, appState.stageIndex, appState.time, window.sensors.ambientLight);

    // Brasas flutuando na tela
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ambientEmbers.forEach((em) => {
      ctx.fillStyle = theme.torchMid;
      ctx.globalAlpha = 0.28 + Math.sin(appState.time * 5 + em.phase) * 0.2;
      ctx.fillRect(em.x, em.y, em.size, em.size);
    });
    ctx.restore();

    ctx.save();
    ctx.translate(-Math.round(appState.camX), 0);

    // 2. Plataformas 128x128 texturizadas
    st.platforms.forEach((pl) => window.textureForge.drawPlatform(ctx, pl, appState.stageIndex, appState.time));

    // 3. Armadilhas HD (Espinhos forjados + Acido borbulhante com nevoa)
    st.hazards.forEach((hz) => {
      if (hz.type === 'ACID') {
        const aGrad = ctx.createLinearGradient(0, hz.y, 0, hz.y + hz.h);
        aGrad.addColorStop(0, '#7dff42');
        aGrad.addColorStop(0.25, '#2ad959');
        aGrad.addColorStop(1, '#0b4a26');
        ctx.fillStyle = aGrad;
        ctx.fillRect(hz.x, hz.y, hz.w, hz.h);
        // Brilho de superficie e bolhas
        ctx.fillStyle = '#d9ff99';
        for (let bx = hz.x + 6; bx < hz.x + hz.w - 10; bx += 22) {
          const wave = Math.sin(appState.time * 6 + bx * 0.08) * 3;
          ctx.fillRect(bx, hz.y + 2 + wave, 12, 3);
          const bubbleY = hz.y - ((appState.time * 24 + bx) % 18);
          ctx.globalAlpha = 0.6;
          ctx.beginPath(); ctx.arc(bx + 6, bubbleY, 2.5, 0, Math.PI * 2); ctx.fill();
          ctx.globalAlpha = 1;
        }
      } else {
        const count = Math.max(2, Math.floor(hz.w / 14));
        const sw = hz.w / count;
        for (let i = 0; i < count; i++) {
          const sx = hz.x + i * sw;
          ctx.fillStyle = '#64748b';
          ctx.beginPath();
          ctx.moveTo(sx, hz.y + hz.h); ctx.lineTo(sx + sw / 2, hz.y); ctx.lineTo(sx + sw, hz.y + hz.h); ctx.fill();
          // Face iluminada do aco
          ctx.fillStyle = '#e2e8f0';
          ctx.beginPath();
          ctx.moveTo(sx + 1, hz.y + hz.h); ctx.lineTo(sx + sw / 2, hz.y); ctx.lineTo(sx + sw / 2, hz.y + hz.h); ctx.fill();
          // Ponta carmesim
          ctx.fillStyle = '#e94560';
          ctx.fillRect(sx + sw / 2 - 1.5, hz.y + 1, 3, 5);
        }
      }
    });

    // 4. Portal Dimensional Runico em Arco de Pedra
    drawPortalHD(st.portal, theme);

    // 5. Coletaveis HD (Moedas 3D, Celulas pulsantes, Pocoes de vidro)
    st.coins.forEach((c) => {
      const bob = Math.sin(appState.time * 6 + c.x) * 4;
      const spinW = Math.max(2.5, Math.abs(Math.cos(appState.time * 5 + c.x)) * 9);
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const cg = ctx.createRadialGradient(c.x, c.y + bob, 2, c.x, c.y + bob, 16);
      cg.addColorStop(0, 'rgba(245,197,66,0.45)');
      cg.addColorStop(1, 'rgba(245,197,66,0)');
      ctx.fillStyle = cg;
      ctx.beginPath(); ctx.arc(c.x, c.y + bob, 16, 0, Math.PI * 2); ctx.fill();
      ctx.restore();

      ctx.fillStyle = '#d99b1e';
      ctx.beginPath(); ctx.ellipse(c.x, c.y + bob, spinW + 1, 10, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ffe066';
      ctx.beginPath(); ctx.ellipse(c.x, c.y + bob, spinW * 0.72, 7.5, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(c.x - 1, c.y + bob - 5, 2, 4);
    });

    st.cells.forEach((c) => {
      const bob = Math.cos(appState.time * 5 + c.x) * 5;
      const cy = c.y + bob;
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const glow = ctx.createRadialGradient(c.x, cy, 2, c.x, cy, 22);
      glow.addColorStop(0, '#ffffff');
      glow.addColorStop(0.35, 'rgba(45, 226, 230, 0.85)');
      glow.addColorStop(1, 'rgba(45, 226, 230, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath(); ctx.arc(c.x, cy, 22, 0, Math.PI * 2); ctx.fill();
      ctx.restore();

      // Anel orbital estilo Dead Cells
      ctx.strokeStyle = '#99f6ff';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.ellipse(c.x, cy, 13, 5, appState.time * 3 + c.x, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.arc(c.x, cy, 5, 0, Math.PI * 2); ctx.fill();
    });

    st.potions.forEach((pot) => {
      const bob = Math.sin(appState.time * 4 + pot.x) * 2.5;
      const py = pot.y + bob;
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const pg = ctx.createRadialGradient(pot.x, py, 2, pot.x, py, 20);
      pg.addColorStop(0, 'rgba(56,229,157,0.55)');
      pg.addColorStop(1, 'rgba(56,229,157,0)');
      ctx.fillStyle = pg;
      ctx.beginPath(); ctx.arc(pot.x, py, 20, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      // Frasco de vidro
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(pot.x - 4, py - 14, 8, 6);
      ctx.fillStyle = '#92400e';
      ctx.fillRect(pot.x - 3, py - 17, 6, 4);
      ctx.fillStyle = '#10b981';
      ctx.beginPath(); ctx.arc(pot.x, py, 10, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#6ee7b7';
      ctx.beginPath(); ctx.arc(pot.x - 3, py - 3, 3.5, 0, Math.PI * 2); ctx.fill();
    });

    // 6. Inimigos em Sprites 128x128
    enemies.forEach((en) => {
      if (!en.alive) return;
      drawEnemy128(en);
    });

    // 7. Projeteis com rastro luminoso
    projectiles.forEach((pr) => {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const pg = ctx.createRadialGradient(pr.x, pr.y, 1, pr.x, pr.y, pr.r * 2.4);
      pg.addColorStop(0, '#ffffff');
      pg.addColorStop(0.45, pr.color);
      pg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = pg;
      ctx.beginPath(); ctx.arc(pr.x, pr.y, pr.r * 2.4, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.arc(pr.x, pr.y, pr.r * 0.55, 0, Math.PI * 2); ctx.fill();
    });

    // 8. Ondas do Grito de Guerra
    warCryWaves.forEach((w) => {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = w.alpha;
      ctx.strokeStyle = '#f5c542';
      ctx.lineWidth = 7;
      ctx.beginPath(); ctx.arc(w.x, w.y, w.radius, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(w.x, w.y, w.radius * 0.92, 0, Math.PI * 2); ctx.stroke();
      ctx.restore();
    });

    // 9. Jogador (Prisioneiro HD 128x128)
    drawPlayer128();

    // 10. Particulas luminosas e textos flutuantes com contorno
    particles.forEach((pt) => {
      ctx.globalAlpha = Math.max(0, Math.min(1, pt.life * 2.2));
      ctx.fillStyle = pt.color;
      const sz = pt.size || 4;
      ctx.fillRect(pt.x, pt.y, sz, sz);
    });
    ctx.globalAlpha = 1;

    ctx.font = '900 14px "Segoe UI", monospace';
    ctx.textAlign = 'center';
    floatingTexts.forEach((ft) => {
      ctx.globalAlpha = Math.max(0, Math.min(1, ft.life * 1.4));
      ctx.lineWidth = 3;
      ctx.strokeStyle = '#070911';
      ctx.strokeText(ft.text, ft.x, ft.y);
      ctx.fillStyle = ft.color;
      ctx.fillText(ft.text, ft.x, ft.y);
    });
    ctx.globalAlpha = 1;
    ctx.textAlign = 'left';

    ctx.restore(); // sai do translate camera

    // 11. Pos-processamento (Vinheta gotica + Penumbra da camera + Flash de dano)
    window.textureForge.drawPostProcessing(ctx, appState.damageFlash, window.sensors.ambientLight);

    ctx.restore(); // sai do scale HD
  }

  function drawPortalHD(pt, theme) {
    const bossAlive = enemies.some((e) => e.type === 'BOSS' && e.alive);
    const locked = pt.lockedUntilBossDead && bossAlive;
    const pCol = locked ? '#64748b' : theme.trim;
    const cx = pt.x + pt.w / 2;
    const cy = pt.y + pt.h / 2;

    // Arco de pedra esculpido
    ctx.fillStyle = '#1b2236';
    ctx.fillRect(pt.x - 8, pt.y - 6, pt.w + 16, pt.h + 6);
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 3;
    ctx.strokeRect(pt.x - 8, pt.y - 6, pt.w + 16, pt.h + 6);

    // Vortice luminoso interno
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const grad = ctx.createRadialGradient(cx, cy, 4, cx, cy, 52);
    grad.addColorStop(0, '#ffffff');
    grad.addColorStop(0.45, pCol);
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(pt.x, pt.y, pt.w, pt.h);

    // Aneis giratorios no portal
    if (!locked) {
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.globalAlpha = 0.65;
      ctx.beginPath();
      ctx.ellipse(cx, cy, 18, 36, Math.sin(appState.time * 3) * 0.25, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawPlayer128() {
    if (!player) return;

    const lvl = appState.profile ? appState.profile.level : 1;
    const flameMain = lvl >= 6 ? '#f5c542' : (lvl >= 3 ? '#ff3b6b' : '#2de2e6');
    const flameHot = lvl >= 6 ? '#fff7c2' : (lvl >= 3 ? '#ffc2d1' : '#d6feff');

    // Aura luminosa sutil do Prisioneiro na masmorra
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const aura = ctx.createRadialGradient(player.x + player.w / 2, player.y + 18, 4, player.x + player.w / 2, player.y + 18, 64);
    aura.addColorStop(0, 'rgba(255,255,255,0.16)');
    aura.addColorStop(0.4, flameMain.replace('#', '#'));
    aura.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.globalAlpha = 0.22;
    ctx.fillStyle = aura;
    ctx.beginPath(); ctx.arc(player.x + player.w / 2, player.y + 18, 64, 0, Math.PI * 2); ctx.fill();
    ctx.restore();

    // Rastros do Dodge Roll
    player.afterimages.forEach((a) => {
      ctx.fillStyle = `rgba(45, 226, 230, ${(a.alpha * 0.55).toFixed(2)})`;
      ctx.fillRect(a.x + 2, a.y + 10, player.w - 4, player.h - 10);
    });

    // Sombra no chao
    if (player.onGround) {
      ctx.fillStyle = 'rgba(0,0,0,0.42)';
      ctx.beginPath();
      ctx.ellipse(player.x + player.w / 2, player.y + player.h, 16, 4, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Cachecol vermelho esvoacante estilo Dead Cells (com contorno escuro + brilho)
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = '#5c0c1e';
    ctx.lineWidth = 8;
    ctx.beginPath();
    player.scarf.forEach((s, i) => (i === 0 ? ctx.moveTo(s.x, s.y) : ctx.lineTo(s.x, s.y)));
    ctx.stroke();

    ctx.strokeStyle = '#e94560';
    ctx.lineWidth = 5;
    ctx.beginPath();
    player.scarf.forEach((s, i) => (i === 0 ? ctx.moveTo(s.x, s.y) : ctx.lineTo(s.x, s.y)));
    ctx.stroke();

    if (player.invulnTimer > 0 && Math.floor(appState.time * 22) % 2 === 0) {
      ctx.globalAlpha = 0.45;
    }

    const px = Math.round(player.x);
    const py = Math.round(player.y);
    const isRolling = player.rollTimer > 0;
    const running = Math.abs(player.vx) > 20 && player.onGround;
    const stride = running ? Math.sin(appState.time * 18) * 6 : 0;
    const bob = running ? Math.abs(Math.cos(appState.time * 18)) * 2 : Math.sin(appState.time * 4) * 1;

    // Pernas + Botas de ferro
    ctx.fillStyle = '#161c2e';
    ctx.fillRect(px + 5, py + 31 + stride, 9, 15);
    ctx.fillRect(px + 18, py + 31 - stride, 9, 15);
    ctx.fillStyle = '#475569';
    ctx.fillRect(px + 5, py + 41 + stride, 10, 5);
    ctx.fillRect(px + 18, py + 41 - stride, 10, 5);

    // Armadura / Tunica medieval 128-bit
    const bodyY = py + (isRolling ? 18 : 14) - bob;
    const bodyH = isRolling ? 18 : 20;
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(px + 4, bodyY, 24, bodyH);
    ctx.fillStyle = '#3b4e75';
    ctx.fillRect(px + 6, bodyY + 1, 16, bodyH - 4);
    // Ombreiras metalicas + cinto com fivela dourada
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(px + 2, bodyY, 7, 6);
    ctx.fillRect(px + 23, bodyY, 7, 6);
    ctx.fillStyle = '#78350f';
    ctx.fillRect(px + 4, bodyY + bodyH - 6, 24, 4);
    ctx.fillStyle = '#f5c542';
    ctx.fillRect(px + 13, bodyY + bodyH - 6, 6, 4);

    // Espada embainhada nas costas (quando nao esta golpeando)
    if (player.atkTimer <= 0) {
      ctx.strokeStyle = '#cbd5e1';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(px + (player.facing > 0 ? 4 : 28), bodyY + 14);
      ctx.lineTo(px + (player.facing > 0 ? -7 : 39), bodyY - 4);
      ctx.stroke();
    }

    // Cabeca em Chamas Multi-camada (assinatura visual estilo Dead Cells)
    const hx = px + 16;
    const hy = py + 8 - bob;
    const flick = Math.sin(appState.time * 24) * 3.5;

    ctx.fillStyle = flameMain;
    ctx.beginPath(); ctx.arc(hx, hy, 10.5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(hx - 9, hy - 1);
    ctx.quadraticCurveTo(hx - 3, hy - 18 + flick, hx + 1, hy - 19 - flick * 0.5);
    ctx.quadraticCurveTo(hx + 7, hy - 15, hx + 9, hy - 1);
    ctx.fill();

    // Nucleo quente da chama
    ctx.fillStyle = flameHot;
    ctx.beginPath(); ctx.arc(hx, hy + 1, 6, 0, Math.PI * 2); ctx.fill();

    // Olho unico brilhante
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(player.facing > 0 ? hx + 2 : hx - 7, hy - 2, 5, 4);

    ctx.globalAlpha = 1;

    // Corte de Espada em Arco Cinematografico
    if (player.atkTimer > 0) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const cx = px + (player.facing > 0 ? player.w : 0);
      const cy = py + 22;
      const prog = 1 - player.atkTimer / 0.22;

      ctx.strokeStyle = flameMain;
      ctx.lineWidth = 11 * (1 - prog * 0.5);
      ctx.beginPath();
      if (player.facing > 0) ctx.arc(cx, cy, 46, -1.2, 1.0);
      else ctx.arc(cx, cy, 46, Math.PI - 1.0, Math.PI + 1.2);
      ctx.stroke();

      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      if (player.facing > 0) ctx.arc(cx, cy, 42, -1.1, 0.9);
      else ctx.arc(cx, cy, 42, Math.PI - 0.9, Math.PI + 1.1);
      ctx.stroke();
      ctx.restore();
    }
  }

  function drawEnemy128(en) {
    const sprite = window.textureForge.getEnemySprite(en.type, appState.time);
    const bounce = en.type === 'BAT' ? 0 : Math.abs(Math.sin(appState.time * 9 + en.id)) * 3;
    const cx = Math.round(en.x + en.w / 2);
    const cy = Math.round(en.y + en.h / 2 - bounce);

    // Desenho do sprite 128x128 com margem visual generosa e flip direcional
    const drawW = en.w * 1.45;
    const drawH = en.h * 1.35;

    ctx.save();
    ctx.translate(cx, cy);
    // Sprites foram desenhados olhando para a esquerda; inverte se dir > 0
    if (en.dir > 0) ctx.scale(-1, 1);

    if (en.hurtTimer > 0) {
      ctx.filter = 'brightness(2.8) contrast(1.4)';
    }
    ctx.drawImage(sprite, -drawW / 2, -drawH / 2 - 2, drawW, drawH);
    ctx.filter = 'none';
    ctx.restore();

    // Estrelas de atordoamento (quando atingido pelo Microfone / Grito de Guerra)
    if (en.stunTimer > 0) {
      ctx.fillStyle = '#f5c542';
      for (let i = 0; i < 3; i++) {
        const ang = appState.time * 7 + (i * Math.PI * 2) / 3;
        ctx.fillRect(cx + Math.cos(ang) * 16 - 2, en.y - 12 + Math.sin(ang) * 4, 5, 5);
      }
    }

    // Barra de vida estilizada acima do inimigo
    if (en.type !== 'BOSS' && en.hp < en.maxHp) {
      const bw = en.w + 8;
      const bx = cx - bw / 2;
      const by = en.y - 11;
      ctx.fillStyle = 'rgba(7,9,17,0.85)';
      ctx.fillRect(bx - 1, by - 1, bw + 2, 7);
      ctx.fillStyle = '#ff3b6b';
      ctx.fillRect(bx, by, bw * Math.max(0, en.hp / en.maxHp), 5);
    }
  }

  function updateHud() {
    if (!player || !appState.profile) return;
    const p = appState.profile;
    document.getElementById('hudPlayerName').textContent = p.username.toUpperCase();
    document.getElementById('hudLevelPill').textContent = `NV ${p.level}`;
    document.getElementById('hudLives').textContent = '♥'.repeat(Math.max(0, appState.lives));

    const hpPct = Math.max(0, Math.min(100, (player.hp / player.maxHp) * 100));
    document.getElementById('hudHpBar').style.width = hpPct + '%';
    document.getElementById('hudHpText').textContent = `${Math.max(0, Math.round(player.hp))} / ${player.maxHp}`;

    const xpPct = Math.min(100, (p.currentXp / Math.max(1, p.xpToNextLevel)) * 100);
    document.getElementById('hudXpBar').style.width = xpPct + '%';
    document.getElementById('hudXpText').textContent = `XP ${p.currentXp} / ${p.xpToNextLevel}`;

    document.getElementById('hudCoins').textContent = appState.coins;
    document.getElementById('hudCells').textContent = appState.cells;
    document.getElementById('hudKills').textContent = appState.kills;
    document.getElementById('hudScore').textContent = appState.score;
  }

  async function openStatsModal() {
    document.getElementById('screenStats').classList.remove('hidden');
    try {
      const [stats, lb] = await Promise.all([
        window.gameApi.getStats(appState.username),
        window.gameApi.getLeaderboard()
      ]);

      const p = stats.profile;
      const a = stats.computedAttributes;
      document.getElementById('stLevelBadge').textContent = `NÍVEL ${p.level} — ${stats.rankTitle.toUpperCase()}`;
      document.getElementById('stXpNumbers').textContent = `${p.currentXp} / ${p.xpToNextLevel} XP`;
      document.getElementById('stXpBar').style.width = Math.min(100, (p.currentXp / Math.max(1, p.xpToNextLevel)) * 100) + '%';

      document.getElementById('stAttributesGrid').innerHTML = `
        <div class="stat-box"><span>HP Máximo</span><b>${a.maxHp}</b></div>
        <div class="stat-box"><span>Ataque Base</span><b>${a.attackDamage}</b></div>
        <div class="stat-box"><span>Crítico</span><b>${a.critChance}%</b></div>
        <div class="stat-box"><span>Bônus Vel.</span><b>+${a.moveSpeedBonus}%</b></div>
        <div class="stat-box"><span>Vidas</span><b>${a.extraLives} ♥</b></div>
      `;

      document.getElementById('stCareerGrid').innerHTML = `
        <div class="stat-box"><span>Recorde</span><b>${p.bestScore}</b></div>
        <div class="stat-box"><span>Partidas</span><b>${p.totalRuns}</b></div>
        <div class="stat-box"><span>Vitórias</span><b>${p.totalVictories} (${stats.winRatePercent}%)</b></div>
        <div class="stat-box"><span>Mortes</span><b>${p.totalDeaths}</b></div>
        <div class="stat-box"><span>Abates</span><b>${p.totalKills}</b></div>
        <div class="stat-box"><span>Moedas</span><b>${p.totalCoins}</b></div>
      `;

      const runsBody = document.getElementById('stRunsBody');
      runsBody.innerHTML = (stats.recentRuns || []).map((r) => `
        <tr>
          <td>${r.victory ? '🏆 Vitória' : '💀 Morte'}</td>
          <td>Fase ${r.stageReached}</td>
          <td>${r.score}</td>
          <td>${r.enemiesDefeated}</td>
          <td>+${r.xpEarned}</td>
          <td>${r.biomeName || '—'}</td>
        </tr>
      `).join('') || '<tr><td colspan="6">Nenhuma partida registrada ainda.</td></tr>';

      const lbBody = document.getElementById('stLeaderBody');
      lbBody.innerHTML = (lb || []).map((row, idx) => `
        <tr>
          <td>#${idx + 1}</td>
          <td><b>${row.username}</b></td>
          <td>NV ${row.level}</td>
          <td>${row.bestScore}</td>
          <td>${row.totalKills}</td>
          <td>${row.lastBiome || '—'}</td>
        </tr>
      `).join('') || '<tr><td colspan="6">Ranking vazio.</td></tr>';
    } catch {
      window.showToast('⚠️ Estatísticas completas requerem conexão com o servidor.');
    }
  }

  function hideAllScreens() {
    ['screenMenu', 'screenSensors', 'screenSettings', 'screenStats', 'screenPause', 'screenDeath', 'screenExit']
      .forEach((id) => document.getElementById(id).classList.add('hidden'));
  }

  function bindUIEvents() {
    document.getElementById('btnPlay').onclick = startNewRun;
    document.getElementById('btnRespawn').onclick = startNewRun;

    document.getElementById('btnOpenSensors').onclick = () => document.getElementById('screenSensors').classList.remove('hidden');
    document.getElementById('btnHudSensors').onclick = () => {
      if (appState.mode === 'PLAYING') appState.mode = 'PAUSED';
      document.getElementById('screenSensors').classList.remove('hidden');
    };
    document.getElementById('btnPauseSensors').onclick = () => document.getElementById('screenSensors').classList.remove('hidden');

    document.getElementById('btnOpenSettings').onclick = () => {
      syncSettingsFormUI();
      document.getElementById('screenSettings').classList.remove('hidden');
    };
    document.getElementById('btnPauseSettings').onclick = () => {
      syncSettingsFormUI();
      document.getElementById('screenSettings').classList.remove('hidden');
    };

    document.getElementById('btnOpenStats').onclick = openStatsModal;
    document.getElementById('btnDeathStats').onclick = openStatsModal;

    const btnFs = document.getElementById('btnHudFullscreen');
    if (btnFs) {
      btnFs.onclick = () => {
        if (document.fullscreenElement || document.webkitFullscreenElement) {
          if (document.exitFullscreen) document.exitFullscreen().catch(() => {});
          else if (document.webkitExitFullscreen) document.webkitExitFullscreen();
        } else {
          requestLandscapeFullscreen();
        }
      };
    }

    const btnForceLand = document.getElementById('btnForceLandscape');
    if (btnForceLand) {
      btnForceLand.onclick = () => requestLandscapeFullscreen();
    }

    const btnDismissPort = document.getElementById('btnDismissPortrait');
    if (btnDismissPort) {
      btnDismissPort.onclick = () => {
        portraitPromptDismissed = true;
        document.getElementById('portraitPrompt').classList.add('hidden');
      };
    }

    document.getElementById('btnHudPause').onclick = () => {
      if (appState.mode === 'PLAYING') {
        appState.mode = 'PAUSED';
        document.getElementById('screenPause').classList.remove('hidden');
      }
    };
    document.getElementById('btnResume').onclick = () => {
      document.getElementById('screenPause').classList.add('hidden');
      appState.mode = 'PLAYING';
    };

    const goMenu = () => {
      window.soundEngine.stopBgm();
      hideAllScreens();
      document.getElementById('hud').classList.add('hidden');
      document.getElementById('screenMenu').classList.remove('hidden');
      appState.mode = 'MENU';
      syncMenuSummaryUI();
    };
    document.getElementById('btnQuitToMenu').onclick = goMenu;
    document.getElementById('btnDeathMenu').onclick = goMenu;

    document.getElementById('btnExit').onclick = () => {
      window.soundEngine.stopBgm();
      window.sensors.shutdownAll();
      hideAllScreens();
      document.getElementById('hud').classList.add('hidden');
      document.getElementById('screenExit').classList.remove('hidden');
      appState.mode = 'EXITED';
    };
    document.getElementById('btnReturnFromExit').onclick = goMenu;

    document.querySelectorAll('[data-close]').forEach((btn) => {
      btn.onclick = () => {
        const target = btn.getAttribute('data-close');
        document.getElementById(target).classList.add('hidden');
        if (appState.mode === 'PAUSED' && document.getElementById('screenPause').classList.contains('hidden')) {
          appState.mode = 'PLAYING';
        }
      };
    });

    document.querySelectorAll('.tab-btn').forEach((btn) => {
      btn.onclick = () => {
        document.querySelectorAll('.tab-btn').forEach((b) => b.classList.remove('active'));
        document.querySelectorAll('.tab-pane').forEach((p) => p.classList.add('hidden'));
        btn.classList.add('active');
        document.getElementById(btn.getAttribute('data-tab')).classList.remove('hidden');
      };
    });

    document.getElementById('btnStartCam').onclick = () => window.sensors.startCamera();
    document.getElementById('btnCaptureAvatar').onclick = async () => {
      const dataUrl = window.sensors.capturePixelAvatar();
      if (!dataUrl) {
        window.showToast('⚠️ Ative a câmera primeiro!');
        return;
      }
      await window.gameApi.saveSettings(appState.username, { avatarDataUrl: dataUrl });
      window.showToast('📷 Avatar 128×128 salvo no servidor!');
    };
    document.getElementById('btnEnableGyro').onclick = () => window.sensors.enableGyroscope();
    document.getElementById('btnEnableMic').onclick = () => window.sensors.enableMicrophone();
    document.getElementById('btnEnableGps').onclick = async () => {
      const biome = await window.sensors.enableGps();
      if (biome) {
        await window.gameApi.saveSettings(appState.username, {
          lastLatitude: window.sensors.latitude,
          lastLongitude: window.sensors.longitude,
          lastBiome: biome.biomeName
        });
      }
    };
    document.getElementById('btnSyncNow').onclick = async () => {
      const health = await window.gameApi.checkHealth();
      updateNetworkUI(health);
      const synced = await window.gameApi.flushOfflineQueue();
      await loadPlayerProfile(appState.username);
      window.showToast(synced > 0 ? `🌐 ${synced} runs sincronizadas!` : '🌐 Dados sincronizados com o Spring Boot!');
    };

    document.getElementById('setVolume').oninput = (e) => {
      document.getElementById('lblVol').textContent = Math.round(e.target.value * 100) + '%';
    };
    document.getElementById('setGyroSens').oninput = (e) => {
      document.getElementById('lblGyroSens').textContent = Number(e.target.value).toFixed(1) + 'x';
    };
    document.getElementById('setMicThresh').oninput = (e) => {
      const pct = Math.round(e.target.value * 100);
      document.getElementById('lblMicThresh').textContent = pct + '%';
      document.getElementById('modalMicThreshLine').style.left = pct + '%';
    };

    document.getElementById('btnSaveSettings').onclick = async () => {
      const newName = document.getElementById('setUsername').value.trim() || 'Prisioneiro';
      const payload = {
        soundVolume: parseFloat(document.getElementById('setVolume').value),
        musicEnabled: document.getElementById('setMusic').checked,
        sfxEnabled: document.getElementById('setSfx').checked,
        controlMode: document.getElementById('setControlMode').value,
        gyroSensitivity: parseFloat(document.getElementById('setGyroSens').value),
        micThreshold: parseFloat(document.getElementById('setMicThresh').value)
      };

      appState.settings = payload;
      window.soundEngine.applySettings(payload);
      window.sensors.gyroSensitivity = payload.gyroSensitivity;
      window.sensors.micThreshold = payload.micThreshold;

      if (newName !== appState.username) await loadPlayerProfile(newName);
      await window.gameApi.saveSettings(appState.username, payload);
      document.getElementById('screenSettings').classList.add('hidden');
      window.showToast('💾 Configurações salvas!');
    };
  }

  function bindInputEvents() {
    window.addEventListener('keydown', (e) => {
      if (['ArrowLeft', 'KeyA'].includes(e.code)) keys.left = true;
      if (['ArrowRight', 'KeyD'].includes(e.code)) keys.right = true;
      if (['ArrowUp', 'KeyW', 'Space'].includes(e.code)) {
        if (!keys.jump) triggerJump();
        keys.jump = true;
      }
      if (['KeyJ', 'KeyZ'].includes(e.code)) triggerAttack();
      if (['KeyK', 'ShiftLeft', 'ShiftRight'].includes(e.code)) triggerRoll();
      if (['KeyE', 'KeyQ'].includes(e.code)) triggerWarCry('TECLADO');
      if (e.code === 'Escape' || e.code === 'KeyP') {
        if (appState.mode === 'PLAYING') {
          appState.mode = 'PAUSED';
          document.getElementById('screenPause').classList.remove('hidden');
        } else if (appState.mode === 'PAUSED') {
          document.getElementById('screenPause').classList.add('hidden');
          appState.mode = 'PLAYING';
        }
      }
    });

    window.addEventListener('keyup', (e) => {
      if (['ArrowLeft', 'KeyA'].includes(e.code)) keys.left = false;
      if (['ArrowRight', 'KeyD'].includes(e.code)) keys.right = false;
      if (['ArrowUp', 'KeyW', 'Space'].includes(e.code)) keys.jump = false;
    });

    // =========================================================================
    // MULTI-TOUCH REAL PARA CELULAR (ANDAR + ATACAR + PULAR + ROLAR + GRITO)
    // =========================================================================
    const touchRoot = document.getElementById('touchControls');
    const btnLeft = document.getElementById('btnLeft');
    const btnRight = document.getElementById('btnRight');
    const btnJump = document.getElementById('btnJump');
    const btnAtk = document.getElementById('btnAtk');
    const btnRoll = document.getElementById('btnRoll');
    const btnCry = document.getElementById('btnCry');

    const padMargin = 14; // margem generosa para o dedo nao escorregar fora do botao

    const isInside = (el, x, y, margin = padMargin) => {
      if (!el) return false;
      const r = el.getBoundingClientRect();
      return x >= r.left - margin && x <= r.right + margin && y >= r.top - margin && y <= r.bottom + margin;
    };

    const syncTouchStateFromList = (touchList) => {
      let leftOn = false;
      let rightOn = false;
      let atkOn = false;
      let jumpOn = false;
      let rollOn = false;
      let cryOn = false;

      for (let i = 0; i < touchList.length; i++) {
        const t = touchList[i];
        const x = t.clientX;
        const y = t.clientY;
        if (isInside(btnLeft, x, y, 16)) leftOn = true;
        if (isInside(btnRight, x, y, 16)) rightOn = true;
        if (isInside(btnAtk, x, y, 12)) atkOn = true;
        if (isInside(btnJump, x, y, 12)) jumpOn = true;
        if (isInside(btnRoll, x, y, 10)) rollOn = true;
        if (isInside(btnCry, x, y, 10)) cryOn = true;
      }

      touch.left = leftOn;
      touch.right = rightOn;
      touch.atkHeld = atkOn;

      if (btnLeft) btnLeft.classList.toggle('pressed', leftOn);
      if (btnRight) btnRight.classList.toggle('pressed', rightOn);
      if (btnAtk) btnAtk.classList.toggle('pressed', atkOn);
      if (btnJump) btnJump.classList.toggle('pressed', jumpOn);
      if (btnRoll) btnRoll.classList.toggle('pressed', rollOn);
      if (btnCry) btnCry.classList.toggle('pressed', cryOn);
    };

    let lastTouchTime = 0;

    if (touchRoot) {
      touchRoot.addEventListener('contextmenu', (e) => e.preventDefault());

      touchRoot.addEventListener('touchstart', (e) => {
        e.preventDefault();
        lastTouchTime = performance.now();

        // Dispara acoes instantaneas para cada novo dedo sem afetar os dedos ja pressionados
        for (let i = 0; i < e.changedTouches.length; i++) {
          const t = e.changedTouches[i];
          const x = t.clientX;
          const y = t.clientY;
          if (isInside(btnJump, x, y, 12)) triggerJump();
          if (isInside(btnAtk, x, y, 12)) triggerAttack();
          if (isInside(btnRoll, x, y, 10)) triggerRoll();
          if (isInside(btnCry, x, y, 10)) triggerWarCry('TOQUE');
        }

        syncTouchStateFromList(e.touches);
      }, { passive: false });

      touchRoot.addEventListener('touchmove', (e) => {
        e.preventDefault();
        lastTouchTime = performance.now();
        // Permite deslizar o polegar esquerdo entre Esquerda e Direita sem soltar
        syncTouchStateFromList(e.touches);
      }, { passive: false });

      const onTouchEnd = (e) => {
        e.preventDefault();
        lastTouchTime = performance.now();
        syncTouchStateFromList(e.touches);
      };

      touchRoot.addEventListener('touchend', onTouchEnd, { passive: false });
      touchRoot.addEventListener('touchcancel', onTouchEnd, { passive: false });
    }

    // Fallback para mouse no PC (ignora eventos sinteticos logo apos toque)
    const bindMouseBtn = (el, onDown, onUp) => {
      if (!el) return;
      el.addEventListener('mousedown', (e) => {
        if (performance.now() - lastTouchTime < 600) return;
        e.preventDefault();
        el.classList.add('pressed');
        onDown();
      });
      const release = () => {
        if (performance.now() - lastTouchTime < 600) return;
        el.classList.remove('pressed');
        if (onUp) onUp();
      };
      el.addEventListener('mouseup', release);
      el.addEventListener('mouseleave', release);
    };

    bindMouseBtn(btnLeft, () => (touch.left = true), () => (touch.left = false));
    bindMouseBtn(btnRight, () => (touch.right = true), () => (touch.right = false));
    bindMouseBtn(btnAtk, () => { touch.atkHeld = true; triggerAttack(); }, () => (touch.atkHeld = false));
    bindMouseBtn(btnJump, () => triggerJump());
    bindMouseBtn(btnRoll, () => triggerRoll());
    bindMouseBtn(btnCry, () => triggerWarCry('TOQUE'));

    // Evita trava de teclas/toques ao minimizar ou trocar de aba
    const clearAllInputs = () => {
      keys.left = keys.right = keys.jump = false;
      touch.left = touch.right = touch.atkHeld = false;
      [btnLeft, btnRight, btnAtk, btnJump, btnRoll, btnCry].forEach((b) => b && b.classList.remove('pressed'));
    };
    window.addEventListener('blur', clearAllInputs);
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) clearAllInputs();
    });
  }

  function aabb(a, b) {
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
  }

  function spawnParticles(x, y, color, count) {
    for (let i = 0; i < count; i++) {
      particles.push({
        x, y,
        vx: (Math.random() - 0.5) * 290,
        vy: (Math.random() - 0.85) * 270,
        color,
        size: 2.5 + Math.random() * 3,
        life: 0.25 + Math.random() * 0.35
      });
    }
  }

  function addFloatingText(x, y, text, color) {
    floatingTexts.push({ x, y, text, color, life: 0.95 });
  }

  window.addEventListener('DOMContentLoaded', initApp);
})();
