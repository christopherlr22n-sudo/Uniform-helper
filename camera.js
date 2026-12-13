// Handles Photo-First Capture, Uniform Color Detection (Khaki vs Dress Blues), and Auto-Relock
const CameraManager = {
  video: document.getElementById('video'),
  photoCanvas: document.getElementById('photoCanvas'),
  statusBanner: document.getElementById('statusBanner'),
  uniformBadge: document.getElementById('uniformBadge'),
  startCamBtn: document.getElementById('startCamBtn'),
  snapBtn: document.getElementById('snapBtn'),
  retakeBtn: document.getElementById('retakeBtn'),
  resetBtn: document.getElementById('resetBtn'),

  streamStarted: false,
  photoTaken: false,
  uniformType: 'KHAKI', // 'KHAKI' or 'DRESS_BLUES'
  moving: false,
  settleTimer: null,

  init() {
    this.startCamBtn.addEventListener('click', () => this.startCamera());
    this.snapBtn.addEventListener('click', () => this.capturePhoto());
    this.retakeBtn.addEventListener('click', () => this.retakePhoto());
    this.setupMotionSensor();
  },

  async startCamera() {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: 'environment' } },
        audio: false
      });
      this.video.srcObject = stream;
      this.streamStarted = true;
      this.photoTaken = false;

      this.startCamBtn.style.display = 'none';
      this.snapBtn.style.display = 'inline-block';
      this.retakeBtn.style.display = 'none';
      this.resetBtn.style.display = 'none';
      this.statusBanner.textContent = "FRAME UNIFORM & TAP SNAP PHOTO";

      if (typeof DeviceMotionEvent !== 'undefined' && typeof DeviceMotionEvent.requestPermission === 'function') {
        DeviceMotionEvent.requestPermission().catch(() => {});
      }
    } catch (err) {
      // Fallback if camera is blocked so user can still test overlays
      this.photoTaken = true;
      this.resetBtn.style.display = 'inline-block';
      this.statusBanner.textContent = "DEMO MODE — DRAG DOTS TO TEST";
    }
  },

  capturePhoto() {
    if (!this.streamStarted) return;

    const w = this.photoCanvas.width = this.video.videoWidth || this.video.clientWidth;
    const h = this.photoCanvas.height = this.video.videoHeight || this.video.clientHeight;
    const pCtx = this.photoCanvas.getContext('2d');
    pCtx.drawImage(this.video, 0, 0, w, h);

    // Detect Khaki vs Service Dress Blues from center fabric pixels
    this.detectUniformColor(pCtx, w, h);

    this.photoTaken = true;
    this.video.style.display = 'none';
    this.photoCanvas.style.display = 'block';

    this.snapBtn.style.display = 'none';
    this.retakeBtn.style.display = 'inline-block';
    this.resetBtn.style.display = 'inline-block';

    this.statusBanner.textContent = `${this.uniformType === 'DRESS_BLUES' ? 'DRESS BLUES' : 'KHAKI'} DETECTED — DRAG DOTS TO SEAMS`;
  },

  retakePhoto() {
    this.photoTaken = false;
    this.video.style.display = 'block';
    this.photoCanvas.style.display = 'none';

    this.snapBtn.style.display = 'inline-block';
    this.retakeBtn.style.display = 'none';
    this.resetBtn.style.display = 'none';
    this.uniformBadge.textContent = "READY TO SCAN";
    this.statusBanner.textContent = "FRAME UNIFORM & TAP SNAP PHOTO";
  },

  detectUniformColor(pCtx, w, h) {
    try {
      // Sample a 60x60 patch near the center of the captured photo
      const sampleSize = 60;
      const sx = Math.max(0, Math.floor(w / 2 - sampleSize / 2));
      const sy = Math.max(0, Math.floor(h / 2 - sampleSize / 2));
      const imgData = pCtx.getImageData(sx, sy, sampleSize, sampleSize).data;

      let rSum = 0, gSum = 0, bSum = 0, count = 0;
      for (let i = 0; i < imgData.length; i += 4) {
        rSum += imgData[i];
        gSum += imgData[i + 1];
        bSum += imgData[i + 2];
        count++;
      }

      const rAvg = rSum / count;
      const gAvg = gSum / count;
      const bAvg = bSum / count;
      const brightness = (rAvg + gAvg + bAvg) / 3;

      // Dark navy/black fabric has low brightness (< 95) and blue >= red
      if (brightness < 95 && bAvg >= rAvg * 0.85) {
        this.uniformType = 'DRESS_BLUES';
        this.uniformBadge.textContent = "DRESS BLUES DETECTED";
        this.uniformBadge.style.borderColor = "#f5b700";
        this.uniformBadge.style.color = "#f5b700";
      } else {
        this.uniformType = 'KHAKI';
        this.uniformBadge.textContent = "KHAKI DETECTED";
        this.uniformBadge.style.borderColor = "#00f5d4";
        this.uniformBadge.style.color = "#00f5d4";
      }
    } catch (e) {
      this.uniformType = 'KHAKI';
    }
  },

  setupMotionSensor() {
    window.addEventListener('devicemotion', (e) => {
      if (this.photoTaken) return;
      const acc = e.acceleration || e.accelerationIncludingGravity;
      if (!acc) return;

      const mag = Math.sqrt((acc.x || 0) ** 2 + (acc.y || 0) ** 2 + (acc.z || 0) ** 2);
      if (Math.abs(mag - 9.8) > 2.8) {
        this.moving = true;
        clearTimeout(this.settleTimer);
        this.settleTimer = setTimeout(() => {
          this.moving = false;
        }, 500);
      }
    });
  }
};
