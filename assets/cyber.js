(function () {
  const order = ['secrets', 'boundaries', 'edge'];
  const checklists = {
    secrets: {
      label: 'CHECKLIST 01 · SECRET & BUNDLE HYGIENE',
      status: 'BASELINE STANDARD',
      summary: 'Ensures zero credentials, tokens, or internal paths ever ship inside client-facing HTML, CSS, or JS.',
      rows: [
        { role: 'SERVER VAULTING', cls: '', text: 'Gemini, telephony, and CRM keys resolved strictly server-side; zero keys in browser bundles' },
        { role: 'SAFE DOM BINDING', cls: 'ai', text: 'Dynamic UI rendered via createElement & textContent rather than unescaped innerHTML' },
        { role: 'ASSET SANITIZATION', cls: 'event', text: '✓ Shipped images stripped of GPS/device EXIF metadata; internal config files excluded' }
      ]
    },
    boundaries: {
      label: 'CHECKLIST 02 · AGENT & WEBHOOK BOUNDARIES',
      status: 'GUARDRAILS ACTIVE',
      summary: ' Constrains what voice and web intake endpoints can fetch, store, or trigger.',
      rows: [
        { role: 'SSRF PROTECTION', cls: '', text: 'URL fetchers block loopback, RFC1918 private networks, link-local, and internal hostnames' },
        { role: 'PAYLOAD LIMITS', cls: 'ai', text: 'Strict byte-length caps and schema parsing on all JSON intake endpoints' },
        { role: 'HUMAN APPROVAL', cls: 'event', text: '✓ Agents capture & route lead cards; zero autonomous payment or destructive actions' }
      ]
    },
    edge: {
      label: 'CHECKLIST 03 · PUBLIC SURFACE & DISCLOSURE',
      status: 'TLSv1.3 · RFC 9116',
      summary: 'Maintains clean static script policies, safe external link attributes, and security contact routing.',
      rows: [
        { role: 'CSP SCRIPT-SRC', cls: '', text: 'All runtime JavaScript externalized cleanly to satisfy script-src \'self\' without console errors' },
        { role: 'TABNABBING GUARD', cls: 'ai', text: 'External target="_blank" links enforce rel="noopener noreferrer"' },
        { role: 'DISCLOSURE FILE', cls: 'event', text: '✓ Published /.well-known/security.txt for responsible security researcher contact' }
      ]
    }
  };

  const probeLabel = document.getElementById('probe-label');
  const probeStatus = document.getElementById('probe-status');
  const probeSummary = document.getElementById('probe-summary');
  const probeFeed = document.getElementById('probe-feed');
  let activeKey = 'secrets';

  function renderChecklist(key) {
    activeKey = checklists[key] ? key : 'secrets';
    const p = checklists[activeKey];
    if (!probeLabel || !probeFeed) return;
    probeLabel.textContent = p.label;
    probeStatus.textContent = p.status;
    probeSummary.textContent = p.summary.trim();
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

  document.querySelectorAll('.tab-btn[data-probe]').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.tab-btn[data-probe]').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      renderChecklist(btn.dataset.probe);
    });
  });

  const rerunBtn = document.getElementById('btn-rerun-probe');
  if (rerunBtn) {
    rerunBtn.addEventListener('click', () => {
      const nextIdx = (order.indexOf(activeKey) + 1) % order.length;
      const nextKey = order[nextIdx];
      document.querySelectorAll('.tab-btn[data-probe]').forEach(b => {
        b.classList.toggle('active', b.dataset.probe === nextKey);
      });
      renderChecklist(nextKey);
    });
  }

  renderChecklist('secrets');

  function buildHygieneMsg() {
    const orgEl = document.getElementById('c-org');
    const tierEl = document.getElementById('c-tier');
    const org = (orgEl && orgEl.value.trim()) || 'Organization';
    const tier = (tierEl && tierEl.value) || 'Pre-Deployment Hygiene Review';
    return `Hi DreamNova,\n• Project / Organization: ${org}\n• Scope: ${tier}\n• Ready to share architecture context (under mutual NDA if repository review is needed).`;
  }

  const form = document.getElementById('cyber-form');
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      const roe = document.getElementById('c-roe');
      if (roe && !roe.checked) return;
      window.open('https://wa.me/972584921492?text=' + encodeURIComponent(buildHygieneMsg()), '_blank', 'noopener,noreferrer');
    });
  }

  const mailBtn = document.getElementById('btn-cyber-mail');
  if (mailBtn) {
    mailBtn.addEventListener('click', function () {
      const orgEl = document.getElementById('c-org');
      if (orgEl && !orgEl.value.trim()) {
        orgEl.focus();
        return;
      }
      const subj = encodeURIComponent('AI Architecture & Security Hygiene Scope Request');
      window.location.href = `mailto:davidamortech@gmail.com?subject=${subj}&body=${encodeURIComponent(buildHygieneMsg())}`;
    });
  }
})();
