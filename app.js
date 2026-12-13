// Main UI Controller, Touch Dragging & Scaled Overlay Drawing
const canvas = document.getElementById('overlay');
const ctx = canvas.getContext('2d');

const appState = {
  type: 'jbar',
  rank: 'E-2',
  ribbons: 3,
  anchors: [],
  draggingIdx: -1
};

// Populate Rank Dropdown from specs.js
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

// Setup Menu & Controls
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

// Touch & Mouse Dragging for Seam Dots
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
  const p = getPointerPos(e);
  appState.anchors.forEach((a, idx) => {
    if (Math.hypot(a.x - p.x, a.y - p.y) < 0.08) appState.draggingIdx = idx;
  });
});

canvas.addEventListener('pointermove', e => {
  if (appState.draggingIdx === -1) return;
  const p = getPointerPos(e);
  appState.anchors[appState.draggingIdx].x = Math.max(0.05, Math.min(0.95, p.x));
  appState.anchors[appState.draggingIdx].y = Math.max(0.05, Math.min(0.95, p.y));
});

window.addEventListener('pointerup', () => {
  appState.draggingIdx = -1;
});

// Render Scaled Overlay Loop
function renderOverlay() {
  const w = canvas.width = canvas.clientWidth;
  const h = canvas.height = canvas.clientHeight;
  ctx.clearRect(0, 0, w, h);

  const dim = UNIFORM_SPECS.dimensions;
  const mode = UNIFORM_SPECS.items[appState.type].mode;
  const glowColor = CameraManager.moving ? '#f5b700' : '#00f5d4';

  if (mode === 'collar') {
    const [tip, edge1, edge2] = appState.anchors.map(a => ({ x: a.x * w, y: a.y * h }));

    ctx.save();
    ctx.strokeStyle = glowColor;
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
    ctx.strokeStyle = 'rgba(245, 183, 0, 0.75)';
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
      ctx.strokeStyle = '#f5b700';
      ctx.fillStyle = 'rgba(245, 183, 0, 0.25)';
      ctx.lineWidth = 3;
      ctx.fillRect(-bw / 2, -bh / 2, bw, bh);
      ctx.strokeRect(-bw / 2, -bh / 2, bw, bh);
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 12px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('J-BAR', 0, 4);
    } else if (appState.type === 'rank') {
      if (appState.rank === 'E-1') {
        ctx.fillStyle = '#00f5d4';
        ctx.font = 'bold 13px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('NO COLLAR DEVICE (E-1)', 0, 0);
      } else {
        const rw = dim.rankBoxIn * pxPerInch;
        const rh = dim.rankBoxIn * pxPerInch;
        ctx.strokeStyle = '#f5b700';
        ctx.fillStyle = 'rgba(245, 183, 0, 0.25)';
        ctx.lineWidth = 3;
        ctx.fillRect(-rw / 2, -rh / 2, rw, rh);
        ctx.strokeRect(-rw / 2, -rh / 2, rw, rh);
        ctx.fillStyle = '#fff';
        ctx.font = 'bold 12px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(appState.rank, 0, 4);
      }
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
    ctx.strokeStyle = glowColor;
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
      ctx.strokeStyle = '#f5b700';
      ctx.fillStyle = 'rgba(245, 183, 0, 0.25)';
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

      ctx.strokeStyle = '#f5b700';
      ctx.fillStyle = 'rgba(245, 183, 0, 0.25)';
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
