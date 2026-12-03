(function () {
  const NODES = {
    inference: {
      label: 'OLLAMA / MLX · GEMMA 4 (APACHE 2.0)',
      badge: 'LAN ONLY · AIR-GAPPED WAN',
      summary: 'Local quantized model execution inside your VLAN firewall with zero external telemetry calls.',
      rows: [
        { role: 'ENDPOINT', cls: '', text: 'http://10.20.4.15:11434/v1 (OpenAI-Compatible LAN Only)' },
        { role: 'MODEL', cls: 'ai', text: 'gemma4-legal-ft-q4_k_m.gguf · num_ctx: 32768' },
        { role: 'HARDWARE', cls: '', text: 'Mac Studio (128GB Unified Memory · ~40W Active Load)' },
        { role: 'DLP FIREWALL', cls: 'event', text: '✓ Outbound WAN Blocked · Local Audit Log Active' }
      ]
    },
    finetune: {
      label: 'UNSLOTH 4-BIT QLORA · CITATION BENCHMARK',
      badge: 'WEIGHTS: 100% CLIENT IP',
      summary: 'PII-scrubbed training pipeline inside isolated enclave with automated abstention and JSON verification.',
      rows: [
        { role: 'TRAINING', cls: '', text: 'Isolated Enclave · PII Scrubbed Pre-Run · Purge Post-Export' },
        { role: 'WEIGHT OWNERSHIP', cls: 'ai', text: '100% Client IP (LoRA Adapters + Merged GGUF)' },
        { role: 'EVAL GATE', cls: '', text: 'Strict JSON Schema + Exact Bracketed Clause Grounding' },
        { role: 'HALLUCINATION GUARD', cls: 'event', text: '✓ Explicit MISSING_FROM_RECORD Abstention Verified' }
      ]
    },
    compliance: {
      label: 'ABA OP. 512 · HIPAA · SOC 2 READINESS',
      badge: '0 BYTES EGRESS',
      summary: 'Architectural confidentiality guarantees engineered for law firms, healthcare groups, and advisory practices.',
      rows: [
        { role: 'LEGAL', cls: '', text: 'Resolves ABA Formal Opinion 512 Rule 1.6 Confidentiality' },
        { role: 'HEALTHCARE', cls: 'ai', text: 'Local PHI Processing — Zero Third-Party BAA Risk' },
        { role: 'VENDOR LOCK-IN', cls: '', text: 'Zero Per-Seat SaaS Tax · Zero Silent Model Drift' },
        { role: 'POWER OPEX', cls: 'event', text: '✓ ~$50–$150/yr Electricity vs $1,500–$5,000+/mo Cloud API' }
      ]
    }
  };

  const TIERS = {
    'pack1-sw': { setup: 4900, monthly: 1490 },
    'pack1-hw': { setup: 9900, monthly: 1490 },
    'pack2-sw': { setup: 12900, monthly: 2490 },
    'pack2-128': { setup: 18500, monthly: 2490 },
    'pack2-256': { setup: 27500, monthly: 2490 }
  };

  const nodeLabel = document.getElementById('node-label');
  const nodeBadge = document.getElementById('node-badge');
  const nodeSummary = document.getElementById('node-summary');
  const nodeFeed = document.getElementById('node-feed');

  function renderNodeTab(key) {
    const d = NODES[key] || NODES.inference;
    nodeLabel.textContent = d.label;
    nodeBadge.textContent = d.badge;
    nodeSummary.textContent = d.summary;
    nodeFeed.replaceChildren();
    d.rows.forEach(r => {
      const div = document.createElement('div');
      div.className = 'msg-row ' + r.cls;
      const tag = document.createElement('span');
      tag.className = 'msg-tag';
      tag.textContent = r.role;
      div.appendChild(tag);
      div.appendChild(document.createTextNode(r.text));
      nodeFeed.appendChild(div);
    });
  }

  document.querySelectorAll('.tab-btn[data-node]').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.tab-btn[data-node]').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      renderNodeTab(btn.dataset.node);
    });
  });

  renderNodeTab('inference');

  const elSeats = document.getElementById('calc-seats');
  const elCloud = document.getElementById('calc-cloud-spend');
  const elHours = document.getElementById('calc-hours-saved');
  const elRate = document.getElementById('calc-hourly-rate');
  const elReal = document.getElementById('calc-realization');
  const elTier = document.getElementById('calc-tier');

  const vSeats = document.getElementById('val-seats');
  const vCloud = document.getElementById('val-cloud');
  const vHours = document.getElementById('val-hours');
  const vRate = document.getElementById('val-rate');

  const outPayback = document.getElementById('out-payback');
  const outCloudRep = document.getElementById('out-cloud-replaced');
  const outTimeVal = document.getElementById('out-time-val');
  const outNetMo = document.getElementById('out-net-monthly');
  const outYr1Tco = document.getElementById('out-yr1-tco');
  const outYr1Roi = document.getElementById('out-yr1-roi');

  function safeNum(val, min, max, fallback) {
    const n = Number(val);
    if (!Number.isFinite(n)) return fallback;
    return Math.min(max, Math.max(min, n));
  }

  function fmtMoney(n, signed) {
    const abs = Math.round(Math.abs(n)).toLocaleString('en-US');
    if (signed) return (n >= 0 ? '+$' : '-$') + abs;
    return '$' + abs;
  }

  function recalc() {
    const seats = safeNum(elSeats.value, 1, 50, 5);
    const cloudSpend = safeNum(elCloud.value, 0, 15000, 1500);
    const hoursSaved = safeNum(elHours.value, 4, 25, 14);
    const hourlyRate = safeNum(elRate.value, 75, 650, 250);
    const realizationPct = safeNum(elReal.value, 10, 100, 35);
    const tier = TIERS[elTier.value] || TIERS['pack1-hw'];

    vSeats.textContent = seats + (seats === 1 ? ' seat' : ' seats');
    vCloud.textContent = fmtMoney(cloudSpend, false) + ' / mo';
    vHours.textContent = hoursSaved + ' hrs / mo';
    vRate.textContent = fmtMoney(hourlyRate, false) + ' / hr';

    const monthlyTimeValue = seats * hoursSaved * hourlyRate * (realizationPct / 100);
    const monthlyGrossBenefit = cloudSpend + monthlyTimeValue;
    const netMonthlyGain = monthlyGrossBenefit - tier.monthly;
    const paybackMonths = netMonthlyGain > 0 ? (tier.setup / netMonthlyGain) : null;
    const year1DreamNovaTCO = tier.setup + (tier.monthly * 12);
    const year1NetValue = (monthlyGrossBenefit * 12) - year1DreamNovaTCO;

    outPayback.textContent = paybackMonths !== null
      ? paybackMonths.toFixed(1) + ' Months'
      : 'N/A — Increase seats/realization or choose Pack 1';
    outCloudRep.textContent = fmtMoney(cloudSpend, false) + ' / mo';
    outTimeVal.textContent = fmtMoney(monthlyTimeValue, false) + ' / mo';
    outNetMo.textContent = fmtMoney(netMonthlyGain, true) + ' / mo';
    outYr1Tco.textContent = fmtMoney(year1DreamNovaTCO, false);
    outYr1Roi.textContent = fmtMoney(year1NetValue, true);

    const barDnTco = document.getElementById('bar-dn-tco');
    const lblDnTco = document.getElementById('lbl-dn-tco');
    if (barDnTco && lblDnTco) {
      lblDnTco.textContent = fmtMoney(year1DreamNovaTCO, false);
      const pct = Math.min(100, Math.max(8, Math.round((year1DreamNovaTCO / 155000) * 100)));
      barDnTco.style.width = pct + '%';
    }
  }

  [elSeats, elCloud, elHours, elRate, elReal, elTier].forEach(el => {
    el.addEventListener('input', recalc);
    el.addEventListener('change', recalc);
  });
  recalc();

  document.querySelectorAll('[data-pai-pick]').forEach(link => {
    link.addEventListener('click', () => {
      const sel = document.getElementById('pai-tier');
      if (sel) sel.value = link.dataset.paiPick;
    });
  });

  function buildPaiMsg() {
    const co = document.getElementById('pai-company').value.trim() || 'US Enterprise Organization';
    const sec = document.getElementById('pai-sector').value;
    const tier = document.getElementById('pai-tier').value;
    return `Hi DreamNova Private AI,\n• Firm / Organization: ${co}\n• Compliance Profile: ${sec}\n• Requested Package: ${tier}\n• Next Step: Ready for Mutual NDA prior to workflow scoping.`;
  }

  document.getElementById('private-ai-form').addEventListener('submit', function (e) {
    e.preventDefault();
    window.open('https://wa.me/972584921492?text=' + encodeURIComponent(buildPaiMsg()), '_blank', 'noopener,noreferrer');
  });

  document.getElementById('btn-pai-mail').addEventListener('click', function () {
    const subj = encodeURIComponent('DreamNova Private AI — Mutual NDA & Sovereign Node Scope');
    window.location.href = `mailto:davidamortech@gmail.com?subject=${subj}&body=${encodeURIComponent(buildPaiMsg())}`;
  });
})();
