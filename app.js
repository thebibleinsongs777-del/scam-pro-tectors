/* Scam Pro-Tecters — dossiers, reality math, field reports. */
(() => {
  'use strict';

  const APPS = Array.isArray(window.SPT_APPS) ? window.SPT_APPS : [];
  const LABEL = { avoid: 'Avoid', caution: 'Caution', verified: 'Verified' };
  const displayVerdict = (app) => (app.real ? app.verdict : 'sample');
  const displayLabel = (app) => (app.real ? LABEL[app.verdict] : 'Sample');
  const $ = (sel) => document.querySelector(sel);

  const esc = (value) => String(value).replace(/[&<>"']/g, (ch) => (
    { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]
  ));

  const money = (n, digits = 2) => '$' + Number(n).toLocaleString('en-US', {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });

  const compact = (n) => '$' + Number(n).toLocaleString('en-US', { maximumFractionDigits: 0 });
  const int = (n) => Number(n).toLocaleString('en-US');

  /* ---------------- stats ---------------- */

  function renderStats() {
    const count = (verdict) => APPS.filter((app) => app.verdict === verdict).length;
    $('#dossierCount').textContent = String(APPS.length);

    $('#stats').innerHTML = `
      <div><dt>Real services tracked</dt><dd>${APPS.length}</dd></div>
      <div><dt>Verified</dt><dd>${count('verified')}</dd></div>
      <div><dt>Caution</dt><dd>${count('caution')}</dd></div>
      <div><dt>Avoid</dt><dd>${count('avoid')}</dd></div>
    `;
  }

  /* ---------------- grid ---------------- */

  const state = { query: '', verdict: 'all' };

  function matches(app) {
    if (state.verdict !== 'all' && displayVerdict(app) !== state.verdict) return false;
    const q = state.query.trim();
    if (!q) return true;
    const haystack = [
      app.name,
      app.category,
      app.promise,
      app.payoutNote,
      ...app.flags.flatMap((flag) => [flag.title, flag.detail]),
    ].join(' ').toLowerCase();
    const squash = (value) => value.toLowerCase().replace(/[^a-z0-9]/g, '');
    return haystack.includes(q.toLowerCase()) || squash(haystack).includes(squash(q));
  }

  function cardHTML(app) {
    const initials = app.name.replace(/[^A-Za-z]/g, '').slice(0, 2).toUpperCase();
    const dv = displayVerdict(app);
    const paid = app.paidLabel
      ? `<b class="num num-text tone">${esc(app.paidLabel)}</b>`
      : app.effectiveHourly === 0
        ? '<b class="num tone">None</b>'
        : `<b class="num tone">${money(app.effectiveHourly)}<small>/hr</small></b>`;

    return `
      <button class="card" type="button" data-verdict="${dv}" data-id="${app.id}"
        aria-label="Open dossier for ${esc(app.name)}, verdict ${displayLabel(app)}, trust ${app.score} out of 100">
        <span class="card-top">
          <span class="tile" aria-hidden="true">${initials}</span>
          <span class="card-id">
            <span class="card-name">${esc(app.name)}</span>
            <span class="card-cat">${esc(app.category)}</span>
          </span>
          <span class="pill pill-${dv}">${displayLabel(app)}</span>
        </span>
        <span class="cmp">
          <span class="cmp-cell"><span>Advertised</span>${app.promiseLabel
            ? `<b class="num num-text">${esc(app.promiseLabel)}</b>`
            : `<b class="num">${compact(app.promisedWeekly)}<small>${app.promiseUnit || '/wk'}</small></b>`}</span>
          <span class="cmp-cell"><span>${app.estimate ? 'Realistic rate' : 'Actually paid'}</span>${paid}</span>
        </span>
        <span class="mini">
          ${app.real ? '<span class="real-mark">Real service</span>' : ''}
          <span>${esc(app.adLoadLabel || `${app.adLoad} min ads/hr`)}</span>
          ${app.threshold ? `<span>${esc(app.thresholdShort || `${app.threshold} to cash out`)}</span>` : ''}
          <span>${esc(app.reportsLabel || app.reports + ' reports')}</span>
        </span>
        <span class="meter" aria-hidden="true"><i style="width:${app.score}%"></i></span>
        <span class="card-foot">
          <span>Trust ${app.score}/100</span>
          ${app.platform ? `<span class="card-platform">${esc(app.platformShort || app.platform)}</span>` : ''}
          <span class="open">Open dossier <span aria-hidden="true">→</span></span>
        </span>
      </button>
    `;
  }

  function renderGrid() {
    const list = APPS.filter(matches).sort((a, b) => a.score - b.score);
    $('#grid').innerHTML = list.map(cardHTML).join('');
    $('#empty').hidden = list.length > 0;

    const count = $('#resultCount');
    if (state.query.trim() || state.verdict !== 'all') {
      count.textContent = `${list.length} of ${APPS.length} dossiers shown`;
    } else {
      count.textContent = `${APPS.length} dossiers · sorted by trust, lowest first`;
    }
  }

  /* ---------------- dossier drawer ---------------- */

  const drawer = $('#drawer');
  let lastFocus = null;

  function dossierHTML(app) {
    const dv = displayVerdict(app);
    const advertisedHourly = app.promisedWeekly / 10;
    const share = advertisedHourly > 0 ? Math.round((app.effectiveHourly / advertisedHourly) * 100) : 0;
    const hoursNeeded = app.effectiveHourly > 0 ? app.promisedWeekly / app.effectiveHourly : null;

    let callout;
    if (app.callout) {
      callout = esc(app.callout);
    } else if (hoursNeeded === null) {
      callout = `There is no number of hours that gets you the advertised ${compact(app.promisedWeekly)}: no verified payout exists.`;
    } else if (app.promiseUnit) {
      callout = `The advertised ${compact(app.promisedWeekly)} is a headline ceiling for one offer, not an hourly rate, so it does not convert into a meaningful number of hours.`;
    } else {
      const weeks = hoursNeeded / 40;
      const weekText = weeks >= 1.5 ? ` — about ${int(Math.round(weeks))} full 40-hour weeks` : '';
      const shareText = app.promiseUnit ? '' : ` That is ${share}% of the promise.`;
      callout = `Earning the advertised ${compact(app.promisedWeekly)} in one go takes <b>${int(Math.round(hoursNeeded))} hours</b>${weekText}.${shareText}`;
    }

    const flags = app.flags.map((flag) => `
      <li class="flag flag-${flag.severity}">
        <span class="flag-dot" aria-hidden="true"></span>
        <div>
          <h4>${esc(flag.title)}</h4>
          <p>${esc(flag.detail)}</p>
        </div>
      </li>
    `).join('');

    const cleared = app.cleared && app.cleared.length ? `
      <h3 class="sheet-h">What they get right</h3>
      <ul class="cleared">${app.cleared.map((item) => `<li>${esc(item)}</li>`).join('')}</ul>
    ` : '';

    const evidence = app.evidence.map((item) => item.summary
      ? `<figure class="quote quote-summary">
          <p>${esc(item.text)}</p>
          <figcaption>${esc(item.source)} · ${esc(item.date)}</figcaption>
        </figure>`
      : `<figure class="quote">
          <blockquote>“${esc(item.quote)}”</blockquote>
          <figcaption>${esc(item.source)} · ${esc(item.date)}</figcaption>
        </figure>`).join('');

    const sources = app.sources && app.sources.length ? `
      <h3 class="sheet-h">Sources</h3>
      <ul class="sources">
        ${app.sources.map((item) => `<li><a href="${esc(item.url)}" target="_blank" rel="noopener noreferrer">${esc(item.label)} <span aria-hidden="true">↗</span></a></li>`).join('')}
      </ul>
    ` : '';

    $('#sheetBody').innerHTML = `
      <div class="dossier-meta">
        <span class="pill pill-${dv}">${displayLabel(app)}</span>
        <span class="dossier-cat">${esc(app.category)}</span>
        ${app.platform ? `<span class="platform-tag">${esc(app.platform)}</span>` : ''}
        ${app.real ? '<span class="real-tag">Real service · public sources</span>' : ''}
      </div>
      <h2 class="dossier-name" id="dName">${esc(app.name)}</h2>
      <p class="dossier-tag">${esc(app.promise)}</p>

      <div class="trust">
        <div class="trust-head"><span>Trust score</span><b>${app.score}<span>/100</span></b></div>
        <div class="meter" aria-hidden="true"><i style="width:${app.score}%"></i></div>
      </div>

      <div class="duo">
        <div class="pane pane-promise">
          <span>The promise</span>
          <b>${app.promiseLabel ? esc(app.promiseLabel) : `${compact(app.promisedWeekly)}<small>${app.promiseUnit || '/wk'}</small>`}</b>
          <p>“${esc(app.promise)}”</p>
        </div>
        <div class="pane pane-real">
          <span>${app.estimate ? 'What users report' : 'What actually lands'}</span>
          <b>${app.paidLabel ? esc(app.paidLabel) : app.effectiveHourly === 0 ? 'Nothing' : money(app.effectiveHourly) + '<small>/hr</small>'}</b>
          <p>${esc(app.payoutNote)}</p>
        </div>
      </div>

      <div class="facts">
        ${app.platform ? `<div><span>Platform</span><b>${esc(app.platform)}</b></div>` : ''}
        <div><span>Ad load</span><b>${app.adLoadLabel ? esc(app.adLoadLabel) : `${app.adLoad}<small> min/hr</small>`}</b></div>
        <div><span>Cashout threshold</span><b>${esc(app.threshold || 'Not published')}</b></div>
        <div><span>Out of pocket for better payouts</span><b>${esc(app.spend || 'Not published')}</b></div>
        <div><span>Users who reach it</span><b>${esc(app.reachLabel || `${app.reachRate}%`)}</b></div>
        <div><span>Cashout time</span><b>${esc(app.payoutLabel || (app.payoutDays === null ? 'Never seen' : `${app.payoutDays} days`))}</b></div>
      </div>

      <p class="callout">${callout}</p>

      <h3 class="sheet-h">${app.verdict === 'verified' ? 'Watch-outs' : 'Red flags'}</h3>
      <ul class="flags">${flags}</ul>

      ${cleared}

      <h3 class="sheet-h">Receipts <span class="h-count">${esc(app.reportsLabel || `${int(app.reports)} reports`)}</span></h3>
      ${evidence}

      ${sources}

      <div class="advice advice-${dv}">
        <span>What we'd tell a friend</span>
        <p>${esc(app.advice)}</p>
      </div>

      <button class="btn btn-ghost" type="button" data-report="${esc(app.name)}">Report your experience with ${esc(app.name)} →</button>
      <p class="checked">Last checked ${esc(app.checked)} · ${esc(app.reportsLabel || `${int(app.reports)} field reports`)}</p>
    `;
  }

  function openDossier(id) {
    const app = APPS.find((item) => item.id === id);
    if (!app) return;

    lastFocus = document.activeElement;
    dossierHTML(app);
    drawer.hidden = false;
    document.body.classList.add('locked');
    requestAnimationFrame(() => drawer.classList.add('is-open'));

    const sheet = drawer.querySelector('.sheet');
    sheet.scrollTop = 0;
    $('#closeSheet').focus();
  }

  function closeDossier() {
    if (drawer.hidden) return;
    drawer.classList.remove('is-open');
    document.body.classList.remove('locked');
    window.setTimeout(() => {
      if (!drawer.classList.contains('is-open')) drawer.hidden = true;
    }, 260);
    if (lastFocus && typeof lastFocus.focus === 'function') lastFocus.focus();
  }

  /* ---------------- field reports ---------------- */

  const STORE = 'spt.reports.v1';
  let reports = [];

  try {
    const stored = JSON.parse(localStorage.getItem(STORE) || '[]');
    if (Array.isArray(stored)) reports = stored;
  } catch (err) {
    reports = [];
  }

  function saveReports() {
    try {
      localStorage.setItem(STORE, JSON.stringify(reports));
    } catch (err) {
      /* Storage can be full or blocked; the list still works for this page. */
    }
  }

  function renderReports() {
    $('#reportCount').textContent = String(reports.length);
    $('#reportList').innerHTML = reports.map((report) => `
      <li class="report">
        <div class="report-top">
          <b>${esc(report.app)}</b>
          <span>${esc(report.dateLabel)}</span>
        </div>
        <p class="report-money">
          Promised ${report.promised === null ? '—' : money(report.promised)}
          · received ${report.received === null ? '—' : money(report.received)}
        </p>
        ${report.note ? `<p class="report-note">${esc(report.note)}</p>` : ''}
        <button class="remove" type="button" data-remove="${report.id}" aria-label="Delete report for ${esc(report.app)}">Delete</button>
      </li>
    `).join('');
    $('#reportEmpty').hidden = reports.length > 0;
  }

  function numberOrNull(input) {
    const raw = input.value.trim();
    if (raw === '') return null;
    const value = Number(raw);
    return Number.isFinite(value) && value >= 0 ? value : null;
  }

  /* ---------------- app scanner ---------------- */

  const HISTORY = {
    ontime: { points: 30 },
    late: { points: 20 },
    stuck: { points: 8 },
    never: { points: 0 },
  };

  const clamp = (n, min, max) => Math.min(max, Math.max(min, n));
  let scanned = false;

  function renderScan() {
    const name = $('#sName').value.trim() || 'This app';
    const advertised = Math.max(0, Number($('#sAdvertised').value) || 0);
    const paid = Math.max(0, Number($('#sPaid').value) || 0);
    const hours = Math.max(0, Number($('#sHours').value) || 0);
    const threshold = Math.max(0, Number($('#sThreshold').value) || 0);
    const adload = Math.max(0, Number($('#sAdload').value) || 0);
    const history = $('#sHistory').value;

    if (!advertised || !hours) {
      $('#scanStatus').textContent = 'Add the advertised hourly pay and the hours you spent, then score it.';
      return;
    }
    $('#scanStatus').textContent = '';

    const effective = paid / hours;
    const kept = clamp(effective / advertised, 0, 1);
    const weekly = effective * 10;
    const weeks = threshold <= 0 ? 0 : (weekly > 0 ? threshold / weekly : Infinity);

    const rows = [
      { label: 'Pay vs promise', points: Math.round(kept * 40), max: 40 },
      { label: 'Payout history', points: HISTORY[history].points, max: 30 },
      {
        label: 'Cashout threshold',
        points: Math.round(weeks === 0 ? 15 : 15 * clamp(1 - (weeks - 1) / 11, 0, 1)),
        max: 15,
      },
      { label: 'Ad load', points: Math.round(15 * clamp(1 - adload / 15, 0, 1)), max: 15 },
    ];

    const total = rows.reduce((sum, row) => sum + row.points, 0);
    const verdict = total >= 75 ? 'verified' : total >= 45 ? 'caution' : 'avoid';
    const lines = {
      verified: 'This one mostly does what it says. Keep your own receipt and re-check if the rate changes.',
      caution: 'It pays something, but not the way the ad promised. Treat every headline number as marketing.',
      avoid: 'The numbers do not support the promise. Do not spend hours chasing a payout you cannot see.',
    };

    const findings = [];
    if (history === 'never') findings.push(['bad', 'Nothing has ever been paid out. Everything else in the app is decoration.']);
    if (history === 'stuck') findings.push(['bad', 'A withdrawal that never arrives is a payout failure, not a delay.']);
    if (history === 'late') findings.push(['warn', 'Payouts arrive late or short, so any rate you see is provisional until the money clears.']);
    if (history === 'ontime') findings.push(['good', 'Payouts have arrived on time and in full, which is the thing most apps fail at.']);

    if (kept < 0.5) {
      findings.push(['bad', `You kept ${Math.round(kept * 100)}% of the advertised rate. The headline is doing the selling, not the app.`]);
    } else if (kept < 0.9) {
      findings.push(['warn', `The real rate is ${Math.round(kept * 100)}% of the claim: payable, but overstated.`]);
    } else {
      findings.push(['good', 'The advertised rate roughly holds against what you were paid.']);
    }

    if (!Number.isFinite(weeks)) {
      findings.push(['bad', `The ${money(threshold, 0)} cashout is unreachable: with nothing paid out, no number of hours gets you there.`]);
    } else if (weeks > 12) {
      findings.push(['bad', `The ${money(threshold, 0)} cashout is about ${int(Math.round(weeks))} weeks away at this pace.`]);
    } else if (weeks > 1) {
      findings.push(['warn', `Reaching the ${money(threshold, 0)} threshold takes about ${Math.round(weeks)} weeks at this rate.`]);
    } else if (threshold > 0) {
      findings.push(['good', `The ${money(threshold, 0)} threshold is reachable inside a week at this rate.`]);
    }

    if (adload >= 10) {
      findings.push(['bad', `${adload} minutes of ads per hour — the app is paid whether or not you are.`]);
    } else if (adload >= 5) {
      findings.push(['warn', `${adload} minutes of ads per hour eats into every hour you log.`]);
    } else {
      findings.push(['good', 'Ad load is low, so the app is not obviously farming your attention.']);
    }

    const thresholdLabel = threshold <= 0
      ? 'None'
      : !Number.isFinite(weeks)
        ? 'Never'
        : weeks < 1 ? '<1 wk' : `${Math.round(weeks)} wk`;
    const adCost = paid > 0 ? `${int(Math.round((adload * hours) / paid))} min` : '—';

    $('#scanPlaceholder').hidden = true;
    $('#scanBody').hidden = false;
    $('#scanResult').dataset.verdict = verdict;
    $('#scanBody').innerHTML = `
      <div class="sv-top">
        <div>
          <span class="sv-label">Scan result</span>
          <h3>${esc(name)}</h3>
        </div>
        <span class="pill pill-${verdict}">${LABEL[verdict]}</span>
      </div>
      <div class="sv-score"><b>${total}</b><span>/100</span></div>
      <div class="meter" aria-hidden="true"><i style="width:${total}%"></i></div>
      <p class="sv-line">${lines[verdict]}</p>

      <div class="breakdown">
        ${rows.map((row) => `
          <div class="brow">
            <div class="brow-top"><span>${row.label}</span><b>${row.points}<small>/${row.max}</small></b></div>
            <div class="bar" aria-hidden="true"><i style="width:${(row.points / row.max) * 100}%"></i></div>
          </div>
        `).join('')}
      </div>

      <dl class="scan-facts">
        <div><dt>Effective hourly</dt><dd>${money(effective)}</dd></div>
        <div><dt>Promise kept</dt><dd>${Math.round(kept * 100)}%</dd></div>
        <div><dt>Threshold</dt><dd>${thresholdLabel}</dd></div>
        <div><dt>Ads per $1 earned</dt><dd>${adCost}</dd></div>
      </dl>

      <ul class="findings">
        ${findings.slice(0, 4).map(([tone, text]) => `<li class="f-${tone}">${esc(text)}</li>`).join('')}
      </ul>

      <div class="scan-foot">
        <span>Scored from your inputs · not a published dossier</span>
        <button class="link-btn" type="button" id="scanClear">Clear</button>
      </div>
    `;
  }

  /* ---------------- wiring ---------------- */

  renderStats();
  renderGrid();
  renderReports();

  $('#grid').addEventListener('click', (event) => {
    const card = event.target.closest('.card');
    if (card) openDossier(card.dataset.id);
  });

  $('#search').addEventListener('input', (event) => {
    state.query = event.target.value;
    renderGrid();
  });

  document.querySelectorAll('.chip').forEach((chip) => {
    chip.addEventListener('click', () => {
      state.verdict = chip.dataset.verdict;
      document.querySelectorAll('.chip').forEach((other) => {
        const active = other === chip;
        other.classList.toggle('is-active', active);
        other.setAttribute('aria-pressed', String(active));
      });
      renderGrid();
    });
  });

  drawer.addEventListener('click', (event) => {
    if (event.target.closest('[data-close]')) closeDossier();

    const reportButton = event.target.closest('[data-report]');
    if (reportButton) {
      closeDossier();
      $('#rApp').value = reportButton.dataset.report;
      $('#report').scrollIntoView({ behavior: 'smooth', block: 'start' });
      window.setTimeout(() => $('#rApp').focus({ preventScroll: true }), 300);
    }
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') closeDossier();

    const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName);
    if (!typing && (event.key === '/' || ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k'))) {
      event.preventDefault();
      $('#search').focus();
      $('#search').select();
    }
  });

  $('#scanForm').addEventListener('submit', (event) => {
    event.preventDefault();
    scanned = true;
    renderScan();
  });

  ['#sName', '#sAdvertised', '#sPaid', '#sHours', '#sThreshold', '#sHistory'].forEach((sel) => {
    $(sel).addEventListener('input', () => { if (scanned) renderScan(); });
  });

  $('#sAdload').addEventListener('input', (event) => {
    $('#sAdloadOut').textContent = `${event.target.value} min`;
    if (scanned) renderScan();
  });

  $('#scanResult').addEventListener('click', (event) => {
    if (event.target.id !== 'scanClear') return;
    $('#scanForm').reset();
    $('#sAdloadOut').textContent = `${$('#sAdload').value} min`;
    scanned = false;
    $('#scanBody').hidden = true;
    $('#scanBody').innerHTML = '';
    $('#scanPlaceholder').hidden = false;
    $('#scanStatus').textContent = '';
    delete $('#scanResult').dataset.verdict;
    $('#sAdvertised').focus();
  });

  $('#scanForm').addEventListener('keydown', (event) => {
    if (event.key === 'Enter' && event.target.tagName !== 'TEXTAREA') {
      event.preventDefault();
      $('#scanForm').requestSubmit();
    }
  });

  $('#reportForm').addEventListener('submit', (event) => {
    event.preventDefault();

    const appName = $('#rApp').value.trim();
    if (!appName) return;

    reports.unshift({
      id: String(Date.now()),
      app: appName,
      promised: numberOrNull($('#rPromised')),
      received: numberOrNull($('#rReceived')),
      note: $('#rNote').value.trim(),
      dateLabel: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
    });

    saveReports();
    renderReports();
    event.target.reset();

    const status = $('#formStatus');
    status.textContent = 'Logged. It is saved on this device only.';
    window.setTimeout(() => { if (status.textContent) status.textContent = ''; }, 4000);
  });

  $('#reportList').addEventListener('click', (event) => {
    const button = event.target.closest('[data-remove]');
    if (!button) return;
    reports = reports.filter((report) => report.id !== button.dataset.remove);
    saveReports();
    renderReports();
  });
})();
