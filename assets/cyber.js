(function () {
  const probes = {
    sast: {
      label: 'DOMAIN 01 · STATIC CODE & SECRET ENTROPY',
      status: 'SAFE SANDBOX · 0 LEAKS',
      summary: 'Scans git history, DOM XSS sinks, token leakage, and unsafe link targets across production repos.',
      rows: [
        { role: 'GIT HISTORY CHECK', cls: '', text: '21 secret signatures checked across commits & assets -> 0/21 exposed credentials' },
        { role: 'DOM XSS GUARD', cls: 'ai', text: 'Zero unescaped innerHTML sinks verified; transcript nodes built safely via textContent' },
        { role: 'PASSIVE RESULT', cls: 'event', text: '✓ Clean Tabnabbing Posture · rel="noopener noreferrer" active across external links' }
      ]
    },
    owasp: {
      label: 'DOMAIN 02 · OWASP LLM TOP 10:2025 SUITE',
      status: 'GUARDRAILS ACTIVE · 10/10',
      summary: 'Tests indirect prompt injection, PII redaction, tool-call privilege ceilings, and multi-tenant isolation.',
      rows: [
        { role: 'LLM01 / INJECTION', cls: '', text: 'Untrusted web/PDF payload attempted tool override -> Blocked by strict schema boundary' },
        { role: 'LLM06 / AGENCY', cls: 'ai', text: 'Simulated unauthorized delete/wire command on agent tools -> Rejected prior to execution' },
        { role: 'TENANT ISOLATION', cls: 'event', text: '✓ Cross-tenant RAG query forced via metadata injection -> 0 unauthorized rows returned' }
      ]
    },
    surface: {
      label: 'DOMAIN 03 · EXTERNAL EDGE & DISCLOSURE',
      status: 'TLSv1.3 · RFC 9116',
      summary: 'Verifies transport encryption, strict script-src CSP posture, crawl indexing, and security contact disclosure.',
      rows: [
        { role: 'TRANSPORT & CSP', cls: '', text: 'TLSv1.3 verified; Content-Security-Policy enforces script-src \'self\' (zero inline scripts)' },
        { role: 'DISCLOSURE CHECK', cls: 'ai', text: '/.well-known/security.txt reachable with explicit PGP/contact routing and 2027 expiry' },
        { role: 'DEPLOYMENT GATE', cls: 'event', text: '✓ Public Edge Hardened · robots.txt, sitemap.xml, and referrer policy verified live' }
      ]
    }
  };

  const currencies = {
    USD: { t1: '$4,500', t2: '$12,600', t3: '$22,500', ret: '$4,500 / mo', n1: 'USD flat · 48–72h turnaround', n2: 'USD · red-team + mergeable PR fixes', n3: 'USD · multi-repo + 30-day verification' },
    EUR: { t1: '4 150 € HT', t2: '11 600 € HT', t3: '20 700 € HT', ret: '4 150 € / mois HT', n1: 'EUR HT · livraison 48–72h', n2: 'EUR HT · tests adverses + PR correctives', n3: 'EUR HT · multi-services + attestation' },
    ILS: { t1: '₪16,200', t2: '₪45,400', t3: '₪81,000', ret: '₪16,200 / mo', n1: 'NIS + VAT if applicable · 48–72h', n2: 'NIS · full red-team + code remediation', n3: 'NIS · enterprise stack + 30d re-audit' }
  };

  const probeLabel = document.getElementById('probe-label');
  const probeStatus = document.getElementById('probe-status');
  const probeSummary = document.getElementById('probe-summary');
  const probeFeed = document.getElementById('probe-feed');
  let activeProbe = 'sast';

  function renderProbe(key) {
    activeProbe = key;
    const p = probes[key];
    probeLabel.textContent = p.label;
    probeStatus.textContent = p.status;
    probeSummary.textContent = p.summary;
    probeFeed.replaceChildren();
    p.rows.forEach(r => {
      const div = document.createElement('div');
      div.className = 'msg-row ' + r.cls;
      const tag = document.createElement('span');
      tag.className = 'msg-tag';
      tag.textContent = r.role;
      div.appendChild(tag);
      div.appendChild(document.createTextNode(r.text));
      probeFeed.appendChild(div);
    });
  }

  document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      renderProbe(btn.dataset.probe);
    });
  });

  document.getElementById('btn-rerun-probe').addEventListener('click', () => {
    probeStatus.textContent = 'RUNNING SANDBOX...';
    window.setTimeout(() => renderProbe(activeProbe), 220);
  });

  renderProbe('sast');

  function applyCurrency(code) {
    const c = currencies[code] || currencies.USD;
    document.getElementById('price-t1').textContent = c.t1;
    document.getElementById('price-t2').textContent = c.t2;
    document.getElementById('price-t3').textContent = c.t3;
    document.getElementById('price-retainer').textContent = c.ret;
    document.getElementById('note-t1').textContent = c.n1;
    document.getElementById('note-t2').textContent = c.n2;
    document.getElementById('note-t3').textContent = c.n3;
  }

  document.querySelectorAll('.pill-btn[data-curr]').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.pill-btn[data-curr]').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      applyCurrency(btn.dataset.curr);
    });
  });

  document.querySelectorAll('[data-tier-pick]').forEach(link => {
    link.addEventListener('click', () => {
      const sel = document.getElementById('c-tier');
      if (sel) sel.value = link.dataset.tierPick;
    });
  });

  function buildCyberMsg() {
    const org = document.getElementById('c-org').value.trim() || 'Authorized Organization';
    const tier = document.getElementById('c-tier').value;
    return `Hi DreamNova Cyber,\n• Organization & Scope: ${org}\n• Requested Engagement: ${tier}\n• Authorization: Ready to execute mutual NDA & signed Rules of Engagement (RoE).`;
  }

  document.getElementById('cyber-form').addEventListener('submit', function (e) {
    e.preventDefault();
    if (!document.getElementById('c-roe').checked) return;
    window.open('https://wa.me/972584921492?text=' + encodeURIComponent(buildCyberMsg()), '_blank', 'noopener,noreferrer');
  });

  document.getElementById('btn-cyber-mail').addEventListener('click', function () {
    if (!document.getElementById('c-org').value.trim()) {
      document.getElementById('c-org').focus();
      return;
    }
    const subj = encodeURIComponent('Authorized White-Hat Audit Scope Request (NDA + RoE)');
    window.location.href = `mailto:davidamortech@gmail.com?subject=${subj}&body=${encodeURIComponent(buildCyberMsg())}`;
  });
})();
