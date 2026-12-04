class DeviceSensorsManager {
  constructor() {
    // 1. Giroscopio
    this.gyroActive = false;
    this.gamma = 0;
    this.beta = 0;
    this.gyroSensitivity = 1.0;
    this.gyroRollCooldown = 0;
    this.onGyroRollCallback = null;

    // 2. Camera
    this.camActive = false;
    this.camStream = null;
    this.avatarDataUrl = null;
    this.ambientLight = 0.6; // 0 = escuro (bonus furtivo), 1 = claro

    // 3. Microfone
    this.micActive = false;
    this.micStream = null;
    this.micAnalyser = null;
    this.micAudioCtx = null;
    this.micLevel = 0;
    this.micThreshold = 0.25;
    this.onWarCryCallback = null;
    this.lastCryTrigger = 0;

    // 4. GPS
    this.gpsActive = false;
    this.latitude = null;
    this.longitude = null;
    this.biome = {
      biomeName: 'Celas Sombrias',
      buffDescription: 'Ative o GPS para liberar o buff do clima real',
      damageMultiplier: 1.0,
      speedMultiplier: 1.0,
      xpMultiplier: 1.0,
      critBonus: 0
    };

    // 5. Internet
    this.netOnline = navigator.onLine;
    this.setupNetworkListeners();
  }

  setupNetworkListeners() {
    window.addEventListener('online', async () => {
      this.netOnline = true;
      this.updatePills();
      const synced = await window.gameApi.flushOfflineQueue();
      if (synced > 0 && window.showToast) {
        window.showToast(`🌐 Internet voltou! ${synced} partida(s) sincronizada(s).`);
      }
    });
    window.addEventListener('offline', () => {
      this.netOnline = false;
      this.updatePills();
      if (window.showToast) window.showToast('⚠️ Modo Offline: progresso será salvo localmente.');
    });
  }

  async enableGyroscope() {
    const statusEl = document.getElementById('gyroStatus');
    try {
      if (typeof DeviceOrientationEvent !== 'undefined' && typeof DeviceOrientationEvent.requestPermission === 'function') {
        const perm = await DeviceOrientationEvent.requestPermission();
        if (perm !== 'granted') throw new Error('Permissão negada no iOS');
      }
      if (!('DeviceOrientationEvent' in window)) {
        throw new Error('Navegador sem suporte a Giroscópio');
      }

      window.addEventListener('deviceorientation', (e) => {
        // Ajusta conforme orientacao da tela (paisagem vs retrato)
        const landscape = window.innerWidth > window.innerHeight;
        this.gamma = landscape ? (e.beta || 0) : (e.gamma || 0);
        this.beta = landscape ? (e.gamma || 0) : (e.beta || 0);

        const gEl = document.getElementById('gyroGammaVal');
        const bEl = document.getElementById('gyroBetaVal');
        if (gEl) gEl.textContent = `${Math.round(this.gamma)}°`;
        if (bEl) bEl.textContent = `${Math.round(this.beta)}°`;
      });

      window.addEventListener('devicemotion', (e) => {
        const acc = e.accelerationIncludingGravity;
        if (!acc) return;
        const mag = Math.sqrt((acc.x || 0) ** 2 + (acc.y || 0) ** 2 + (acc.z || 0) ** 2);
        const now = performance.now();
        if (mag > 22 && now - this.gyroRollCooldown > 1000) {
          this.gyroRollCooldown = now;
          if (this.onGyroRollCallback) this.onGyroRollCallback();
        }
      });

      this.gyroActive = true;
      if (statusEl) statusEl.textContent = '✅ Giroscópio ativo! Incline para mover ou sacuda para rolar.';
      this.updatePills();
      return true;
    } catch (err) {
      if (statusEl) statusEl.textContent = '⚠️ ' + err.message + ' (use HTTPS no celular)';
      return false;
    }
  }

  getGyroMoveAxis() {
    if (!this.gyroActive) return 0;
    const deadzone = 7;
    if (Math.abs(this.gamma) < deadzone) return 0;
    const norm = Math.max(-1, Math.min(1, (this.gamma / 28) * this.gyroSensitivity));
    return norm;
  }

  async startCamera() {
    const statusEl = document.getElementById('camStatus');
    const video = document.getElementById('cameraVideo');
    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        throw new Error('Câmera indisponível (abra via HTTPS no celular)');
      }
      this.camStream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user', width: 240, height: 180 },
        audio: false
      });
      video.srcObject = this.camStream;
      this.camActive = true;
      if (statusEl) statusEl.textContent = '✅ Câmera ativa! Clique em Capturar Avatar 128x128.';
      this.updatePills();
      this.startAmbientLightSampling();
      return true;
    } catch (err) {
      if (statusEl) statusEl.textContent = '⚠️ ' + err.message;
      return false;
    }
  }

  startAmbientLightSampling() {
    const sampleCanvas = document.createElement('canvas');
    sampleCanvas.width = 16;
    sampleCanvas.height = 16;
    const sctx = sampleCanvas.getContext('2d');
    const video = document.getElementById('cameraVideo');

    setInterval(() => {
      if (!this.camActive || !video || video.readyState < 2) return;
      sctx.drawImage(video, 0, 0, 16, 16);
      const data = sctx.getImageData(0, 0, 16, 16).data;
      let sum = 0;
      for (let i = 0; i < data.length; i += 4) {
        sum += (0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2]) / 255;
      }
      this.ambientLight = sum / (16 * 16);
    }, 1200);
  }

  capturePixelAvatar() {
    const video = document.getElementById('cameraVideo');
    const outCanvas = document.getElementById('cameraPixelCanvas');
    if (!this.camActive || !video || video.readyState < 2) {
      return null;
    }

    // HD Pixel Art 128x128 (grade 32x32 estilizada -> upscale crisp 128x128)
    const tmp = document.createElement('canvas');
    tmp.width = 32;
    tmp.height = 32;
    const tctx = tmp.getContext('2d');
    tctx.drawImage(video, 0, 0, 32, 32);
    const img = tctx.getImageData(0, 0, 32, 32);
    const d = img.data;
    for (let i = 0; i < d.length; i += 4) {
      d[i] = Math.min(255, Math.round(d[i] / 28) * 28 + 6);
      d[i + 1] = Math.round(d[i + 1] / 28) * 28;
      d[i + 2] = Math.min(255, Math.round(d[i + 2] / 24) * 24 + 14);
    }
    tctx.putImageData(img, 0, 0);

    outCanvas.width = 128;
    outCanvas.height = 128;
    const octx = outCanvas.getContext('2d');
    octx.imageSmoothingEnabled = false;
    octx.clearRect(0, 0, 128, 128);
    octx.drawImage(tmp, 0, 0, 128, 128);

    // Moldura gotica dupla ciano + dourada
    octx.strokeStyle = '#2de2e6';
    octx.lineWidth = 4;
    octx.strokeRect(2, 2, 124, 124);
    octx.strokeStyle = '#f5c542';
    octx.lineWidth = 2;
    octx.strokeRect(6, 6, 116, 116);

    this.avatarDataUrl = outCanvas.toDataURL('image/png');
    this.applyAvatarToUI(this.avatarDataUrl);
    return this.avatarDataUrl;
  }

  applyAvatarToUI(dataUrl) {
    if (!dataUrl) return;
    this.avatarDataUrl = dataUrl;
    const pairs = [
      ['hudAvatarImg', 'hudAvatarFallback'],
      ['menuAvatarImg', 'menuAvatarFallback'],
      ['deathAvatarImg', 'deathAvatarFallback']
    ];
    pairs.forEach(([imgId, fbId]) => {
      const img = document.getElementById(imgId);
      const fb = document.getElementById(fbId);
      if (img && fb) {
        img.src = dataUrl;
        img.classList.remove('hidden');
        fb.classList.add('hidden');
      }
    });
  }

  async enableMicrophone() {
    const statusEl = document.getElementById('micStatus');
    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        throw new Error('Microfone indisponível (use HTTPS no celular)');
      }
      this.micStream = await navigator.mediaDevices.getUserMedia({ audio: true, video: false });
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      this.micAudioCtx = new AudioCtx();
      const src = this.micAudioCtx.createMediaStreamSource(this.micStream);
      this.micAnalyser = this.micAudioCtx.createAnalyser();
      this.micAnalyser.fftSize = 256;
      src.connect(this.micAnalyser);

      this.micActive = true;
      if (statusEl) statusEl.textContent = '✅ Microfone ativo! Grite ou assopre para o Grito de Guerra!';
      this.updatePills();
      this.pollMicrophone();
      return true;
    } catch (err) {
      if (statusEl) statusEl.textContent = '⚠️ ' + err.message;
      return false;
    }
  }

  pollMicrophone() {
    if (!this.micActive || !this.micAnalyser) return;
    const buf = new Uint8Array(this.micAnalyser.frequencyBinCount);
    const tick = () => {
      if (!this.micActive) return;
      this.micAnalyser.getByteTimeDomainData(buf);
      let sum = 0;
      for (let i = 0; i < buf.length; i++) {
        const v = (buf[i] - 128) / 128;
        sum += v * v;
      }
      const rms = Math.sqrt(sum / buf.length);
      this.micLevel = Math.min(1, rms * 3.2);

      const pct = Math.round(this.micLevel * 100) + '%';
      const modalBar = document.getElementById('modalMicFill');
      const hudBar = document.getElementById('hudMicMeterFill');
      if (modalBar) modalBar.style.width = pct;
      if (hudBar) hudBar.style.width = pct;

      const now = performance.now();
      if (this.micLevel >= this.micThreshold && now - this.lastCryTrigger > 3500) {
        this.lastCryTrigger = now;
        if (this.onWarCryCallback) this.onWarCryCallback('MICROFONE');
      }
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }

  async enableGps() {
    const statusEl = document.getElementById('gpsStatus');
    const telEl = document.getElementById('gpsTelemetry');
    if (!('geolocation' in navigator)) {
      if (statusEl) statusEl.textContent = '⚠️ GPS não suportado neste navegador.';
      return null;
    }
    if (statusEl) statusEl.textContent = '⏳ Obtendo coordenadas GPS...';

    return new Promise((resolve) => {
      navigator.geolocation.getCurrentPosition(
        async (pos) => {
          this.latitude = Number(pos.coords.latitude.toFixed(5));
          this.longitude = Number(pos.coords.longitude.toFixed(5));
          this.gpsActive = true;
          try {
            const biome = await window.gameApi.fetchBiome(this.latitude, this.longitude);
            this.biome = biome;
            if (telEl) {
              telEl.textContent = `Lat: ${this.latitude}, Lon: ${this.longitude} | Bioma: ${biome.biomeName} (${biome.buffDescription})`;
            }
            if (statusEl) {
              statusEl.textContent = biome.liveWeatherFetched
                ? '✅ GPS + Clima em tempo real sincronizados!'
                : '✅ GPS ativo (Bioma por setor geográfico)!';
            }
            const hudBiome = document.getElementById('hudBiomeTag');
            if (hudBiome) hudBiome.textContent = `🌍 ${biome.biomeName}`;
            this.updatePills();
            resolve(biome);
          } catch {
            if (statusEl) statusEl.textContent = '✅ GPS obtido (modo offline).';
            this.updatePills();
            resolve(this.biome);
          }
        },
        (err) => {
          if (statusEl) statusEl.textContent = '⚠️ Permissão GPS negada ou indisponível (' + err.message + ').';
          resolve(null);
        },
        { enableHighAccuracy: true, timeout: 8000 }
      );
    });
  }

  getActiveSensorsList() {
    const used = [];
    if (this.netOnline) used.push('INTERNET');
    if (this.gyroActive) used.push('GIROSCOPIO');
    if (this.camActive || this.avatarDataUrl) used.push('CAMERA');
    if (this.micActive) used.push('MICROFONE');
    if (this.gpsActive) used.push('GPS');
    return used.join(',');
  }

  updatePills() {
    const toggle = (id, on) => {
      const el = document.getElementById(id);
      if (el) el.classList.toggle('on', !!on);
    };
    toggle('pillNet', this.netOnline);
    toggle('pillGyro', this.gyroActive);
    toggle('pillMic', this.micActive);
    toggle('pillGps', this.gpsActive);
    toggle('pillCam', this.camActive || !!this.avatarDataUrl);
  }

  shutdownAll() {
    if (this.camStream) {
      this.camStream.getTracks().forEach((t) => t.stop());
      this.camStream = null;
      this.camActive = false;
    }
    if (this.micStream) {
      this.micStream.getTracks().forEach((t) => t.stop());
      this.micStream = null;
      this.micActive = false;
    }
    if (this.micAudioCtx) {
      this.micAudioCtx.close().catch(() => {});
      this.micAudioCtx = null;
    }
    this.updatePills();
  }
}

window.sensors = new DeviceSensorsManager();
