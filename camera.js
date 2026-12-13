// Handles Mobile Camera Stream, Freeze Mode, and Motion Auto-Lock
const CameraManager = {
  video: document.getElementById('video'),
  statusBanner: document.getElementById('statusBanner'),
  motionBadge: document.getElementById('motionBadge'),
  snapBtn: document.getElementById('snapBtn'),
  streamStarted: false,
  frozen: false,
  moving: false,
  settleTimer: null,

  init() {
    document.getElementById('startCamBtn').addEventListener('click', () => this.startCamera());
    this.snapBtn.addEventListener('click', () => this.toggleFreeze());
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
      this.statusBanner.textContent = "LOCKED — DRAG DOTS TO SEAMS";

      // Request iOS Safari motion permission if required
      if (typeof DeviceMotionEvent !== 'undefined' && typeof DeviceMotionEvent.requestPermission === 'function') {
        DeviceMotionEvent.requestPermission().catch(() => {});
      }
    } catch (err) {
      this.statusBanner.textContent = "CAMERA BLOCKED — USING GUIDE GRID";
    }
  },

  toggleFreeze() {
    if (!this.streamStarted) return;
    this.frozen = !this.frozen;

    if (this.frozen) {
      this.video.pause();
      this.snapBtn.textContent = "▶ Resume Live";
      this.statusBanner.textContent = "PHOTO FROZEN FOR PINNING";
    } else {
      this.video.play();
      this.snapBtn.textContent = "❄️ Freeze Photo";
      this.statusBanner.textContent = "AUTO-LOCKED";
    }
  },

  setupMotionSensor() {
    window.addEventListener('devicemotion', (e) => {
      if (this.frozen) return;
      const acc = e.acceleration || e.accelerationIncludingGravity;
      if (!acc) return;

      const mag = Math.sqrt((acc.x || 0) ** 2 + (acc.y || 0) ** 2 + (acc.z || 0) ** 2);
      if (Math.abs(mag - 9.8) > 2.6) {
        this.moving = true;
        this.statusBanner.textContent = "MOVING — HOLDING FOR RELOCK...";
        this.statusBanner.classList.add('moving');
        this.motionBadge.textContent = "RELOCKING...";

        clearTimeout(this.settleTimer);
        this.settleTimer = setTimeout(() => {
          this.moving = false;
          this.statusBanner.textContent = "AUTO-LOCKED ON TARGET";
          this.statusBanner.classList.remove('moving');
          this.motionBadge.textContent = "LOCKED";
        }, 650);
      }
    });
  }
};
