(function () {
  const c = document.getElementById('spatial-canvas');
  const ctx = c.getContext('2d');
  const modeBadge = document.getElementById('spatial-mode-badge');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let mx = 0.25, my = 0.15, phase = 0;
  let worldMode = 'showroom';

  c.addEventListener('pointermove', (e) => {
    const r = c.getBoundingClientRect();
    mx = ((e.clientX - r.left) / r.width - 0.5) * 1.4;
    my = ((e.clientY - r.top) / r.height - 0.5) * 1.1;
  });

  function buildPoints(mode) {
    const out = [];
    if (mode === 'architectural') {
      for (let x = -2; x <= 2; x++) {
        for (let y = -1; y <= 2; y++) {
          for (let z = -1; z <= 1; z++) {
            out.push([x * 0.58, y * 0.45 - 0.2, z * 0.85]);
          }
        }
      }
    } else if (mode === 'datacore') {
      for (let i = 0; i < 42; i++) {
        const phi = Math.acos(1 - 2 * (i + 0.5) / 42);
        const theta = Math.PI * (1 + Math.sqrt(5)) * i;
        const rad = 1.45;
        out.push([rad * Math.sin(phi) * Math.cos(theta), rad * Math.cos(phi), rad * Math.sin(phi) * Math.sin(theta)]);
      }
    } else {
      for (let x = -2; x <= 2; x++) {
        for (let y = -1; y <= 1; y++) {
          for (let z = -1; z <= 1; z++) {
            out.push([x * 0.68, y * 0.68, z * 0.68]);
          }
        }
      }
    }
    return out;
  }

  let pts = buildPoints(worldMode);
  const modeLabels = { showroom: 'WEBGL · SHOWROOM', architectural: 'BLENDER · ARCH TWIN', datacore: 'AI · DATA CORE' };
  document.querySelectorAll('.world-mode-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.world-mode-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      worldMode = btn.dataset.wmode;
      pts = buildPoints(worldMode);
      if (modeBadge) modeBadge.textContent = modeLabels[worldMode] || 'INTERACTIVE 3D';
    });
  });

  function renderLattice() {
    const w = c.width, h = c.height;
    ctx.clearRect(0, 0, w, h);
    const ax = my + Math.sin(phase * 0.6) * 0.14;
    const ay = mx + phase * 0.35;
    const proj = pts.map(([px, py, pz]) => {
      const x1 = px * Math.cos(ay) - pz * Math.sin(ay);
      const z1 = px * Math.sin(ay) + pz * Math.cos(ay);
      const y2 = py * Math.cos(ax) - z1 * Math.sin(ax);
      const z2 = py * Math.sin(ax) + z1 * Math.cos(ax) + 4.0;
      const s = 290 / z2;
      return [w / 2 + x1 * s, h / 2 + y2 * s, z2];
    });

    ctx.strokeStyle = worldMode === 'datacore' ? 'rgba(34, 197, 94, 0.28)' : 'rgba(250, 250, 250, 0.20)';
    ctx.lineWidth = 1;
    const linkDist = worldMode === 'datacore' ? 0.98 : 0.78;
    for (let i = 0; i < pts.length; i++) {
      for (let j = i + 1; j < pts.length; j++) {
        const d = Math.hypot(pts[i][0] - pts[j][0], pts[i][1] - pts[j][1], pts[i][2] - pts[j][2]);
        if (d < linkDist) {
          ctx.beginPath();
          ctx.moveTo(proj[i][0], proj[i][1]);
          ctx.lineTo(proj[j][0], proj[j][1]);
          ctx.stroke();
        }
      }
    }
    proj.forEach(([sx, sy, sz], idx) => {
      ctx.fillStyle = idx % 7 === 0 ? 'rgba(34, 197, 94, 0.92)' : 'rgba(250, 250, 250, 0.78)';
      ctx.beginPath();
      ctx.arc(sx, sy, sz < 3.7 ? 2.8 : 1.8, 0, Math.PI * 2);
      ctx.fill();
    });
    if (!reduceMotion) {
      phase += 0.012;
      requestAnimationFrame(renderLattice);
    }
  }
  renderLattice();

  function sysMsg() {
    const co = document.getElementById('s-company').value.trim() || 'US Company';
    const st = document.getElementById('s-stack').value;
    const tm = document.getElementById('s-team').value;
    return `Hi DreamNova Systems,\n• Company: ${co}\n• Stack: ${st}\n• Scale: ${tm}`;
  }
  document.getElementById('systems-form').addEventListener('submit', function (e) {
    e.preventDefault();
    window.open('https://wa.me/972584921492?text=' + encodeURIComponent(sysMsg()), '_blank', 'noopener,noreferrer');
  });
  document.getElementById('btn-sys-mail').addEventListener('click', function () {
    const subj = encodeURIComponent('DreamNova High-Tech Systems Application');
    window.location.href = `mailto:davidamortech@gmail.com?subject=${subj}&body=${encodeURIComponent(sysMsg())}`;
  });

  const vidSys = document.getElementById('briefing-video-sys');
  const playSys = document.getElementById('btn-play-sys');
  if (vidSys && playSys) {
    playSys.addEventListener('click', () => {
      vidSys.muted = false;
      if (vidSys.paused) {
        vidSys.play().catch(() => {});
        playSys.textContent = '⏸ Pause Briefing';
      } else {
        vidSys.pause();
        playSys.textContent = '▶ Play Systems Briefing (Sound On)';
      }
    });
    vidSys.addEventListener('ended', () => { playSys.textContent = '↻ Replay Briefing'; });
  }

  const vidCrm = document.getElementById('crm-video');
  const playCrm = document.getElementById('btn-play-crm');
  if (vidCrm && playCrm) {
    playCrm.addEventListener('click', () => {
      if (vidSys && !vidSys.paused) vidSys.pause();
      vidCrm.muted = false;
      if (vidCrm.paused) {
        vidCrm.play().catch(() => {});
        playCrm.textContent = '⏸ Pause Pipeline Trace';
      } else {
        vidCrm.pause();
        playCrm.textContent = '▶ Play CRM Pipeline Trace (Sound On)';
      }
    });
    vidCrm.addEventListener('ended', () => { playCrm.textContent = '↻ Replay Pipeline Trace'; });
  }
})();
