(function () {
  const flows = {
    law: {
      label: 'SAMPLE FLOW · LAW FIRM INTAKE',
      audio: './assets/demo-call-law.mp3',
      aiStart: 6.24,
      duration: 15.77,
      rows: [
        { role: 'CALLER', cls: '', text: '“Hi, my business partner just breached our equity agreement. Do you handle commercial litigation in Austin?”' },
        { role: 'DREAMNOVA AI VOICE', cls: 'ai', text: '“Yes, our litigation partners handle commercial disputes across Texas. May I confirm your name and whether you’re seeking a 20-minute strategy consult this week?”' },
        { role: 'SYSTEM EVENT · +41s', cls: 'event', text: '✓ Qualified High-Intent Case · Booked Thu 2:00 PM CST · Synced to CRM & Partner WhatsApp' }
      ]
    },
    hvac: {
      label: 'SAMPLE FLOW · AFTER-HOURS DISPATCH',
      audio: './assets/demo-call-hvac.mp3',
      aiStart: 5.83,
      duration: 14.22,
      rows: [
        { role: 'CALLER', cls: '', text: '“Our main AC compressor went down in a 4,000 sq ft dental office—can someone come out tomorrow morning?”' },
        { role: 'DREAMNOVA AI VOICE', cls: 'ai', text: '“Commercial units get priority dispatch. I have our senior technician open at 8:30 AM tomorrow—shall I lock that slot and text your confirmation?”' },
        { role: 'SYSTEM EVENT · +38s', cls: 'event', text: '✓ Commercial Dispatch Locked · Invoice Pre-Check Ready · SMS Confirmation Sent' }
      ]
    },
    clinic: {
      label: 'SAMPLE FLOW · NEW PATIENT BOOKING',
      audio: './assets/demo-call-clinic.mp3',
      aiStart: 6.08,
      duration: 17.23,
      rows: [
        { role: 'CALLER', cls: '', text: '“Hi, I’d like pricing on implants and to know if you accept PPO insurance before booking.”' },
        { role: 'DREAMNOVA AI VOICE', cls: 'ai', text: '“We verify most major PPO plans before your visit and offer an exam + 3D scan consult. Would Tuesday at 10:15 AM or 3:30 PM work better?”' },
        { role: 'SYSTEM EVENT · +44s', cls: 'event', text: '✓ New Patient Consult Booked · Insurance Verification Form Texted in <45s' }
      ]
    }
  };

  const feed = document.getElementById('transcript-feed');
  const callLabel = document.getElementById('call-label');
  const callTimer = document.getElementById('call-timer');
  const replayBtn = document.getElementById('replay-call');
  const vid = document.getElementById('briefing-video-990');
  const playBtn = document.getElementById('btn-play-briefing');
  let currentKey = 'law';
  let aiShown = false;
  let eventShown = false;

  const callAudio = new Audio();
  callAudio.preload = 'auto';

  function formatSec(s) {
    const secs = Math.max(0, Math.floor(s));
    return '00:' + String(secs).padStart(2, '0');
  }

  function appendRow(r) {
    const div = document.createElement('div');
    div.className = 'msg-row ' + r.cls;
    const tag = document.createElement('span');
    tag.className = 'msg-tag';
    tag.textContent = r.role;
    div.appendChild(tag);
    div.appendChild(document.createTextNode(r.text));
    feed.appendChild(div);
  }

  function stopCallAudio() {
    if (!callAudio.paused) callAudio.pause();
    replayBtn.textContent = '▶ Listen Live';
  }

  function playCallFlow(key) {
    currentKey = key;
    const f = flows[key];
    callLabel.textContent = f.label;
    feed.replaceChildren();
    aiShown = false;
    eventShown = false;

    if (vid && !vid.paused) {
      vid.pause();
      if (playBtn) playBtn.textContent = '▶ Play Briefing (Sound On)';
    }

    appendRow(f.rows[0]);
    callTimer.textContent = '00:00 · LIVE AUDIO';
    replayBtn.textContent = '⏸ Pause Call';

    const relPath = f.audio.replace('./', '');
    if (!callAudio.src.endsWith(relPath)) {
      callAudio.src = f.audio;
    }
    callAudio.currentTime = 0;
    callAudio.muted = false;
    callAudio.volume = 1.0;
    const p = callAudio.play();
    if (p && typeof p.catch === 'function') {
      p.catch(() => {
        f.rows.slice(1).forEach(r => appendRow(r));
        callTimer.textContent = formatSec(f.duration) + ' · SYNCED';
        replayBtn.textContent = '▶ Listen Live';
      });
    }
  }

  function renderStaticFlow(key) {
    currentKey = key;
    const f = flows[key];
    callLabel.textContent = f.label;
    feed.replaceChildren();
    f.rows.forEach(r => appendRow(r));
    callTimer.textContent = formatSec(f.duration) + ' · SYNCED';
    replayBtn.textContent = '▶ Listen Live';
  }

  callAudio.addEventListener('timeupdate', () => {
    const f = flows[currentKey];
    const tNow = callAudio.currentTime || 0;
    callTimer.textContent = formatSec(tNow) + (tNow >= f.aiStart ? ' · AI ANSWERING' : ' · LIVE CALLER');
    if (!aiShown && tNow >= f.aiStart) {
      aiShown = true;
      appendRow(f.rows[1]);
    }
    if (!eventShown && tNow >= f.duration - 0.7) {
      eventShown = true;
      appendRow(f.rows[2]);
    }
  });

  callAudio.addEventListener('ended', () => {
    const f = flows[currentKey];
    if (!aiShown) { aiShown = true; appendRow(f.rows[1]); }
    if (!eventShown) { eventShown = true; appendRow(f.rows[2]); }
    callTimer.textContent = formatSec(f.duration) + ' · SYNCED';
    replayBtn.textContent = '↻ Replay Call';
  });

  document.querySelectorAll('.console-tabs .tab-btn[data-flow]').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.console-tabs .tab-btn[data-flow]').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      playCallFlow(btn.dataset.flow);
    });
  });

  replayBtn.addEventListener('click', () => {
    const relPath = flows[currentKey].audio.replace('./', '');
    if (!callAudio.paused && callAudio.src.includes(relPath)) {
      stopCallAudio();
    } else {
      playCallFlow(currentKey);
    }
  });

  renderStaticFlow('law');

  const canvas = document.getElementById('voice-wave');
  const ctx = canvas.getContext('2d');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let t = 0;
  function drawWave() {
    const w = canvas.width, h = canvas.height;
    ctx.clearRect(0, 0, w, h);
    const bars = 52;
    const gap = w / bars;
    const isPlaying = !callAudio.paused && !callAudio.ended;

    for (let i = 0; i < bars; i++) {
      const env = Math.sin((i / (bars - 1)) * Math.PI);
      const speed = isPlaying ? 4.4 : 1.5;
      const amp = isPlaying ? 0.78 : 0.28;
      const base = isPlaying ? 0.22 : 0.14;
      const mag = (base + amp * Math.abs(Math.sin(t * speed + i * 0.42) * Math.cos(t * (speed * 0.45) - i * 0.19))) * env;
      const bh = Math.max(4, Math.min(h - 6, mag * (h - 8)));
      const x = i * gap + gap * 0.25;
      const y = (h - bh) / 2;
      const isAiPhase = isPlaying && (callAudio.currentTime >= flows[currentKey].aiStart);
      ctx.fillStyle = (isAiPhase || i % 7 === 0) ? 'rgba(34, 197, 94, 0.88)' : 'rgba(250, 250, 250, 0.82)';
      ctx.fillRect(x, y, Math.max(2.5, gap * 0.46), bh);
    }
    if (!reduceMotion) {
      t += 0.035;
      requestAnimationFrame(drawWave);
    }
  }
  drawWave();

  const rDeal = document.getElementById('range-deal');
  const rLeads = document.getElementById('range-leads');
  const rClose = document.getElementById('range-close');
  const vDeal = document.getElementById('val-deal');
  const vLeads = document.getElementById('val-leads');
  const vClose = document.getElementById('val-close');
  const oLost = document.getElementById('out-lost');
  const oPayback = document.getElementById('out-payback');

  function updateCalc() {
    const deal = Number(rDeal.value);
    const leads = Number(rLeads.value);
    const close = Number(rClose.value) / 100;
    const monthlyLost = Math.round(deal * leads * 4 * close);
    const paybackDays = Math.max(1, Math.round((2690 / Math.max(1, monthlyLost)) * 30));
    vDeal.textContent = '$' + deal.toLocaleString('en-US');
    vLeads.textContent = leads + (leads === 1 ? ' lead' : ' leads');
    vClose.textContent = Math.round(close * 100) + '%';
    oLost.textContent = '$' + monthlyLost.toLocaleString('en-US') + ' / mo';
    oPayback.textContent = paybackDays <= 2 ? '< 48 hours' : '~' + paybackDays + ' days';
  }
  [rDeal, rLeads, rClose].forEach(el => el.addEventListener('input', updateCalc));
  updateCalc();

  function buildMessage() {
    const biz = document.getElementById('f-biz').value.trim() || 'US Business';
    const leak = document.getElementById('f-leak').value;
    const goal = document.getElementById('f-goal').value;
    return `Hi DreamNova, I want to launch.\n• Business: ${biz}\n• Priority: ${leak}\n• Timeline: ${goal}`;
  }
  document.getElementById('sprint-form').addEventListener('submit', function (e) {
    e.preventDefault();
    window.open('https://wa.me/972584921492?text=' + encodeURIComponent(buildMessage()), '_blank', 'noopener,noreferrer');
  });
  document.getElementById('btn-mailto').addEventListener('click', function () {
    const subj = encodeURIComponent('DreamNova US AI Voice Inquiry ($2,690 + $675/mo / Systems)');
    window.location.href = `mailto:davidamortech@gmail.com?subject=${subj}&body=${encodeURIComponent(buildMessage())}`;
  });

  if (vid && playBtn) {
    playBtn.addEventListener('click', () => {
      stopCallAudio();
      vid.muted = false;
      if (vid.paused) {
        vid.play().catch(() => {});
        playBtn.textContent = '⏸ Pause Briefing';
      } else {
        vid.pause();
        playBtn.textContent = '▶ Play Briefing (Sound On)';
      }
    });
    vid.addEventListener('ended', () => { playBtn.textContent = '↻ Replay Briefing'; });
  }

  const rescueVid = document.getElementById('rescue-video');
  const rescueBtn = document.getElementById('btn-play-rescue');
  if (rescueVid && rescueBtn) {
    rescueBtn.addEventListener('click', () => {
      stopCallAudio();
      if (vid && !vid.paused) vid.pause();
      rescueVid.muted = false;
      if (rescueVid.paused) {
        rescueVid.play().catch(() => {});
        rescueBtn.textContent = '⏸ Pause Rescue Trace';
      } else {
        rescueVid.pause();
        rescueBtn.textContent = '▶ Play Live Rescue Trace (Sound On)';
      }
    });
    rescueVid.addEventListener('ended', () => { rescueBtn.textContent = '↻ Replay Rescue Trace'; });
  }

  // Verified Work & Live Demonstrators filter tabs (CSP-compliant external JS)
  const filterBtns = document.querySelectorAll('.filter-btn[data-work-filter]');
  const workCards = document.querySelectorAll('.work-card[data-work-cat]');
  function applyWorkFilter(cat) {
    filterBtns.forEach(b => {
      const isAct = b.dataset.workFilter === cat;
      b.classList.toggle('active', isAct);
      b.setAttribute('aria-pressed', isAct ? 'true' : 'false');
    });
    workCards.forEach(card => {
      const match = (cat === 'all') || (card.dataset.workCat === cat);
      card.hidden = !match;
    });
  }
  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => applyWorkFilter(btn.dataset.workFilter));
  });
  document.querySelectorAll('[data-jump-work]').forEach(link => {
    link.addEventListener('click', () => {
      const targetCat = link.dataset.jumpWork;
      if (targetCat) applyWorkFilter(targetCat);
    });
  });
})();
