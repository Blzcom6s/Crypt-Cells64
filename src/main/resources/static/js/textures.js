class TextureForge128 {
  constructor() {
    this.cache = {};
    this.spriteCache = {};
    this.stars = Array.from({ length: 64 }, (_, i) => ({
      x: (i * 173) % 960,
      y: (i * 71) % 240,
      size: (i % 3 === 0) ? 2.2 : 1.3,
      phase: i * 0.7
    }));
    this.prebuildAllSprites();
  }

  getStageTheme(stageIndex) {
    const themes = [
      {
        name: 'FASE 1 — CELAS DOS CONDENADOS',
        skyTop: '#070b18',
        skyMid: '#121d38',
        skyBot: '#1f3054',
        fogColor: 'rgba(45, 226, 230, 0.10)',
        brickBase: '#273554',
        brickLight: '#435b8a',
        brickDark: '#131b2e',
        mortar: '#0b101d',
        trim: '#2de2e6',
        moss: '#1da88a',
        mossLight: '#4ff2c4',
        torchCore: '#d8ffff',
        torchMid: '#3bf0ff',
        torchOuter: 'rgba(45, 226, 230, 0)',
        bannerColor: '#8f1d38',
        bannerTrim: '#f5c542',
        stainedGlass: '#2de2e6',
        accent: '#e94560',
        hazardType: 'SPIKES'
      },
      {
        name: 'FASE 2 — ESGOTOS TÓXICOS',
        skyTop: '#05110e',
        skyMid: '#0d261f',
        skyBot: '#183f33',
        fogColor: 'rgba(114, 245, 66, 0.12)',
        brickBase: '#203b32',
        brickLight: '#386657',
        brickDark: '#0f1f19',
        mortar: '#08120e',
        trim: '#72f542',
        moss: '#33c951',
        mossLight: '#9dff70',
        torchCore: '#efffc8',
        torchMid: '#7dff42',
        torchOuter: 'rgba(114, 245, 66, 0)',
        bannerColor: '#1f4d3a',
        bannerTrim: '#72f542',
        stainedGlass: '#72f542',
        accent: '#f5c542',
        hazardType: 'ACID'
      },
      {
        name: 'FASE 3 — TORRE DO RELÓGIO CARMESIM',
        skyTop: '#14050f',
        skyMid: '#2b0d20',
        skyBot: '#4a1731',
        fogColor: 'rgba(255, 65, 108, 0.13)',
        brickBase: '#3d1f30',
        brickLight: '#6b3855',
        brickDark: '#1f0d18',
        mortar: '#11060c',
        trim: '#f5c542',
        moss: '#b52445',
        mossLight: '#ff5c7c',
        torchCore: '#fff3c4',
        torchMid: '#ff7b3b',
        torchOuter: 'rgba(255, 100, 45, 0)',
        bannerColor: '#5c0e28',
        bannerTrim: '#f5c542',
        stainedGlass: '#ff4769',
        accent: '#ff2e63',
        hazardType: 'SPIKES'
      }
    ];
    return themes[stageIndex % themes.length];
  }

  // =========================================================================
  // TILESET PROCEDURAL 128x128 HD PIXEL ART
  // =========================================================================
  getStonePattern(ctx, stageIndex) {
    const key = 'stone128_' + stageIndex;
    if (this.cache[key]) return this.cache[key];

    const theme = this.getStageTheme(stageIndex);
    const tile = document.createElement('canvas');
    tile.width = 128;
    tile.height = 128;
    const t = tile.getContext('2d');

    // Argamassa profunda
    t.fillStyle = theme.mortar;
    t.fillRect(0, 0, 128, 128);

    // 4 fileiras de pedras talhadas assimetricas em 128x128
    const rows = [
      [[2, 2, 58, 28], [64, 2, 62, 28]],
      [[2, 34, 34, 28], [40, 34, 54, 28], [98, 34, 28, 28]],
      [[2, 66, 60, 28], [66, 66, 60, 28]],
      [[2, 98, 42, 28], [48, 98, 44, 28], [96, 98, 30, 28]]
    ];

    let idx = 0;
    rows.forEach((row) => {
      row.forEach(([x, y, w, h]) => {
        idx++;
        // Gradiente interno da pedra
        const g = t.createLinearGradient(x, y, x, y + h);
        g.addColorStop(0, theme.brickLight);
        g.addColorStop(0.25, theme.brickBase);
        g.addColorStop(1, theme.brickDark);
        t.fillStyle = g;
        t.fillRect(x, y, w, h);

        // Chanfros 3D (luz superior-esquerda / sombra inferior-direita)
        t.fillStyle = 'rgba(255,255,255,0.16)';
        t.fillRect(x, y, w, 2);
        t.fillRect(x, y, 2, h);
        t.fillStyle = 'rgba(0,0,0,0.42)';
        t.fillRect(x, y + h - 3, w, 3);
        t.fillRect(x + w - 2, y, 2, h);

        // Micro-textura de grao de rocha (pixel art)
        for (let p = 0; p < 10; p++) {
          const px = x + 4 + ((idx * 17 + p * 13) % Math.max(4, w - 8));
          const py = y + 4 + ((idx * 11 + p * 7) % Math.max(4, h - 8));
          t.fillStyle = p % 2 === 0 ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.22)';
          t.fillRect(px, py, 3, 2);
        }

        // Rachaduras sutis em algumas pedras
        if (idx % 3 === 0) {
          t.strokeStyle = 'rgba(0,0,0,0.45)';
          t.lineWidth = 1.5;
          t.beginPath();
          t.moveTo(x + w * 0.35, y + 2);
          t.lineTo(x + w * 0.42, y + h * 0.45);
          t.lineTo(x + w * 0.30, y + h * 0.78);
          t.stroke();
        }

        // Runa sutil entalhada a cada 5 blocos
        if (idx % 5 === 0) {
          t.fillStyle = theme.trim;
          t.globalAlpha = 0.25;
          t.fillRect(x + Math.floor(w / 2) - 4, y + 8, 8, 2);
          t.fillRect(x + Math.floor(w / 2) - 1, y + 6, 2, 12);
          t.fillRect(x + Math.floor(w / 2) - 4, y + 16, 8, 2);
          t.globalAlpha = 1;
        }
      });
    });

    const pat = ctx.createPattern(tile, 'repeat');
    this.cache[key] = pat;
    return pat;
  }

  drawPlatform(ctx, p, stageIndex, time = 0) {
    const theme = this.getStageTheme(stageIndex);
    const pat = this.getStonePattern(ctx, stageIndex);

    ctx.save();
    ctx.translate(Math.round(p.x), Math.round(p.y));

    // Sombra projetada suave sob a plataforma
    ctx.fillStyle = 'rgba(0,0,0,0.38)';
    ctx.fillRect(4, p.h, p.w - 4, 8);

    // Corpo em pedra 128x128
    ctx.fillStyle = pat;
    ctx.fillRect(0, 0, p.w, p.h);

    // Moldura metalica nas laterais
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    ctx.fillRect(0, 0, 4, p.h);
    ctx.fillRect(p.w - 4, 0, 4, p.h);

    if (p.moving) {
      // Plataforma movel tecnologica/runica com brilho pulsante
      const pulse = 0.7 + Math.sin(time * 7) * 0.3;
      ctx.fillStyle = '#1b2236';
      ctx.fillRect(0, 0, p.w, 8);
      ctx.fillStyle = theme.trim;
      ctx.globalAlpha = pulse;
      ctx.fillRect(4, 2, p.w - 8, 3);
      for (let rx = 14; rx < p.w - 14; rx += 26) {
        ctx.fillRect(rx, Math.floor(p.h / 2) - 2, 12, 4);
      }
      ctx.globalAlpha = 1;

      // Propulsor inferior brilhante
      const thrGrad = ctx.createLinearGradient(0, p.h, 0, p.h + 16);
      thrGrad.addColorStop(0, theme.trim);
      thrGrad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = thrGrad;
      ctx.globalAlpha = 0.45 * pulse;
      ctx.fillRect(10, p.h, p.w - 20, 14);
      ctx.globalAlpha = 1;
    } else {
      // Topo com musgo/tapete gotico detalhado + trepadeiras penduradas
      ctx.fillStyle = theme.moss;
      ctx.fillRect(0, 0, p.w, 7);
      ctx.fillStyle = theme.mossLight;
      ctx.fillRect(0, 0, p.w, 2.5);

      // Tufos de musgo/estalactites descendo da borda
      for (let mx = 8; mx < p.w - 10; mx += 18) {
        const drop = 4 + ((mx * 7) % 10);
        ctx.fillStyle = theme.moss;
        ctx.fillRect(mx, 6, 5, drop);
        ctx.fillStyle = theme.mossLight;
        ctx.fillRect(mx, 6, 2, Math.max(2, drop - 3));
      }
    }

    // Contorno crisp
    ctx.strokeStyle = '#070911';
    ctx.lineWidth = 2;
    ctx.strokeRect(0, 0, p.w, p.h);
    ctx.restore();
  }

  // =========================================================================
  // PRE-RENDERIZACAO DE SPRITES 128x128 HD PIXEL ART (INIMIGOS & PROPS)
  // =========================================================================
  makeCanvas128() {
    const c = document.createElement('canvas');
    c.width = 128;
    c.height = 128;
    return c;
  }

  prebuildAllSprites() {
    this.spriteCache.ZOMBIE = this.buildZombieSprite128();
    this.spriteCache.ARCHER = this.buildArcherSprite128();
    this.spriteCache.RAT = this.buildRatSprite128();
    this.spriteCache.BAT_0 = this.buildBatSprite128(0);
    this.spriteCache.BAT_1 = this.buildBatSprite128(1);
    this.spriteCache.KNIGHT = this.buildKnightSprite128();
    this.spriteCache.BOSS = this.buildBossSprite128();
  }

  buildZombieSprite128() {
    const c = this.makeCanvas128();
    const g = c.getContext('2d');
    // Sombra base
    g.fillStyle = 'rgba(0,0,0,0.35)';
    g.beginPath(); g.ellipse(64, 120, 34, 7, 0, 0, Math.PI * 2); g.fill();
    // Pernas rasgadas
    g.fillStyle = '#25382c'; g.fillRect(42, 86, 16, 34); g.fillRect(70, 86, 16, 34);
    g.fillStyle = '#3a5743'; g.fillRect(44, 88, 6, 26); g.fillRect(72, 88, 6, 26);
    // Torso corcunda + costelas expostas
    g.fillStyle = '#3b6b4c'; g.fillRect(34, 42, 60, 48);
    g.fillStyle = '#538f67'; g.fillRect(38, 44, 50, 14);
    g.fillStyle = '#1b2b22'; g.fillRect(48, 56, 30, 24); // cavidade
    g.fillStyle = '#d9e3cf'; // costelas
    for (let ry = 59; ry <= 73; ry += 6) g.fillRect(51, ry, 24, 3);
    // Trapos roxos
    g.fillStyle = '#4a2545'; g.fillRect(34, 74, 60, 14);
    // Braco estendido com garras
    g.fillStyle = '#4a805d'; g.fillRect(14, 48, 28, 14);
    g.fillStyle = '#d9e3cf'; g.fillRect(8, 50, 8, 4); g.fillRect(8, 57, 8, 4);
    // Cabeca
    g.fillStyle = '#4f8a64'; g.fillRect(36, 12, 46, 34);
    g.fillStyle = '#70b387'; g.fillRect(40, 14, 34, 9);
    // Olho brilhante verde/vermelho
    g.fillStyle = '#ff2e63'; g.fillRect(42, 24, 10, 8);
    g.fillStyle = '#ffffff'; g.fillRect(44, 26, 4, 4);
    // Boca
    g.fillStyle = '#1a0b12'; g.fillRect(40, 36, 20, 7);
    g.fillStyle = '#e2e8f0'; g.fillRect(43, 36, 4, 4); g.fillRect(51, 36, 4, 4);
    return c;
  }

  buildArcherSprite128() {
    const c = this.makeCanvas128();
    const g = c.getContext('2d');
    // Pernas osseas
    g.fillStyle = '#cbd5e1'; g.fillRect(48, 86, 10, 34); g.fillRect(72, 86, 10, 34);
    g.fillStyle = '#64748b'; g.fillRect(54, 86, 4, 34); g.fillRect(78, 86, 4, 34);
    // Capa e manto escuro
    g.fillStyle = '#1e293b'; g.fillRect(36, 40, 56, 52);
    g.fillStyle = '#334155'; g.fillRect(40, 42, 44, 16);
    g.fillStyle = '#7c2d12'; g.fillRect(76, 36, 16, 36); // aljava nas costas
    g.fillStyle = '#f5c542'; g.fillRect(80, 26, 4, 12); g.fillRect(86, 28, 4, 10); // flechas
    // Capuz + Cranio
    g.fillStyle = '#0f172a'; g.fillRect(38, 8, 50, 38);
    g.fillStyle = '#e2e8f0'; g.fillRect(44, 18, 30, 24);
    g.fillStyle = '#ff2e63'; g.fillRect(48, 25, 8, 6); // olho esquerdo
    g.fillStyle = '#ff2e63'; g.fillRect(60, 25, 6, 6);
    // Arco recurvo dourado na frente
    g.strokeStyle = '#f5c542'; g.lineWidth = 6;
    g.beginPath(); g.arc(36, 62, 28, Math.PI * 0.65, Math.PI * 1.35); g.stroke();
    g.strokeStyle = '#e2e8f0'; g.lineWidth = 2;
    g.beginPath(); g.moveTo(24, 38); g.lineTo(36, 62); g.lineTo(24, 86); g.stroke();
    // Flecha apontada
    g.fillStyle = '#ff4769'; g.fillRect(8, 59, 34, 5);
    return c;
  }

  buildRatSprite128() {
    const c = this.makeCanvas128();
    const g = c.getContext('2d');
    // Cauda longa curva
    g.strokeStyle = '#c084fc'; g.lineWidth = 6;
    g.beginPath(); g.moveTo(96, 86); g.quadraticCurveTo(122, 70, 114, 48); g.stroke();
    // Corpo arqueado mutante
    g.fillStyle = '#581c87';
    g.beginPath(); g.ellipse(66, 84, 38, 24, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#7e22ce';
    g.beginPath(); g.ellipse(62, 78, 30, 15, 0, 0, Math.PI * 2); g.fill();
    // Cristais/espinhos toxicos nas costas
    g.fillStyle = '#72f542';
    [[54, 44], [68, 40], [82, 46]].forEach(([sx, sy]) => {
      g.beginPath(); g.moveTo(sx - 6, sy + 20); g.lineTo(sx, sy); g.lineTo(sx + 6, sy + 20); g.fill();
    });
    // Focinho e dentes
    g.fillStyle = '#6b21a8';
    g.beginPath(); g.moveTo(14, 86); g.lineTo(44, 66); g.lineTo(44, 100); g.fill();
    g.fillStyle = '#ff2e63'; g.fillRect(28, 76, 8, 7);
    g.fillStyle = '#ffffff'; g.fillRect(16, 88, 6, 8); g.fillRect(24, 90, 5, 7);
    // Patas
    g.fillStyle = '#3b0764'; g.fillRect(36, 102, 16, 16); g.fillRect(76, 102, 16, 16);
    return c;
  }

  buildBatSprite128(frame) {
    const c = this.makeCanvas128();
    const g = c.getContext('2d');
    const wingY = frame === 0 ? 22 : 84;
    // Asas membranosas
    g.fillStyle = '#881337';
    g.beginPath();
    g.moveTo(64, 58); g.lineTo(8, wingY); g.lineTo(24, 74); g.lineTo(44, 68); g.closePath(); g.fill();
    g.beginPath();
    g.moveTo(64, 58); g.lineTo(120, wingY); g.lineTo(104, 74); g.lineTo(84, 68); g.closePath(); g.fill();
    // Ossatura da asa
    g.strokeStyle = '#fda4af'; g.lineWidth = 3;
    g.beginPath(); g.moveTo(64, 58); g.lineTo(10, wingY); g.moveTo(64, 58); g.lineTo(118, wingY); g.stroke();
    // Corpo central + orelhas
    g.fillStyle = '#4c0519';
    g.beginPath(); g.ellipse(64, 64, 20, 24, 0, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.moveTo(48, 46); g.lineTo(44, 24); g.lineTo(58, 42); g.fill();
    g.beginPath(); g.moveTo(80, 46); g.lineTo(84, 24); g.lineTo(70, 42); g.fill();
    // Olhos luminosos + presas
    g.fillStyle = '#facc15'; g.fillRect(54, 56, 7, 7); g.fillRect(67, 56, 7, 7);
    g.fillStyle = '#ffffff'; g.fillRect(57, 70, 4, 8); g.fillRect(67, 70, 4, 8);
    return c;
  }

  buildKnightSprite128() {
    const c = this.makeCanvas128();
    const g = c.getContext('2d');
    // Capa escarlate atras
    g.fillStyle = '#881337';
    g.beginPath(); g.moveTo(76, 34); g.lineTo(116, 114); g.lineTo(66, 112); g.closePath(); g.fill();
    // Pernas blindadas
    g.fillStyle = '#334155'; g.fillRect(42, 84, 18, 38); g.fillRect(68, 84, 18, 38);
    g.fillStyle = '#94a3b8'; g.fillRect(44, 86, 6, 34); g.fillRect(70, 86, 6, 34);
    // Peitoral de aco + detalhe dourado
    g.fillStyle = '#475569'; g.fillRect(34, 38, 60, 50);
    g.fillStyle = '#cbd5e1'; g.fillRect(38, 40, 22, 42);
    g.fillStyle = '#f5c542'; g.fillRect(34, 72, 60, 6);
    // Ombreiras grandes
    g.fillStyle = '#64748b'; g.fillRect(24, 34, 22, 20); g.fillRect(82, 34, 22, 20);
    // Elmo com chifres
    g.fillStyle = '#1e293b'; g.fillRect(42, 10, 44, 32);
    g.fillStyle = '#94a3b8'; g.fillRect(44, 12, 18, 28);
    g.fillStyle = '#e2e8f0'; // chifres
    g.beginPath(); g.moveTo(42, 18); g.lineTo(24, 4); g.lineTo(44, 10); g.fill();
    g.beginPath(); g.moveTo(86, 18); g.lineTo(104, 4); g.lineTo(84, 10); g.fill();
    // Visor vermelho brilhante
    g.fillStyle = '#ff2e63'; g.fillRect(44, 23, 26, 5);
    // Espada larga pesada na frente
    g.fillStyle = '#e2e8f0'; g.fillRect(10, 20, 12, 76);
    g.fillStyle = '#2de2e6'; g.fillRect(13, 24, 4, 68);
    g.fillStyle = '#f5c542'; g.fillRect(4, 92, 24, 8);
    return c;
  }

  buildBossSprite128() {
    const c = this.makeCanvas128();
    const g = c.getContext('2d');
    // Aura escarlate de chefe
    const aura = g.createRadialGradient(64, 64, 14, 64, 64, 62);
    aura.addColorStop(0, 'rgba(255, 30, 86, 0.42)');
    aura.addColorStop(1, 'rgba(255, 30, 86, 0)');
    g.fillStyle = aura; g.fillRect(0, 0, 128, 128);
    // Capa real rasgada
    g.fillStyle = '#7f1d1d';
    g.beginPath(); g.moveTo(30, 32); g.lineTo(120, 122); g.lineTo(22, 122); g.closePath(); g.fill();
    // Armadura colossal negra e dourada
    g.fillStyle = '#1f1024'; g.fillRect(30, 36, 68, 66);
    g.fillStyle = '#4c1d3d'; g.fillRect(34, 40, 30, 56);
    // Nucleo runico brilhante no peito
    g.fillStyle = '#ff2e63';
    g.beginPath(); g.arc(64, 64, 11, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#fff1f2';
    g.beginPath(); g.arc(64, 64, 5, 0, Math.PI * 2); g.fill();
    // Ombreiras com espinhos dourados
    g.fillStyle = '#f5c542';
    g.fillRect(18, 30, 26, 22); g.fillRect(84, 30, 26, 22);
    g.beginPath(); g.moveTo(22, 30); g.lineTo(14, 12); g.lineTo(34, 30); g.fill();
    g.beginPath(); g.moveTo(106, 30); g.lineTo(114, 12); g.lineTo(94, 30); g.fill();
    // Cabeca + Coroa de Ferro Flamejante
    g.fillStyle = '#0f0714'; g.fillRect(42, 10, 44, 30);
    g.fillStyle = '#f5c542';
    g.beginPath();
    g.moveTo(40, 14); g.lineTo(44, 0); g.lineTo(54, 12);
    g.lineTo(64, 0); g.lineTo(74, 12); g.lineTo(84, 0); g.lineTo(88, 14);
    g.closePath(); g.fill();
    // Olhos flamejantes
    g.fillStyle = '#2de2e6'; g.fillRect(48, 22, 11, 6); g.fillRect(69, 22, 11, 6);
    // Pernas
    g.fillStyle = '#2e1036'; g.fillRect(36, 98, 20, 26); g.fillRect(72, 98, 20, 26);
    // Espada Colossal Flamejante
    g.fillStyle = '#ff4769'; g.fillRect(4, 10, 14, 92);
    g.fillStyle = '#fff3b0'; g.fillRect(8, 14, 6, 84);
    g.fillStyle = '#f5c542'; g.fillRect(0, 96, 24, 10);
    return c;
  }

  getEnemySprite(type, time) {
    if (type === 'BAT') {
      return Math.floor(time * 9) % 2 === 0 ? this.spriteCache.BAT_0 : this.spriteCache.BAT_1;
    }
    return this.spriteCache[type] || this.spriteCache.ZOMBIE;
  }

  // =========================================================================
  // CENARIO PARALLAX 5 CAMADAS + ILUMINACAO VOLUMETRICA (DEAD CELLS VIBE)
  // =========================================================================
  drawParallaxBackground(ctx, camX, stageIndex, time, ambientLight = 0.6) {
    const theme = this.getStageTheme(stageIndex);
    const W = 960, H = 540;

    // 0. Ceu gotico em 3 tons
    const sky = ctx.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, theme.skyTop);
    sky.addColorStop(0.55, theme.skyMid);
    sky.addColorStop(1, theme.skyBot);
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, H);

    // Estrelas cintilantes
    this.stars.forEach((s) => {
      const alpha = 0.25 + Math.abs(Math.sin(time * 1.8 + s.phase)) * 0.65;
      ctx.fillStyle = `rgba(255,255,255,${alpha.toFixed(2)})`;
      const sx = ((s.x - camX * 0.03) % W + W) % W;
      ctx.fillRect(sx, s.y, s.size, s.size);
    });

    // 1. Lua / Relogio Colossal com halo atmosferico
    const moonX = 720 - ((camX * 0.05) % 920);
    const moonY = 120;
    const halo = ctx.createRadialGradient(moonX, moonY, 20, moonX, moonY, 175);
    halo.addColorStop(0, theme.trim);
    halo.addColorStop(0.35, 'rgba(255,255,255,0.08)');
    halo.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.save();
    ctx.globalAlpha = 0.32;
    ctx.fillStyle = halo;
    ctx.beginPath(); ctx.arc(moonX, moonY, 175, 0, Math.PI * 2); ctx.fill();

    // Disco da Lua / Mostrador
    ctx.globalAlpha = 0.5;
    ctx.fillStyle = theme.trim;
    ctx.beginPath(); ctx.arc(moonX, moonY, stageIndex === 2 ? 78 : 54, 0, Math.PI * 2); ctx.fill();

    if (stageIndex === 2) {
      // Engrenagens e ponteiros da Torre do Relogio
      ctx.strokeStyle = '#1b0714';
      ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(moonX, moonY, 68, 0, Math.PI * 2); ctx.stroke();
      for (let i = 0; i < 12; i++) {
        const ang = (i / 12) * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(moonX + Math.cos(ang) * 58, moonY + Math.sin(ang) * 58);
        ctx.lineTo(moonX + Math.cos(ang) * 68, moonY + Math.sin(ang) * 68);
        ctx.stroke();
      }
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(moonX, moonY);
      ctx.lineTo(moonX + Math.cos(time * 0.4) * 44, moonY + Math.sin(time * 0.4) * 44);
      ctx.moveTo(moonX, moonY);
      ctx.lineTo(moonX + Math.cos(time * 1.9) * 60, moonY + Math.sin(time * 1.9) * 60);
      ctx.stroke();
    }
    ctx.restore();

    // 2. Silhueta de torres e castelos distantes (paralaxe 0.14)
    const castleSpan = 240;
    const offCast = -((camX * 0.14) % castleSpan);
    for (let x = offCast - castleSpan; x < W + castleSpan; x += castleSpan) {
      ctx.fillStyle = 'rgba(7, 9, 18, 0.58)';
      ctx.fillRect(x + 20, 180, 74, H - 180);
      // Ameias da torre
      for (let m = 0; m < 4; m++) ctx.fillRect(x + 20 + m * 20, 168, 12, 14);
      // Torre pontiaguda secundaria
      ctx.fillRect(x + 135, 225, 58, H - 225);
      ctx.beginPath();
      ctx.moveTo(x + 130, 225); ctx.lineTo(x + 164, 150); ctx.lineTo(x + 198, 225); ctx.fill();
      // Janela vitral brilhante
      ctx.fillStyle = theme.stainedGlass;
      ctx.globalAlpha = 0.25;
      ctx.fillRect(x + 50, 215, 14, 34);
      ctx.fillRect(x + 158, 255, 12, 26);
      ctx.globalAlpha = 1;
    }

    // 3. Arcos de catedral + vitrais + estandartes rasgados (paralaxe 0.28)
    const archSpan = 220;
    const offArch = -((camX * 0.28) % archSpan);
    for (let x = offArch - archSpan; x < W + archSpan; x += archSpan) {
      ctx.fillStyle = 'rgba(9, 12, 24, 0.72)';
      ctx.fillRect(x, 60, 38, H - 60);
      // Arco pontudo gotico
      ctx.beginPath();
      ctx.moveTo(x + 38, 145);
      ctx.quadraticCurveTo(x + 110, 48, x + 220, 145);
      ctx.lineTo(x + 220, 50);
      ctx.lineTo(x + 38, 50);
      ctx.closePath();
      ctx.fill();

      // Estandarte pendurado ondulando ao vento
      const sway = Math.sin(time * 2.5 + x * 0.02) * 5;
      ctx.fillStyle = theme.bannerColor;
      ctx.beginPath();
      ctx.moveTo(x + 106, 95);
      ctx.lineTo(x + 144, 95);
      ctx.lineTo(x + 142 + sway, 205);
      ctx.lineTo(x + 125 + sway, 186);
      ctx.lineTo(x + 108 + sway, 208);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = theme.bannerTrim;
      ctx.fillRect(x + 106, 95, 38, 5);
    }

    // 4. Correntes e Tochas Volumetricas de Parede (paralaxe 0.48)
    const torchSpan = 270;
    const offTorch = -((camX * 0.48) % torchSpan);
    for (let x = offTorch - torchSpan; x < W + torchSpan; x += torchSpan) {
      // Corrente com elos
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.24)';
      ctx.lineWidth = 3;
      const chainSway = Math.sin(time * 1.6 + x) * 4;
      ctx.beginPath();
      ctx.moveTo(x + 56, 0);
      ctx.quadraticCurveTo(x + 56 + chainSway, 110, x + 56 + chainSway * 1.4, 210);
      ctx.stroke();

      // Tocha com halo volumetrico (reage a luminosidade da camera!)
      const tx = x + 162;
      const ty = 212;
      const flick = 0.88 + Math.sin(time * 13 + x) * 0.12;
      const glowR = (76 + (1 - ambientLight) * 38) * flick;

      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const tg = ctx.createRadialGradient(tx, ty - 6, 3, tx, ty - 6, glowR);
      tg.addColorStop(0, theme.torchCore);
      tg.addColorStop(0.28, theme.torchMid);
      tg.addColorStop(1, theme.torchOuter);
      ctx.fillStyle = tg;
      ctx.beginPath(); ctx.arc(tx, ty - 6, glowR, 0, Math.PI * 2); ctx.fill();
      ctx.restore();

      // Suporte de ferro forjado da tocha
      ctx.fillStyle = '#111626';
      ctx.fillRect(tx - 5, ty, 10, 26);
      ctx.fillStyle = '#475569';
      ctx.fillRect(tx - 9, ty - 2, 18, 5);
      // Chama animada
      ctx.fillStyle = theme.torchMid;
      ctx.beginPath();
      ctx.moveTo(tx - 6, ty - 2);
      ctx.lineTo(tx + Math.sin(time * 16 + x) * 3, ty - 22 * flick);
      ctx.lineTo(tx + 6, ty - 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(tx - 2, ty - 10, 4, 7);
    }

    // 5. Nevoa atmosferica rasteira na parte inferior
    const fog = ctx.createLinearGradient(0, H - 150, 0, H);
    fog.addColorStop(0, 'rgba(0,0,0,0)');
    fog.addColorStop(1, theme.fogColor);
    ctx.fillStyle = fog;
    ctx.fillRect(0, H - 150, W, 150);
  }

  // Pós-processamento cinematográfico (Vinheta + Penumbra da Câmera + Flash de Dano)
  drawPostProcessing(ctx, damageFlash = 0, ambientLight = 0.6) {
    const W = 960, H = 540;
    // Vinheta gotica
    const vig = ctx.createRadialGradient(W / 2, H / 2, H * 0.36, W / 2, H / 2, W * 0.66);
    vig.addColorStop(0, 'rgba(0,0,0,0)');
    const darkness = 0.42 + (1 - ambientLight) * 0.16;
    vig.addColorStop(1, `rgba(4, 6, 14, ${darkness.toFixed(2)})`);
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, W, H);

    // Flash vermelho nas bordas ao receber dano
    if (damageFlash > 0) {
      const df = ctx.createRadialGradient(W / 2, H / 2, H * 0.25, W / 2, H / 2, W * 0.65);
      df.addColorStop(0, 'rgba(233, 69, 96, 0)');
      df.addColorStop(1, `rgba(233, 69, 96, ${(damageFlash * 0.65).toFixed(2)})`);
      ctx.fillStyle = df;
      ctx.fillRect(0, 0, W, H);
    }
  }
}

window.textureForge = new TextureForge128();
