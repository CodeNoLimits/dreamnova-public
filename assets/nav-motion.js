(function () {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(pointer: fine)').matches;

  // 1. Mobile Navigation Drawer
  const toggleBtn = document.querySelector('.nav-toggle');
  const drawer = document.getElementById('mobile-drawer');
  if (toggleBtn && drawer) {
    function setDrawer(open) {
      toggleBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
      drawer.classList.toggle('is-open', open);
      document.body.classList.toggle('nav-open', open);
    }
    toggleBtn.addEventListener('click', () => {
      setDrawer(toggleBtn.getAttribute('aria-expanded') !== 'true');
    });
    drawer.querySelectorAll('a').forEach(a => {
      a.addEventListener('click', () => setDrawer(false));
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && drawer.classList.contains('is-open')) setDrawer(false);
    });
  }

  // 2. Scroll Progress Hairline
  const progressBar = document.createElement('div');
  progressBar.className = 'scroll-progress';
  document.body.prepend(progressBar);
  function syncProgress() {
    const doc = document.documentElement;
    const maxScroll = Math.max(1, doc.scrollHeight - doc.clientHeight);
    const ratio = Math.min(1, Math.max(0, window.scrollY / maxScroll));
    progressBar.style.transform = `scaleX(${ratio.toFixed(4)})`;
  }
  window.addEventListener('scroll', syncProgress, { passive: true });
  syncProgress();

  // 3. Magnetic Surface Spotlight & 3D Card Tilt (desktop fine pointer)
  if (finePointer && !reduced) {
    const glowTargets = document.querySelectorAll('.card, .pillar-card, .console-frame, .calc-card, .guarantee-banner, .intake-box, .lattice-wrap, .showcase-split');
    glowTargets.forEach(el => {
      el.addEventListener('pointermove', (e) => {
        const r = el.getBoundingClientRect();
        el.style.setProperty('--mx', (e.clientX - r.left) + 'px');
        el.style.setProperty('--my', (e.clientY - r.top) + 'px');
      });
    });

    document.querySelectorAll('[data-tilt]').forEach(frame => {
      frame.addEventListener('pointermove', (e) => {
        if (e.target && e.target.closest('video, button, input, select, a')) {
          frame.style.transform = '';
          return;
        }
        const r = frame.getBoundingClientRect();
        const x = (e.clientX - r.left) / Math.max(1, r.width) - 0.5;
        const y = (e.clientY - r.top) / Math.max(1, r.height) - 0.5;
        frame.style.transform = `perspective(1100px) rotateY(${(x * 3).toFixed(2)}deg) rotateX(${(-y * 2.5).toFixed(2)}deg)`;
      });
      frame.addEventListener('pointerleave', () => {
        frame.style.transform = '';
      });
    });
  }

  // 4. Staggered Scroll Reveal (never dims or hides content during instant scroll)
  if (!reduced && 'IntersectionObserver' in window) {
    document.documentElement.classList.add('dn-anim');
    const targets = document.querySelectorAll('section:not(.hero) .card, section:not(.hero) .pillar-card, section:not(.hero) .showcase-split, section:not(.hero) .guarantee-banner, section:not(.hero) .calc-card');
    targets.forEach((el, idx) => {
      el.classList.add('reveal');
      el.style.transitionDelay = ((idx % 3) * 35) + 'ms';
      if (el.getBoundingClientRect().top < window.innerHeight + 180) {
        el.classList.add('is-visible');
      }
    });
    const io = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.01, rootMargin: '260px 0px 260px 0px' });
    targets.forEach(el => {
      if (!el.classList.contains('is-visible')) io.observe(el);
    });
  }

  // 5. Cmd+K Quick Switcher Modal (Zero innerHTML)
  const prefix = document.querySelector('meta[name="dn-root"]')?.content || './';
  const navItems = [
    { label: 'DreamNova Tech · 4 Engineering Verticals', sub: '3D · Web · Voice · Private AI', href: prefix + '#verticals' },
    { label: 'Verified Client Sites & Live Demonstrators', sub: '10 Audited Public Works', href: prefix + '#work' },
    { label: '3D Buildings & Real Estate Twins', sub: 'AutoCAD .dwg → WebGL2', href: prefix + 'real-estate/' },
    { label: '24/7 AI Voice & Lead Engine ($2,690 + $675/mo)', sub: '72h Production Deploy', href: prefix + '#console' },
    { label: 'All 7 Official DreamNova Offers', sub: 'From $495 Pilot Sprint', href: prefix + '#pricing' },
    { label: 'Private AI · Sovereign On-Prem & RAG Nodes', sub: 'Zero Cloud Egress', href: prefix + 'private-ai/' },
    { label: 'Security Hygiene · PhantomStage QA', sub: 'Pre-Deploy Hardening', href: prefix + 'cyber/' },
    { label: 'High-Tech Systems · 6 Connected Engines', sub: 'Voice + Web + CRM + 3D', href: prefix + 'systems/' },
    { label: 'Technical Architecture Brief (PDF)', sub: 'DreamNova_Technical_Brief_v1.pdf', href: 'https://dreamnova.tech/DreamNova_Technical_Brief_v1.pdf' },
    { label: 'DreamNova Studio · Creative, Sites & Films', sub: 'dreamnova.studio', href: 'https://dreamnova.studio/en/' },
    { label: 'Instant Demo Studio · 5s Live Voice & Site Builder', sub: 'Interactive Preview', href: 'https://hub.dreamnovamcp.com/instant-demo-studio-v1/?lang=en' },
    { label: 'Global Verified Showcase (EN)', sub: 'Sanitized Portfolio', href: 'https://hub.dreamnovamcp.com/dreamnova-portfolio-global-2026/?lang=en' },
    { label: 'WhatsApp Engineering Desk (+972 58-492-1492)', sub: 'Direct Principal Scoping', href: 'https://wa.me/972584921492?text=' + encodeURIComponent('Hi DreamNova, scoping an engineering build.') }
  ];

  const modal = document.createElement('div');
  modal.className = 'cmd-modal';
  modal.setAttribute('role', 'dialog');
  modal.setAttribute('aria-modal', 'true');
  modal.setAttribute('aria-label', 'DreamNova Quick Navigation');

  const dialog = document.createElement('div');
  dialog.className = 'cmd-dialog';
  const input = document.createElement('input');
  input.type = 'text';
  input.className = 'cmd-input';
  input.placeholder = 'Jump to pillar (Instant Demo, Portfolio, Systems, Private AI, Security Hygiene, WhatsApp)…';
  const list = document.createElement('div');
  list.className = 'cmd-list';
  dialog.append(input, list);
  modal.appendChild(dialog);
  document.body.appendChild(modal);

  function renderCmdList(query) {
    const q = (query || '').trim().toLowerCase();
    const filtered = navItems.filter(it => !q || it.label.toLowerCase().includes(q) || it.sub.toLowerCase().includes(q));
    list.replaceChildren();
    filtered.forEach((it, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'cmd-item' + (idx === 0 ? ' active' : '');
      const spanTitle = document.createElement('span');
      spanTitle.textContent = it.label;
      const smallSub = document.createElement('small');
      smallSub.textContent = it.sub;
      btn.append(spanTitle, smallSub);
      btn.addEventListener('click', () => {
        if (it.href.startsWith('http')) window.open(it.href, '_blank', 'noopener,noreferrer');
        else window.location.href = it.href;
        closeCmd();
      });
      list.appendChild(btn);
    });
  }
  function openCmd() {
    modal.classList.add('is-open');
    input.value = '';
    renderCmdList('');
    setTimeout(() => input.focus(), 20);
  }
  function closeCmd() {
    modal.classList.remove('is-open');
  }
  document.querySelectorAll('.cmd-k-btn').forEach(b => b.addEventListener('click', openCmd));
  input.addEventListener('input', () => renderCmdList(input.value));
  modal.addEventListener('click', (e) => { if (e.target === modal) closeCmd(); });
  document.addEventListener('keydown', (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      if (modal.classList.contains('is-open')) closeCmd();
      else openCmd();
    } else if (e.key === 'Escape' && modal.classList.contains('is-open')) {
      closeCmd();
    }
  });

  // 6. Vertical-Adapted 60fps Architectural Telemetry Canvases
  document.querySelectorAll('canvas[data-dn-canvas]').forEach(canvas => {
    const mode = canvas.dataset.dnCanvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    let tick = 0;

    function sizeCanvas() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      const w = Math.max(280, Math.floor(rect.width));
      const h = Math.max(96, Math.floor(rect.height));
      if (canvas.width !== w * dpr || canvas.height !== h * dpr) {
        canvas.width = w * dpr;
        canvas.height = h * dpr;
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      return { w, h };
    }

    function drawNode(x, y, label, active, compact) {
      ctx.beginPath();
      ctx.arc(x, y, active ? 5.2 : 3.8, 0, Math.PI * 2);
      ctx.fillStyle = active ? '#22C55E' : '#FAFAFA';
      ctx.fill();
      if (active) {
        ctx.beginPath();
        ctx.arc(x, y, 10 + Math.sin(tick * 0.08) * 2.8, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(34, 197, 94, 0.35)';
        ctx.lineWidth = 1;
        ctx.stroke();
      }
      ctx.font = (compact ? '500 9px' : '500 10px') + ' "JetBrains Mono", monospace';
      ctx.fillStyle = '#A1A1AA';
      const clampedX = Math.max(26, Math.min(canvas.getBoundingClientRect().width - 26, x));
      ctx.textAlign = 'center';
      ctx.fillText(label, clampedX, y + 20);
    }

    function drawFrame() {
      const { w, h } = sizeCanvas();
      const compact = w < 440;
      ctx.clearRect(0, 0, w, h);

      if (mode === 'funnel' || mode === 'stack') {
        const labels = mode === 'funnel'
          ? (compact ? ['CALL', 'AI 0.4s', 'SCORE', 'BOOKED'] : ['INBOUND RING', 'AI VOICE (0.4s)', 'QUALIFIED SCORE', 'CALENDAR BOOKED'])
          : (compact ? ['VOICE', 'WEB', 'SEO', 'CRM', '3D'] : ['VOICE 24/7', 'EDGE WEB', 'SEO GRAPH', 'AI CRM', 'VIDEO + 3D']);
        const padX = compact ? 30 : Math.max(48, w * 0.1);
        const step = (w - padX * 2) / (labels.length - 1);
        const cy = h * 0.44;
        ctx.strokeStyle = 'rgba(255,255,255,0.14)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(padX, cy);
        ctx.lineTo(w - padX, cy);
        ctx.stroke();

        for (let p = 0; p < 3; p++) {
          const prog = ((tick * 0.008) + p * 0.33) % 1;
          const px = padX + (w - padX * 2) * prog;
          ctx.beginPath();
          ctx.arc(px, cy, 3.2, 0, Math.PI * 2);
          ctx.fillStyle = '#22C55E';
          ctx.fill();
        }
        const activeIdx = Math.floor(((tick * 0.024) % labels.length));
        labels.forEach((lbl, i) => drawNode(padX + i * step, cy, lbl, i === activeIdx, compact));
      } else if (mode === 'vlan') {
        const cx = compact ? w * 0.25 : w * 0.35;
        const cy = h * 0.46;
        const rx = compact ? 28 : 36;
        ctx.strokeStyle = 'rgba(34, 197, 94, 0.55)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        for (let i = 0; i < 6; i++) {
          const a = (Math.PI / 3) * i + tick * 0.004;
          const px = cx + Math.cos(a) * rx;
          const py = cy + Math.sin(a) * rx;
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.stroke();

        for (let i = 0; i < 4; i++) {
          const a = tick * 0.03 + i * (Math.PI / 2);
          ctx.beginPath();
          ctx.arc(cx + Math.cos(a) * (rx * 0.5), cy + Math.sin(a) * (rx * 0.5), 2.3, 0, Math.PI * 2);
          ctx.fillStyle = '#22C55E';
          ctx.fill();
        }
        const wallX = compact ? w * 0.50 : w * 0.60;
        ctx.strokeStyle = 'rgba(255,255,255,0.22)';
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.moveTo(wallX, 14);
        ctx.lineTo(wallX, h - 18);
        ctx.stroke();
        ctx.setLineDash([]);
        const probeProgress = (tick % 90) / 90;
        const span = Math.max(12, wallX - cx - rx - 8);
        const probeX = probeProgress < 0.5
          ? (cx + rx + 4 + span * (probeProgress * 2))
          : (wallX - 5 - span * ((probeProgress - 0.5) * 2));
        ctx.beginPath();
        ctx.arc(probeX, cy, 3, 0, Math.PI * 2);
        ctx.fillStyle = probeProgress < 0.5 ? '#F59E0B' : '#EF4444';
        ctx.fill();
        ctx.font = (compact ? '500 9px' : '500 10px') + ' "JetBrains Mono", monospace';
        ctx.fillStyle = '#22C55E';
        ctx.textAlign = 'left';
        ctx.fillText(compact ? 'LOCAL ENCLAVE' : 'LOCAL MAC STUDIO ENCLAVE', 12, h - 10);
        ctx.fillStyle = '#A1A1AA';
        const egressText = compact ? 'WAN EGRESS: 0 B' : 'BLOCKED WAN EGRESS: 0 B';
        ctx.fillText(egressText, Math.min(w - 115, wallX + 12), cy + 4);
      } else if (mode === 'radar') {
        const cx = compact ? w * 0.20 : w * 0.24;
        const cy = h * 0.52;
        const r = compact ? 30 : 38;
        [0.45, 0.75, 1.0].forEach(k => {
          ctx.beginPath();
          ctx.arc(cx, cy, r * k, 0, Math.PI * 2);
          ctx.strokeStyle = 'rgba(255,255,255,0.12)';
          ctx.lineWidth = 1;
          ctx.stroke();
        });
        const ang = tick * 0.04;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx + Math.cos(ang) * r, cy + Math.sin(ang) * r);
        ctx.strokeStyle = '#22C55E';
        ctx.lineWidth = 1.6;
        ctx.stroke();

        const probes = compact
          ? ['CLIENT SECRETS: 0', 'SCRIPT-SRC: SELF', 'SECURITY.TXT: 200']
          : ['FRONTEND SECRETS: 0 EXPOSED', 'CSP SCRIPT-SRC: SELF', 'TLSv1.3 + RFC 9116: LIVE'];
        const textX = compact ? w * 0.42 : w * 0.48;
        probes.forEach((txt, i) => {
          const y = 28 + i * 26;
          const active = Math.floor(tick / 45) % 3 === i;
          ctx.fillStyle = active ? '#22C55E' : '#71717A';
          ctx.beginPath();
          ctx.arc(textX, y - 3, 3, 0, Math.PI * 2);
          ctx.fill();
          ctx.font = (compact ? '500 9px' : '500 10px') + ' "JetBrains Mono", monospace';
          ctx.fillStyle = active ? '#FAFAFA' : '#A1A1AA';
          ctx.textAlign = 'left';
          ctx.fillText(txt, Math.min(w - 120, textX + 10), y);
        });
      } else if (mode === 'skyline') {
        const tlvX = compact ? w * 0.72 : w * 0.76;
        const tlvY = h * 0.54;
        const origins = [
          { x: compact ? w * 0.22 : w * 0.16, y: h * 0.26, label: 'NYC' },
          { x: compact ? w * 0.24 : w * 0.19, y: h * 0.54, label: 'PARIS' },
          { x: compact ? w * 0.22 : w * 0.16, y: h * 0.82, label: 'LONDON' }
        ];
        origins.forEach((o, i) => {
          const ctrlX = (o.x + tlvX) * 0.5;
          const ctrlY = o.y - 16;
          ctx.beginPath();
          ctx.moveTo(o.x, o.y);
          ctx.quadraticCurveTo(ctrlX, ctrlY, tlvX, tlvY);
          ctx.strokeStyle = 'rgba(255,255,255,0.16)';
          ctx.lineWidth = 1.2;
          ctx.stroke();
          const t = ((tick * 0.011) + i * 0.32) % 1;
          const px = (1 - t) * (1 - t) * o.x + 2 * (1 - t) * t * ctrlX + t * t * tlvX;
          const py = (1 - t) * (1 - t) * o.y + 2 * (1 - t) * t * ctrlY + t * t * tlvY;
          ctx.beginPath();
          ctx.arc(px, py, 2.8, 0, Math.PI * 2);
          ctx.fillStyle = '#22C55E';
          ctx.fill();
          ctx.font = (compact ? '500 9px' : '500 10px') + ' "JetBrains Mono", monospace';
          ctx.fillStyle = '#A1A1AA';
          ctx.textAlign = 'right';
          ctx.fillText(o.label, Math.max(42, o.x - 8), o.y + 4);
        });
        drawNode(tlvX, tlvY, compact ? 'TLV · SEC. 2(c)' : 'TEL AVIV · SEC. 2(c) CRM', true, compact);
      }

      if (!reduced) {
        tick++;
        requestAnimationFrame(drawFrame);
      }
    }
    drawFrame();
  });

  // Externalized Signature Film language switcher (CSP-compliant)
  const sigVid = document.getElementById('signature-film-video');
  const sigBtns = document.querySelectorAll('[data-sig-src]');
  if (sigVid && sigBtns.length) {
    sigBtns.forEach(b => b.addEventListener('click', () => {
      sigBtns.forEach(x => x.classList.remove('active'));
      b.classList.add('active');
      sigVid.pause();
      sigVid.src = b.dataset.sigSrc;
      sigVid.poster = b.dataset.sigPoster;
      sigVid.load();
      sigVid.play().catch(() => {});
    }));
  }

  // Externalized Private AI Film switcher (CSP-compliant)
  const pvVid = document.getElementById('private-ai-showcase-video');
  const pvBtns = document.querySelectorAll('[data-pv-src]');
  if (pvVid && pvBtns.length) {
    const kicker = document.getElementById('pv-kicker');
    const title = document.getElementById('pv-title');
    const desc = document.getElementById('pv-desc');
    const playBtn = document.getElementById('pv-play-btn');
    pvBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        pvBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        pvVid.pause();
        pvVid.src = btn.dataset.pvSrc;
        pvVid.poster = btn.dataset.pvPoster;
        if (kicker) kicker.textContent = btn.dataset.pvKicker;
        if (title) title.textContent = btn.dataset.pvTitle;
        if (desc) desc.textContent = btn.dataset.pvDesc;
        pvVid.load();
        pvVid.play().catch(() => {});
      });
    });
    if (playBtn) {
      playBtn.addEventListener('click', () => { pvVid.muted = false; pvVid.play().catch(() => {}); });
    }
  }
})();
