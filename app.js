// Main UI Controller, Photo-First Framing Guide & Real Rank Insignia Drawing
const canvas = document.getElementById('overlay');
const ctx = canvas.getContext('2d');

const appState = {
  type: 'jbar',
  rank: 'E-2',
  ribbons: 3,
  anchors: [],
  draggingIdx: -1
};

function initRankSelect() {
  const select = document.getElementById('rankSelect');
  UNIFORM_SPECS.ranks.forEach(r => {
    const opt = document.createElement('option');
    opt.value = r.code;
    opt.textContent = r.title;
    if (r.default) opt.selected = true;
    select.appendChild(opt);
  });
}

function resetAnchors() {
  const mode = UNIFORM_SPECS.items[appState.type].mode;
  if (mode === 'collar') {
    appState.anchors = [
      { x: 0.50, y: 0.68, label: 'TIP' },
      { x: 0.25, y: 0.30, label: 'TOP EDGE' },
      { x: 0.75, y: 0.30, label: 'BOTTOM EDGE' }
    ];
  } else {
    appState.anchors = [
      { x: 0.20, y: 0.62, label: 'LEFT CORNER' },
      { x: 0.80, y: 0.62, label: 'RIGHT CORNER' }
    ];
  }
}

function updateInstructions() {
  const spec = UNIFORM_SPECS.items[appState.type];
  document.getElementById('sidePill').textContent = spec.side;
  document.getElementById('instructionText').innerHTML = spec.text;
}

function initUI() {
  initRankSelect();
  updateInstructions();
  resetAnchors();

  document.querySelectorAll('.item-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.item-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      appState.type = btn.dataset.type;

      document.getElementById('rankOptions').style.display = appState.type === 'rank' ? 'block' : 'none';
      document.getElementById('ribbonOptions').style.display = appState.type === 'ribbons' ? 'block' : 'none';

      updateInstructions();
      resetAnchors();
    });
  });

  document.getElementById('rankSelect').addEventListener('change', e => {
    appState.rank = e.target.value;
  });

  document.getElementById('ribbonCount').addEventListener('input', e => {
    appState.ribbons = parseInt(e.target.value, 10);
    const rows = Math.ceil(appState.ribbons / 3);
    document.getElementById('ribbonCountLabel').textContent =
      `${appState.ribbons} Ribbon${appState.ribbons > 1 ? 's' : ''} (${rows} Row${rows > 1 ? 's' : ''})`;
  });

  document.getElementById('resetBtn').addEventListener('click', resetAnchors);
}

// Touch & Mouse Dragging (Active only after photo is snapped)
function getPointerPos(e) {
  const rect = canvas.getBoundingClientRect();
  const clientX = e.touches ? e.touches[0].clientX : e.clientX;
  const clientY = e.touches ? e.touches[0].clientY : e.clientY;
  return {
    x: (clientX - rect.left) / rect.width,
    y: (clientY - rect.top) / rect.height
  };
}

canvas.addEventListener('pointerdown', e => {
  if (!CameraManager.photoTaken) return;
  const p = getPointerPos(e);
  appState.anchors.forEach((a, idx) => {
    if (Math.hypot(a.x - p.x, a.y - p.y) < 0.08) appState.draggingIdx = idx;
  });
});

canvas.addEventListener('pointermove', e => {
  if (appState.draggingIdx === -1 || !CameraManager.photoTaken) return;
  const p = getPointerPos(e);
  appState.anchors[appState.draggingIdx].x = Math.max(0.05, Math.min(0.95, p.x));
  appState.anchors[appState.draggingIdx].y = Math.max(0.05, Math.min(0.95, p.y));
});

window.addEventListener('pointerup', () => {
  appState.draggingIdx = -1;
});

