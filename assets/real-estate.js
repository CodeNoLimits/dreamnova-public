(function () {
  const THRESHOLD = 6055070;
  const priceInput = document.getElementById('re-price');
  const outPrice = document.getElementById('out-re-price');
  const outTier1 = document.getElementById('out-tier1');
  const outTier2 = document.getElementById('out-tier2');
  const outTotal = document.getElementById('out-tax-total');
  const outRate = document.getElementById('out-tax-rate');
  const presets = document.querySelectorAll('.pill-btn[data-preset]');

  function fmtILS(n, decimals) {
    return '₪' + n.toLocaleString('en-US', {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals
    });
  }

  function updateTax(rawVal) {
    const val = Math.max(0, Number(rawVal) || 0);
    const b1Base = Math.min(val, THRESHOLD);
    const b2Base = Math.max(0, val - THRESHOLD);
    const t1 = b1Base * 0.08;
    const t2 = b2Base * 0.10;
    const total = t1 + t2;
    const effRate = val > 0 ? (total / val) * 100 : 0;

    outPrice.textContent = fmtILS(val, 0);
    outTier1.textContent = fmtILS(t1, 2);
    outTier2.textContent = fmtILS(t2, 2);
    outTotal.textContent = fmtILS(total, 2);
    outRate.textContent = effRate.toFixed(2) + '%';

    const barB1 = document.getElementById('bar-re-b1');
    const lblB1 = document.getElementById('lbl-re-b1');
    const barB2 = document.getElementById('bar-re-b2');
    const lblB2 = document.getElementById('lbl-re-b2');
    if (barB1 && lblB1 && barB2 && lblB2 && total > 0) {
      const p1 = (t1 / total) * 100;
      const p2 = (t2 / total) * 100;
      barB1.style.width = p1.toFixed(1) + '%';
      lblB1.textContent = p1.toFixed(1) + '% of tax';
      barB2.style.width = p2.toFixed(1) + '%';
      lblB2.textContent = p2.toFixed(1) + '% of tax';
    }

    presets.forEach(btn => {
      btn.classList.toggle('active', Number(btn.dataset.preset) === val);
    });
  }

  priceInput.addEventListener('input', () => updateTax(priceInput.value));

  presets.forEach(btn => {
    btn.addEventListener('click', () => {
      priceInput.value = btn.dataset.preset;
      updateTax(btn.dataset.preset);
    });
  });

  updateTax(priceInput.value);

  document.querySelectorAll('[data-pkg-pick]').forEach(link => {
    link.addEventListener('click', () => {
      const sel = document.getElementById('re-package');
      if (sel) sel.value = link.dataset.pkgPick;
    });
  });

  function buildReMsg() {
    const co = document.getElementById('re-company').value.trim() || 'Licensed Developer / Broker';
    const pkg = document.getElementById('re-package').value;
    const lang = document.getElementById('re-lang').value;
    return `Hi DreamNova Real Estate,\n• Company / City: ${co}\n• Package: ${pkg}\n• Languages: ${lang}`;
  }

  document.getElementById('re-form').addEventListener('submit', function (e) {
    e.preventDefault();
    window.open('https://wa.me/972584921492?text=' + encodeURIComponent(buildReMsg()), '_blank', 'noopener,noreferrer');
  });

  document.getElementById('btn-re-mail').addEventListener('click', function () {
    const subj = encodeURIComponent('DreamNova Real Estate Growth Engine Brief');
    window.location.href = `mailto:davidamortech@gmail.com?subject=${subj}&body=${encodeURIComponent(buildReMsg())}`;
  });
})();
