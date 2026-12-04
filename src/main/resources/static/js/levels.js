window.createStages = function () {
  return [
    // =========================================================================
    // FASE 1: CELAS DOS CONDENADOS (Dificuldade: Iniciante / Introducao)
    // =========================================================================
    {
      id: 1,
      name: 'FASE 1 — CELAS DOS CONDENADOS',
      width: 3000,
      spawn: { x: 80, y: 380 },
      portal: { x: 2840, y: 340, w: 54, h: 100 },
      platforms: [
        { x: 0, y: 440, w: 620, h: 110 },
        { x: 300, y: 345, w: 140, h: 24 },
        { x: 700, y: 440, w: 460, h: 110 },
        { x: 820, y: 335, w: 150, h: 24 },
        { x: 1030, y: 265, w: 130, h: 24 },
        { x: 1250, y: 440, w: 520, h: 110 },
        { x: 1440, y: 340, w: 140, h: 24, moving: true, axis: 'x', range: 110, speed: 1.4 },
        { x: 1860, y: 440, w: 460, h: 110 },
        { x: 1960, y: 325, w: 160, h: 24 },
        { x: 2170, y: 255, w: 130, h: 24 },
        { x: 2410, y: 440, w: 590, h: 110 }
      ],
      hazards: [
        { x: 520, y: 422, w: 60, h: 18, type: 'SPIKES' },
        { x: 1380, y: 422, w: 72, h: 18, type: 'SPIKES' },
        { x: 2100, y: 422, w: 72, h: 18, type: 'SPIKES' }
      ],
      coins: [
        { x: 220, y: 400 }, { x: 260, y: 400 }, { x: 340, y: 305 }, { x: 390, y: 305 },
        { x: 860, y: 295 }, { x: 910, y: 295 }, { x: 1080, y: 225 },
        { x: 1480, y: 295 }, { x: 1530, y: 295 }, { x: 1990, y: 285 },
        { x: 2040, y: 285 }, { x: 2210, y: 215 }, { x: 2580, y: 400 }, { x: 2630, y: 400 }
      ],
      cells: [
        { x: 1090, y: 215 }, { x: 2235, y: 205 }, { x: 2740, y: 390 }
      ],
      potions: [
        { x: 1710, y: 402 }
      ],
      enemies: [
        { type: 'ZOMBIE', x: 430, y: 400, minX: 280, maxX: 500, hp: 50, speed: 75, dmg: 16 },
        { type: 'ZOMBIE', x: 920, y: 400, minX: 740, maxX: 1100, hp: 55, speed: 85, dmg: 16 },
        { type: 'ARCHER', x: 1640, y: 400, minX: 1560, maxX: 1720, hp: 45, speed: 45, dmg: 18 },
        { type: 'ZOMBIE', x: 2010, y: 400, minX: 1890, maxX: 2080, hp: 60, speed: 95, dmg: 18 },
        { type: 'ARCHER', x: 2620, y: 400, minX: 2500, maxX: 2720, hp: 55, speed: 50, dmg: 18 }
      ]
    },

    // =========================================================================
    // FASE 2: ESGOTOS TOXICOS (Dificuldade: Intermediaria / Acido & Morcegos)
    // =========================================================================
    {
      id: 2,
      name: 'FASE 2 — ESGOTOS TÓXICOS',
      width: 3400,
      spawn: { x: 80, y: 360 },
      portal: { x: 3230, y: 310, w: 54, h: 100 },
      platforms: [
        { x: 0, y: 430, w: 460, h: 120 },
        { x: 540, y: 380, w: 180, h: 26 },
        { x: 810, y: 430, w: 500, h: 120 },
        { x: 940, y: 310, w: 140, h: 24, moving: true, axis: 'y', range: 65, speed: 1.7 },
        { x: 1410, y: 370, w: 170, h: 26, moving: true, axis: 'x', range: 130, speed: 1.8 },
        { x: 1740, y: 430, w: 520, h: 120 },
        { x: 1880, y: 310, w: 150, h: 24 },
        { x: 2100, y: 245, w: 150, h: 24 },
        { x: 2360, y: 360, w: 180, h: 26, moving: true, axis: 'x', range: 120, speed: 2.0 },
        { x: 2700, y: 410, w: 700, h: 140 },
        { x: 2850, y: 300, w: 140, h: 24 }
      ],
      hazards: [
        { x: 460, y: 470, w: 350, h: 70, type: 'ACID' },
        { x: 1080, y: 412, w: 80, h: 18, type: 'SPIKES' },
        { x: 1310, y: 470, w: 430, h: 70, type: 'ACID' },
        { x: 1960, y: 412, w: 84, h: 18, type: 'SPIKES' },
        { x: 2260, y: 470, w: 440, h: 70, type: 'ACID' }
      ],
      coins: [
        { x: 590, y: 340 }, { x: 640, y: 340 }, { x: 880, y: 390 }, { x: 980, y: 240 },
        { x: 1460, y: 325 }, { x: 1510, y: 325 }, { x: 1920, y: 270 }, { x: 2140, y: 205 },
        { x: 2190, y: 205 }, { x: 2420, y: 315 }, { x: 2890, y: 260 }, { x: 2940, y: 260 },
        { x: 3060, y: 370 }, { x: 3110, y: 370 }
      ],
      cells: [
        { x: 1010, y: 235 }, { x: 2170, y: 195 }, { x: 2920, y: 255 }, { x: 3150, y: 365 }
      ],
      potions: [
        { x: 1250, y: 392 }, { x: 2770, y: 372 }
      ],
      enemies: [
        { type: 'RAT', x: 300, y: 400, minX: 160, maxX: 430, hp: 55, speed: 145, dmg: 20 },
        { type: 'BAT', x: 680, y: 240, minX: 520, maxX: 840, hp: 45, speed: 115, dmg: 20 },
        { type: 'RAT', x: 920, y: 400, minX: 830, maxX: 1060, hp: 65, speed: 155, dmg: 22 },
        { type: 'ARCHER', x: 1200, y: 390, minX: 1170, maxX: 1280, hp: 65, speed: 55, dmg: 22 },
        { type: 'BAT', x: 1600, y: 220, minX: 1420, maxX: 1760, hp: 50, speed: 125, dmg: 22 },
        { type: 'RAT', x: 1850, y: 400, minX: 1760, maxX: 1940, hp: 70, speed: 160, dmg: 24 },
        { type: 'KNIGHT', x: 2980, y: 365, minX: 2800, maxX: 3160, hp: 115, speed: 95, dmg: 26 }
      ]
    },

    // =========================================================================
    // FASE 3: TORRE DO RELOGIO CARMESIM (Dificuldade: Alta + Guardiao Boss!)
    // =========================================================================
    {
      id: 3,
      name: 'FASE 3 — TORRE DO RELÓGIO CARMESIM',
      width: 3800,
      spawn: { x: 80, y: 370 },
      portal: { x: 3640, y: 320, w: 58, h: 100, lockedUntilBossDead: true },
      platforms: [
        { x: 0, y: 440, w: 460, h: 110 },
        { x: 550, y: 370, w: 150, h: 24, moving: true, axis: 'y', range: 80, speed: 2.0 },
        { x: 790, y: 330, w: 280, h: 28 },
        { x: 1160, y: 420, w: 480, h: 130 },
        { x: 1290, y: 295, w: 160, h: 24 },
        { x: 1730, y: 360, w: 160, h: 24, moving: true, axis: 'x', range: 140, speed: 2.3 },
        { x: 2050, y: 420, w: 500, h: 130 },
        { x: 2200, y: 290, w: 180, h: 24 },
        { x: 2630, y: 340, w: 150, h: 24, moving: true, axis: 'y', range: 70, speed: 2.1 },
        // Arena do Boss (Guardião da Cripta)
        { x: 2860, y: 420, w: 940, h: 130 },
        { x: 3020, y: 300, w: 140, h: 22 },
        { x: 3380, y: 300, w: 140, h: 22 }
      ],
      hazards: [
        { x: 1360, y: 402, w: 90, h: 18, type: 'SPIKES' },
        { x: 2240, y: 402, w: 90, h: 18, type: 'SPIKES' }
      ],
      coins: [
        { x: 600, y: 270 }, { x: 840, y: 290 }, { x: 900, y: 290 }, { x: 960, y: 290 },
        { x: 1340, y: 255 }, { x: 1390, y: 255 }, { x: 1780, y: 315 }, { x: 2250, y: 250 },
        { x: 2310, y: 250 }, { x: 2680, y: 250 }, { x: 3060, y: 260 }, { x: 3420, y: 260 }
      ],
      cells: [
        { x: 920, y: 280 }, { x: 1370, y: 245 }, { x: 2280, y: 240 }, { x: 3090, y: 250 }, { x: 3450, y: 250 }
      ],
      potions: [
        { x: 1580, y: 382 }, { x: 2910, y: 382 }
      ],
      enemies: [
        { type: 'KNIGHT', x: 860, y: 285, minX: 800, maxX: 1030, hp: 120, speed: 95, dmg: 26 },
        { type: 'BAT', x: 1120, y: 220, minX: 980, maxX: 1300, hp: 60, speed: 140, dmg: 24 },
        { type: 'ARCHER', x: 1540, y: 380, minX: 1480, maxX: 1620, hp: 75, speed: 60, dmg: 25 },
        { type: 'RAT', x: 2140, y: 390, minX: 2070, maxX: 2220, hp: 80, speed: 175, dmg: 26 },
        { type: 'KNIGHT', x: 2420, y: 375, minX: 2340, maxX: 2520, hp: 135, speed: 105, dmg: 28 },
        { type: 'BAT', x: 2740, y: 210, minX: 2560, maxX: 2900, hp: 65, speed: 150, dmg: 26 },
        // MINI-BOSS FINAL
        { type: 'BOSS', x: 3320, y: 350, minX: 2940, maxX: 3580, hp: 360, speed: 120, dmg: 32 }
      ]
    }
  ];
};