// Draw Real Rank Insignia Shapes (E-1 through O-6)
function drawRankShape(ctx, rankCode, pxPerInch, primaryColor) {
  const s = pxPerInch; // 1 inch scale unit
  ctx.strokeStyle = primaryColor;
  ctx.fillStyle = 'rgba(245, 183, 0, 0.35)';
  ctx.lineWidth = 2.5;

  if (rankCode === 'E-1') {
    ctx.fillStyle = '#00f5d4';
    ctx.font = 'bold 13px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('NO COLLAR DEVICE (E-1)', 0, 0);
    return;
  }

  // E-2 & E-3: Diagonal Seaman Stripes
  if (rankCode === 'E-2' || rankCode === 'E-3') {
    const bars = rankCode === 'E-2' ? 2 : 3;
    const barW = 0.55 * s;
    const barH = 0.11 * s;
    const gap = 0.08 * s;
    const totalH = bars * barH + (bars - 1) * gap;

    ctx.save();
    ctx.rotate(-0.35); // Slight diagonal slant
    for (let i = 0; i < bars; i++) {
      const y = -totalH / 2 + i * (barH + gap);
      ctx.fillRect(-barW / 2, y, barW, barH);
      ctx.strokeRect(-barW / 2, y, barW, barH);
    }
    ctx.restore();
    return;
  }

  // E-4, E-5, E-6: Eagle + 1, 2, or 3 Chevrons
  if (rankCode === 'E-4' || rankCode === 'E-5' || rankCode === 'E-6') {
    const chevrons = rankCode === 'E-4' ? 1 : rankCode === 'E-5' ? 2 : 3;
    const w = 0.75 * s;
    const step = 0.16 * s;
    const startY = -0.15 * s;

    // Eagle symbol at top
    ctx.beginPath();
    ctx.moveTo(-0.28 * s, startY - 0.14 * s);
    ctx.quadraticCurveTo(0, startY - 0.28 * s, 0.28 * s, startY - 0.14 * s);
    ctx.lineTo(0, startY - 0.05 * s);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Chevrons pointing down
    for (let i = 0; i < chevrons; i++) {
      const y = startY + i * step;
      ctx.beginPath();
      ctx.moveTo(-w / 2, y);
      ctx.lineTo(0, y + 0.18 * s);
      ctx.lineTo(w / 2, y);
      ctx.lineTo(w / 2, y + 0.09 * s);
      ctx.lineTo(0, y + 0.27 * s);
      ctx.lineTo(-w / 2, y + 0.09 * s);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
    return;
  }

  // E-7, E-8, E-9: Anchor + 0, 1, or 2 Stars
  if (rankCode === 'E-7' || rankCode === 'E-8' || rankCode === 'E-9') {
    const stars = rankCode === 'E-7' ? 0 : rankCode === 'E-8' ? 1 : 2;
    const h = 0.85 * s;

    // Anchor shank & cross-bar
    ctx.beginPath();
    ctx.moveTo(0, -h * 0.35);
    ctx.lineTo(0, h * 0.42);
    ctx.moveTo(-0.22 * s, -h * 0.20);
    ctx.lineTo(0.22 * s, -h * 0.20);
    ctx.stroke();

    // Anchor curved flukes
    ctx.beginPath();
    ctx.arc(0, h * 0.15, 0.30 * s, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();

    // Top ring
    ctx.beginPath();
    ctx.arc(0, -h * 0.42, 0.08 * s, 0, Math.PI * 2);
    ctx.stroke();

    // Stars above anchor
    for (let i = 0; i < stars; i++) {
      const sx = stars === 1 ? 0 : (i === 0 ? -0.14 * s : 0.14 * s);
      const sy = -h * 0.58;
      ctx.beginPath();
      ctx.arc(sx, sy, 0.06 * s, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    return;
  }

  // O-1 through O-6: 1 to 6 Vertical Gold Officer Bars
  if (rankCode.startsWith('O-')) {
    const bars = parseInt(rankCode.split('-')[1], 10) || 1;
    const barW = 0.11 * s;
    const barH = 0.72 * s;
    const gap = 0.06 * s;
    const totalW = bars * barW + (bars - 1) * gap;

    for (let i = 0; i < bars; i++) {
      const x = -totalW / 2 + i * (barW + gap);
      ctx.fillRect(x, -barH / 2, barW, barH);
      ctx.strokeRect(x, -barH / 2, barW, barH);
    }
  }
}

// Before Photo Is Snapped: Draw Framing Target Guide Only
function drawFramingGuide(w, h) {
  const mode = UNIFORM_SPECS.items[appState.type].mode;
  ctx.save();
  ctx.strokeStyle = CameraManager.moving ? '#f5b700' : 'rgba(0, 245, 212, 0.8)';
  ctx.lineWidth = 2.5;
  ctx.setLineDash([10, 8]);

  if (mode === 'collar') {
    // Target triangle guide for collar
    ctx.beginPath();
    ctx.moveTo(w * 0.25, h * 0.30);
    ctx.lineTo(w * 0.50, h * 0.68);
    ctx.lineTo(w * 0.75, h * 0.30);
    ctx.stroke();
  } else {
    // Target horizontal pocket seam guide
    ctx.beginPath();
    ctx.moveTo(w * 0.20, h * 0.62);
    ctx.lineTo(w * 0.80, h * 0.62);
    ctx.stroke();
  }

  ctx.fillStyle = '#fff';
  ctx.font = 'bold 12px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('LINE UP SEAM HERE & TAP SNAP PHOTO', w / 2, h * 0.82);
  ctx.restore();
}

// Main Render Loop
function renderOverlay() {
  const w = canvas.width = canvas.clientWidth;
  const h = canvas.height = canvas.clientHeight;
  ctx.clearRect(0, 0, w, h);

  // Step A: If no photo taken yet, show framing guide only!
  if (!CameraManager.photoTaken) {
    drawFramingGuide(w, h);
    requestAnimationFrame(renderOverlay);
    return;
  }

  // Step B: Photo is snapped — draw full scaled alignment overlay!
  const dim = UNIFORM_SPECS.dimensions;
  const mode = UNIFORM_SPECS.items[appState.type].mode;
  const isBlues = CameraManager.uniformType === 'DRESS_BLUES';
  const seamColor = isBlues ? '#00f5d4' : '#00f5d4';
  const deviceColor = '#f5b700';

  if (mode === 'collar') {
    const [tip, edge1, edge2] = appState.anchors.map(a => ({ x: a.x * w, y: a.y * h }));

    ctx.save();
    ctx.strokeStyle = seamColor;
    ctx.lineWidth = 2.5;
    ctx.setLineDash([8, 6]);
    ctx.beginPath();
    ctx.moveTo(edge1.x, edge1.y);
    ctx.lineTo(tip.x, tip.y);
    ctx.lineTo(edge2.x, edge2.y);
    ctx.stroke();

    const v1x = edge1.x - tip.x, v1y = edge1.y - tip.y;
    const v2x = edge2.x - tip.x, v2y = edge2.y - tip.y;
    const len1 = Math.hypot(v1x, v1y) || 1;
    const len2 = Math.hypot(v2x, v2y) || 1;
    const bx = (v1x / len1) + (v2x / len2);
    const by = (v1y / len1) + (v2y / len2);
    const bLen = Math.hypot(bx, by) || 1;
    const ux = bx / bLen, uy = by / bLen;

    const pxPerInch = ((len1 + len2) / 2) / dim.collarEdgeVisibleIn;

    // Bisector Centerline
    ctx.strokeStyle = 'rgba(245, 183, 0, 0.85)';
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(tip.x, tip.y);
    ctx.lineTo(tip.x + ux * pxPerInch * 3.0, tip.y + uy * pxPerInch * 3.0);
    ctx.stroke();

    const center = {
      x: tip.x + ux * (dim.collarOffsetFromTipIn * pxPerInch),
      y: tip.y + uy * (dim.collarOffsetFromTipIn * pxPerInch)
    };
    const angle = Math.atan2(uy, ux);

    ctx.setLineDash([]);
    ctx.translate(center.x, center.y);
    ctx.rotate(angle + Math.PI / 2);

    if (appState.type === 'jbar') {
      const bw = dim.jbarWidthIn * pxPerInch;
      const bh = dim.jbarHeightIn * pxPerInch;
      ctx.strokeStyle = deviceColor;
      ctx.fillStyle = 'rgba(245, 183, 0, 0.3)';
      ctx.lineWidth = 3;
      ctx.fillRect(-bw / 2, -bh / 2, bw, bh);
ctx.strokeRect(-bw / 2, -bh / 2, bw, bh);
ctx.fillStyle = '#fff';
ctx.font = 'bold 12px sans-serif';
ctx.textAlign = 'center';
ctx.fillText('J-BAR', 0, 4);
} else if (appState.type === 'rank') {
drawRankShape(ctx, appState.rank, pxPerInch, deviceColor);
}
ctx.restore();
} else {
const [pLeft, pRight] = appState.anchors.map(a => ({ x: a.x * w, y: a.y * h }));
const dx = pRight.x - pLeft.x;
const dy = pRight.y - pLeft.y;
const pocketWidthPx = Math.hypot(dx, dy) || 1;
const pxPerInch = pocketWidthPx / dim.pocketWidthIn;
const angle = Math.atan2(dy, dx);
ctx.save();
ctx.strokeStyle = seamColor;
ctx.lineWidth = 3;
ctx.setLineDash([8, 6]);
ctx.beginPath();
ctx.moveTo(pLeft.x, pLeft.y);
ctx.lineTo(pRight.x, pRight.y);
ctx.stroke();
const midX = (pLeft.x + pRight.x) / 2;
const midY = (pLeft.y + pRight.y) / 2;
ctx.translate(midX, midY);
ctx.rotate(angle);
ctx.setLineDash([]);
const gapPx = dim.pocketGapAboveIn * pxPerInch;
if (appState.type === 'nametag') {
const nw = dim.nameTagWidthIn * pxPerInch;
const nh = dim.nameTagHeightIn * pxPerInch;
ctx.strokeStyle = deviceColor;
ctx.fillStyle = 'rgba(245, 183, 0, 0.3)';
ctx.lineWidth = 3;
ctx.fillRect(-nw / 2, -gapPx - nh, nw, nh);
ctx.strokeRect(-nw / 2, -gapPx - nh, nw, nh);
ctx.fillStyle = '#fff';
ctx.font = 'bold 12px sans-serif';
ctx.textAlign = 'center';
ctx.fillText('NAME TAG (1/4" ABOVE)', 0, -gapPx - nh / 2 + 4);
} else if (appState.type === 'ribbons') {
const rw = dim.ribbonWidthIn * pxPerInch;
const rh = dim.ribbonHeightIn * pxPerInch;
const total = appState.ribbons;
const fullRows = Math.floor(total / 3);
const topRowCount = total % 3;
const totalRows = fullRows + (topRowCount > 0 ? 1 : 0);
ctx.strokeStyle = deviceColor;
ctx.fillStyle = 'rgba(245, 183, 0, 0.3)';
ctx.lineWidth = 2;
for (let r = 0; r < totalRows; r++) {
const isTopPartial = (r === totalRows - 1 && topRowCount > 0);
const countInRow = isTopPartial ? topRowCount : 3;
const rowWidth = countInRow * rw;
const yTop = -gapPx - (r + 1) * rh;
for (let c = 0; c < countInRow; c++) {
const xLeft = -rowWidth / 2 + c * rw;
ctx.fillRect(xLeft, yTop, rw, rh);
ctx.strokeRect(xLeft, yTop, rw, rh);
}
}
}
ctx.restore();
}
// Draw Draggable Seam Dots
appState.anchors.forEach(a => {
const ax = a.x * w, ay = a.y * h;
ctx.beginPath();
ctx.arc(ax, ay, 11, 0, Math.PI * 2);
ctx.fillStyle = 'rgba(0, 245, 212, 0.35)';
ctx.fill();
ctx.lineWidth = 2.5;
ctx.strokeStyle = '#00f5d4';
ctx.stroke();
ctx.fillStyle = '#fff';
ctx.font = 'bold 10px sans-serif';
ctx.textAlign = 'center';
ctx.fillText(a.label, ax, ay - 15);
});
requestAnimationFrame(renderOverlay);
}
// Start Everything
CameraManager.init();
initUI();
renderOverlay();
