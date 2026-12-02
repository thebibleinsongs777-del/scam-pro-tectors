/* Scam Pro-Tectors — dossiers, reality math, payout log. */
(() => {
  'use strict';

  /* ---------------- origin guard ---------------- */

  // The dossiers only render on the site's own hosts. A copy served anywhere
  // else gets a notice instead of a working page. If you move the site to a
  // new domain, add it here first or the notice will appear on your own site.
  const OFFICIAL_HOSTS = [
    'www.scampro-tectors.com',
    'scampro-tectors.com',
    'scam-pro-tectors-bvums9-preview.freebuff.site',
    'scam-pro-tectors-bvums9.freebuff.site',
    'localhost',
    '127.0.0.1',
  ];

  const HOST = location.hostname;
  const UNOFFICIAL = Boolean(HOST) && !HOST.endsWith('.freebuff.site') && !OFFICIAL_HOSTS.includes(HOST);

  if (UNOFFICIAL) {
    const panel = document.createElement('div');
    panel.style.cssText = 'max-width:38rem;margin:16vh auto;padding:0 24px;font:16px/1.6 system-ui,sans-serif;color:#f2f2ee';

    const title = document.createElement('h1');
    title.style.cssText = 'margin:0 0 14px;font-size:26px;letter-spacing:-0.02em';
    title.textContent = 'Unofficial copy';

    const body = document.createElement('p');
    body.style.cssText = 'margin:0 0 12px;color:#9aa0a9';
    body.textContent = 'This is not the Scam Pro-Tectors site. Scores, prices and sources here may be edited, out of date, or missing. Read the real, dated version at ';

    const link = document.createElement('a');
    link.href = 'https://www.scampro-tectors.com/';
    link.textContent = 'www.scampro-tectors.com';
    link.style.color = '#ff5533';
    body.append(link);

    const code = document.createElement('p');
    code.style.cssText = 'margin:0;font:12px/1.6 ui-monospace,monospace;color:#6d737c';
    code.textContent = 'HOST ' + HOST + ' · NOT VERIFIED';

    panel.append(title, body, code);
    document.body.replaceChildren(panel);
    document.body.style.background = '#0a0b0d';
    return;
  }

  const APPS = Array.isArray(window.SPT_APPS) ? window.SPT_APPS : [];
  const LABEL = { avoid: 'Avoid', caution: 'Caution', verified: 'Verified', fake: 'Fake' };
  const displayVerdict = (app) => (app.fake ? 'fake' : app.real ? app.verdict : 'sample');
  const displayLabel = (app) => (app.fake ? 'Fake' : app.real ? LABEL[app.verdict] : 'Sample');
  const evidenceDateLabel = (app) => {
    const years = (app.evidence || [])
      .flatMap((item) => String(item.date || '').match(/\b(?:19|20)\d{2}\b/g) || [])
      .map(Number);
    if (!years.length) return '';
    const first = Math.min(...years);
    const last = Math.max(...years);
    return first === last ? ` · dated ${first}` : ` · dated ${first}–${last}`;
  };
  const $ = (sel) => document.querySelector(sel);

  /* ---------------- mail helpers ---------------- */

  // Mail apps are fragile about mailto: URLs. Everything we hand them is reduced
  // to plain ASCII, the address goes in the path rather than a query field, and
  // the body is capped well under the ~2,000 characters strict handlers accept.
  const SUPPORT_ADDRESS = 'Myersx3Builders@gmail.com';
  const MAIL_BODY_LIMIT = 700;

  const asciiText = (value) => String(value)
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[\u2013\u2014]/g, '-')
    .replace(/\u00b7/g, '|')
    .replace(/\u2026/g, '...')
    .replace(/[^\x20-\x7E\n]/g, '');

  function buildMailto({ to = SUPPORT_ADDRESS, subject = '', body = '' } = {}) {
    const address = String(to).trim() || SUPPORT_ADDRESS;
    const text = asciiText(body);
    const capped = text.length > MAIL_BODY_LIMIT
      ? `${text.slice(0, MAIL_BODY_LIMIT - 32).replace(/\s+\S*$/, '')}\n\n[shortened to fit your mail app]`
      : text;

    const query = [];
    if (subject) query.push(`subject=${encodeURIComponent(asciiText(subject))}`);
    if (capped) query.push(`body=${encodeURIComponent(capped)}`);
    return `mailto:${address}${query.length ? `?${query.join('&')}` : ''}`;
  }

  const openMail = (draft) => window.location.assign(buildMailto(draft));

  const esc = (value) => String(value).replace(/[&<>"']/g, (ch) => (
    { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]
  ));

  const money = (n, digits = 2) => '$' + Number(n).toLocaleString('en-US', {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });

  const compact = (n) => '$' + Number(n).toLocaleString('en-US', { maximumFractionDigits: 0 });
  const int = (n) => Number(n).toLocaleString('en-US');

  /* ---------------- ratings ---------------- */

  const RATING_LABELS = { appStore: 'App Store', googlePlay: 'Google Play', trustpilot: 'Trustpilot' };

  function ratingScore(block) {
    return block && typeof block.score === 'number' ? block.score.toFixed(1) : null;
  }

  function ratingTitle(name, block) {
    if (block.status === 'none') return `${name}: ${block.note || 'no listing'}`;
    const bits = [`${name}: ${ratingScore(block)} out of 5`];
    if (block.count) bits.push(`from ${block.count}`);
    if (block.checked) bits.push(`checked ${block.checked}`);
    if (block.note) bits.push(block.note);
    return bits.join(' — ');
  }

  function ratingsPills(ratings) {
    const pills = [];
    const push = (cls, text, title) => pills.push(
      `<span class="rating-pill ${cls}" title="${esc(title)}">${esc(text)}</span>`,
    );

    for (const key of ['appStore', 'googlePlay']) {
      const block = ratings[key];
      if (!block) continue;
      const score = ratingScore(block);
      if (score) push(`rating-${key}`, `${key === 'appStore' ? '★' : '▶'} ${score}`, ratingTitle(RATING_LABELS[key], block));
      else if (block.status === 'none') push('rating-off', `${RATING_LABELS[key]}: none`, block.note || 'no listing');
    }

    const trustpilot = ratings.trustpilot;
    if (trustpilot) {
      if (trustpilot.status === 'scored' && ratingScore(trustpilot)) {
        push('rating-tp', `TP ${ratingScore(trustpilot)}`, ratingTitle('Trustpilot', trustpilot));
      } else {
        const label = trustpilot.status === 'suspended' ? 'no score' : 'none';
        push('rating-off', `TP: ${label}`, trustpilot.note || 'no Trustpilot score');
      }
    }

    if (ratings.editorial && ratings.editorial.length) {
      const count = ratings.editorial.length;
      push('rating-ed', `${count} editorial${count === 1 ? '' : 's'}`,
        ratings.editorial.map((item) => `${item.label} ${item.score}`).join(' · '));
    }

    return pills.join('');
  }

  function ratingRow(name, block) {
    if (block.status === 'none') {
      return `<tr><td>${esc(name)}</td><td colspan="3">${esc(block.note || 'No listing')}</td></tr>`;
    }
    if (block.status && block.status !== 'scored') {
      const note = block.note ? ` — ${esc(block.note)}` : '';
      const date = block.checked ? ` <span class="rating-date">checked ${esc(block.checked)}</span>` : '';
      return `<tr><td>${esc(name)}</td><td colspan="3"><b>No score</b>${note}${date}</td></tr>`;
    }
    return `<tr><td>${esc(name)}</td><td><b>${esc(ratingScore(block))}</b> / 5</td>`
      + `<td>${esc(block.count || '—')}</td><td>${block.checked ? esc(block.checked) : '—'}</td></tr>`;
  }

  function ratingsBlock(ratings) {
    if (!ratings) return '';

    const rows = [];
    if (ratings.appStore) rows.push(ratingRow('App Store', ratings.appStore));
    if (ratings.googlePlay) rows.push(ratingRow('Google Play', ratings.googlePlay));
    if (ratings.trustpilot) rows.push(ratingRow('Trustpilot', ratings.trustpilot));

    const table = rows.length
      ? `<table class="ratings-table">
          <thead><tr><th>Source</th><th>Score</th><th>Ratings</th><th>Checked</th></tr></thead>
          <tbody>${rows.join('')}</tbody>
        </table>`
      : '';

    const list = ratings.editorial && ratings.editorial.length ? ratings.editorial : null;
    const editorial = list
      ? `<h4 class="ratings-sub">Editorial scores <span class="h-count">${list.length} reviews</span></h4>
        <ul class="editorial">
          ${list.map((item) => `<li><span>${esc(item.label)}</span><b>${esc(item.score)}</b></li>`).join('')}
        </ul>
        <p class="ratings-note">Published on different scales, so read the spread rather than any single figure.</p>`
      : '';

    return `<h3 class="sheet-h">Ratings <span class="h-count">store and review-site figures</span></h3>
      ${table}
      ${editorial}`;
  }

  /* ---------------- stats ---------------- */

  function renderStats() {
    const count = (verdict) => APPS.filter((app) => displayVerdict(app) === verdict).length;
    $('#dossierCount').textContent = String(APPS.length);

    $('#stats').innerHTML = `
      <div><dt>Listings tracked</dt><dd>${APPS.length}</dd></div>
      <div><dt>Verified</dt><dd>${count('verified')}</dd></div>
      <div><dt>Caution</dt><dd>${count('caution')}</dd></div>
      <div><dt>Avoid</dt><dd>${count('avoid')}</dd></div>
      <div><dt>Fake</dt><dd>${count('fake')}</dd></div>
    `;

    document.querySelectorAll('.chip').forEach((chip) => {
      const verdict = chip.dataset.verdict;
      const value = verdict === 'all' ? APPS.length : count(verdict);
      const target = chip.querySelector('.chip-count');
      if (target) target.textContent = String(value);
    });
  }

  /* ---------------- grid ---------------- */

  const state = { query: '', verdict: 'all', sort: 'trust-asc' };

  const SORT_LABELS = {
    'trust-asc': 'Trust: lowest first',
    'trust-desc': 'Trust: highest first',
    'ad-asc': 'Ad load: lowest first',
    'ad-desc': 'Ad load: highest first',
    'threshold-asc': 'Cashout minimum: lowest first',
    'threshold-desc': 'Cashout minimum: highest first',
    'name-asc': 'Name: A–Z',
  };

  function thresholdValue(app) {
    const text = String(app.threshold || '').trim();
    if (!text || /not published|unknown|—/i.test(text)) return null;
    if (/^(none|no cashout|no fixed|no minimum)/i.test(text)) return 0;
        const match = text.replace(/,/g, '').match(/[$£€]\s*(\d+(?:\.\d+)?)/);
    return match ? Number(match[1]) : null;
  }

    function adLoadValue(app) {
    if (typeof app.adLoad === 'number') return app.adLoad;
    const match = String(app.adLoadLabel || '').replace(/,/g, '').match(/(\d+(?:\.\d+)?)\s*min/i);
    return match ? Number(match[1]) : null;
  }

  function byName(a, b) {
    return a.name.localeCompare(b.name, 'en', { sensitivity: 'base' });
  }

  function compareThreshold(a, b, direction) {
    const av = thresholdValue(a);
    const bv = thresholdValue(b);
    if (av === null && bv === null) return byName(a, b);
    if (av === null) return 1;
    if (bv === null) return -1;
    return (av - bv) * direction || byName(a, b);
  }

  function compareAdLoad(a, b, direction) {
    const av = adLoadValue(a);
    const bv = adLoadValue(b);
    if (av === null && bv === null) return byName(a, b);
    if (av === null) return 1;
    if (bv === null) return -1;
    return (av - bv) * direction || byName(a, b);
  }

  const SORTS = {
    'trust-asc': (a, b) => (a.score - b.score) || byName(a, b),
    'trust-desc': (a, b) => (b.score - a.score) || byName(a, b),
    'ad-asc': (a, b) => compareAdLoad(a, b, 1),
    'ad-desc': (a, b) => compareAdLoad(a, b, -1),
    'threshold-asc': (a, b) => compareThreshold(a, b, 1),
    'threshold-desc': (a, b) => compareThreshold(a, b, -1),
    'name-asc': byName,
  };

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

  function findDossier(name) {
    const key = String(name || '').toLowerCase().replace(/[^a-z0-9]/g, '');
    if (!key) return null;
    return APPS.find((app) => app.name.toLowerCase().replace(/[^a-z0-9]/g, '') === key) || null;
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
      <article class="card" data-verdict="${dv}" data-id="${app.id}">
        <button class="card-main" type="button" data-id="${app.id}"
          aria-label="Open dossier for ${esc(app.name)}, verdict ${displayLabel(app)}, trust ${app.score} out of 100">
          <span class="card-top">
            <span class="tile" aria-hidden="true">${initials}</span>
            <span class="card-id">
              <span class="card-name">${esc(app.name)}</span>
              <span class="card-cat">${esc(app.category)}</span>
            </span>
            <span class="card-status">
              <span class="card-score" aria-hidden="true">${app.score}<small>/100</small></span>
              <span class="pill pill-${dv}">${displayLabel(app)}</span>
            </span>
          </span>
          <span class="cmp">
            <span class="cmp-cell"><span>Advertised</span>${app.promiseLabel
              ? `<b class="num num-text">${esc(app.promiseLabel)}</b>`
              : `<b class="num">${compact(app.promisedWeekly)}<small>${app.promiseUnit || '/wk'}</small></b>`}</span>
            <span class="cmp-cell"><span>${app.estimate ? 'Realistic rate' : 'Actually paid'}</span>${paid}</span>
          </span>
          ${app.ratings ? `<span class="ratings-row">${ratingsPills(app.ratings)}</span>` : ''}
          <span class="mini">
            ${app.fake ? '<span class="fake-mark">Fake app</span>' : app.real ? '<span class="real-mark">Real service</span>' : ''}
            <span>${esc(app.adLoadLabel || `${app.adLoad} min ads/hr`)}</span>
            ${app.threshold ? `<span>${esc(app.thresholdShort || `${app.threshold} to cash out`)}</span>` : ''}
            <span>${esc(app.reportsLabel || app.reports + ' reports')}</span>
          </span>
          <span class="meter" aria-hidden="true"><i style="width:${app.score}%"></i></span>
          <span class="card-foot">
            ${app.platform ? `<span class="card-platform">${esc(app.platformShort || app.platform)}</span>` : '<span>Public sources</span>'}
            <span class="open">Open dossier <span aria-hidden="true">→</span></span>
          </span>
        </button>
        <div class="card-actions">
          <button class="card-action" type="button" data-report-card="${esc(app.name)}">Log payout</button>
          <button class="card-action" type="button" data-scan-card="${app.id}">Scan similar</button>
        </div>
      </article>
    `;
  }

  function renderGrid() {
    const list = APPS.filter(matches);
    list.sort(SORTS[state.sort] || SORTS['trust-asc']);
    $('#grid').innerHTML = list.map(cardHTML).join('');
    $('#empty').hidden = list.length > 0;

    const q = state.query.trim();
    $('#emptyTitle').textContent = q
      ? `No dossiers match “${q}”.`
      : `No ${LABEL[state.verdict] || 'matching'} dossiers.`;
    $('#emptyHint').textContent = q
      ? 'Try a shorter app name, a category, or a red-flag term. If it is missing from the directory, scan it or log a payout below.'
      : 'Try another status or reset the filters. If the app is missing from the directory, scan it or log a payout below.';

    const pieces = [`${list.length} of ${APPS.length} dossiers`];
    if (q) pieces.push(`matching “${q}”`);
    if (state.verdict !== 'all') pieces.push(LABEL[state.verdict]);
    pieces.push(SORT_LABELS[state.sort] || SORT_LABELS['trust-asc']);
    $('#resultCount').textContent = pieces.join(' · ');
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
      <h3 class="sheet-h">Sources <span class="h-count">${app.sources.length} links</span></h3>
      <ul class="sources">
        ${app.sources.map((item) => `<li><a href="${esc(item.url)}" target="_blank" rel="noopener noreferrer">${esc(item.label)} <span aria-hidden="true">↗</span></a></li>`).join('')}
      </ul>
    ` : '';

    $('#sheetBody').innerHTML = `
      <div class="dossier-meta">
        <span class="pill pill-${dv}">${displayLabel(app)}</span>
        <span class="dossier-cat">${esc(app.category)}</span>
        ${app.platform ? `<span class="platform-tag">${esc(app.platform)}</span>` : ''}
        <span class="updated-tag">Sources checked ${esc(app.checked)}${evidenceDateLabel(app)}</span>
        ${app.fake ? '<span class="real-tag fake-tag">Fake listing · not a real service</span>' : app.real ? '<span class="real-tag">Real service · public sources</span>' : ''}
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

      ${ratingsBlock(app.ratings)}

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

      <div class="dossier-action-row">
        <button class="btn btn-ghost" type="button" data-report="${esc(app.name)}">Log payout →</button>
        <button class="btn btn-ghost" type="button" data-scan-id="${app.id}">Scan similar →</button>
      </div>
      <p class="checked">Sources checked ${esc(app.checked)}${evidenceDateLabel(app)} · ${esc(app.reportsLabel || `${int(app.reports)} field reports`)}</p>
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

  /* ---------------- payout log ---------------- */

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

  let editingId = null;

  function renderReports() {
    $('#reportCount').textContent = String(reports.length);
    $('#reportSummary').textContent = `${reports.length} report${reports.length === 1 ? '' : 's'} saved locally`;
    $('#reportTools').hidden = reports.length === 0;
    $('#reportList').innerHTML = reports.map((report) => {
      const match = findDossier(report.app);
      return `
      <li class="report">
        <div class="report-top">
          <b>${esc(report.app)}</b>
          <span>${esc(report.dateLabel || '')}</span>
        </div>
        <p class="report-money">
          Promised ${report.promised === null ? '—' : money(report.promised)}
          · received ${report.received === null ? '—' : money(report.received)}
        </p>
        ${report.note ? `<p class="report-note">${esc(report.note)}</p>` : ''}
        <div class="report-links">
          ${match
            ? `<button class="report-dossier" type="button" data-dossier="${match.id}">View ${esc(match.name)} dossier →</button>`
            : '<span class="report-unmatched">No matching dossier</span>'}
          <span class="report-separate">Local note · not merged into the dossier score</span>
        </div>
        <div class="report-actions">
          <button class="edit" type="button" data-edit="${esc(report.id)}" aria-label="Edit report for ${esc(report.app)}">Edit</button>
          <button class="remove" type="button" data-remove="${esc(report.id)}" aria-label="Delete report for ${esc(report.app)}">Delete</button>
        </div>
      </li>
    `;
    }).join('');
    $('#reportEmpty').hidden = reports.length > 0;
  }

  function resetReportForm() {
    editingId = null;
    $('#reportForm').reset();
    $('#reportFormTitle').textContent = 'Log a payout';
    $('#reportSubmit').textContent = 'Log the payout';
    $('#cancelEdit').hidden = true;
  }

  function startEditReport(id) {
    const report = reports.find((item) => item.id === id);
    if (!report) return;
    editingId = id;
    $('#rApp').value = report.app;
    $('#rPromised').value = report.promised === null ? '' : report.promised;
    $('#rReceived').value = report.received === null ? '' : report.received;
    $('#rNote').value = report.note || '';
    $('#reportFormTitle').textContent = 'Edit report';
    $('#reportSubmit').textContent = 'Update report';
    $('#cancelEdit').hidden = false;
    $('#reportForm').scrollIntoView({ behavior: 'smooth', block: 'center' });
    $('#rApp').focus({ preventScroll: true });
  }

  function startReport(appName = '') {
    resetReportForm();
    $('#rApp').value = appName;
    $('#report').scrollIntoView({ behavior: 'smooth', block: 'start' });
    window.setTimeout(() => $('#rApp').focus({ preventScroll: true }), 300);
  }

  function downloadReportFile(filename, content, type) {
    const blob = new Blob([content], { type });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function exportReports(format) {
    if (!reports.length) return;
    const stamp = new Date().toISOString().slice(0, 10);
    if (format === 'json') {
      downloadReportFile(
        `spt-field-reports-${stamp}.json`,
        JSON.stringify({ exportedAt: new Date().toISOString(), reports }, null, 2),
        'application/json'
      );
      return;
    }

    const cell = (value) => `"${String(value ?? '').replace(/"/g, '""')}"`;
    const rows = [
      ['app', 'promised', 'received', 'date', 'note'],
      ...reports.map((report) => [
        report.app,
        report.promised === null ? '' : report.promised,
        report.received === null ? '' : report.received,
        report.dateLabel || '',
        report.note || '',
      ]),
    ];
    downloadReportFile(
      `spt-field-reports-${stamp}.csv`,
      rows.map((row) => row.map(cell).join(',')).join('\r\n'),
      'text/csv'
    );
  }

  function numberOrNull(input) {
    const raw = input.value.trim();
    if (raw === '') return null;
    const value = Number(raw);
    return Number.isFinite(value) && value >= 0 ? value : null;
  }

  /* ---------------- app scanner ---------------- */

  const HISTORY = {
    ontime: { points: 30, label: 'Paid on time, every time' },
    late: { points: 20, label: 'Paid, but late or short' },
    stuck: { points: 8, label: 'Withdrawal stuck or disputed' },
    never: { points: 0, label: 'Never paid anything' },
  };

  const clamp = (n, min, max) => Math.min(max, Math.max(min, n));
  let scanned = false;
  let scanMode = 'hourly';
  let sampleLoaded = false;

  function setScanMode(mode) {
    scanMode = mode;
    document.querySelectorAll('[data-scan-mode]').forEach((button) => {
      const active = button.dataset.scanMode === mode;
      button.classList.toggle('is-active', active);
      button.setAttribute('aria-pressed', String(active));
    });

    const offerwall = mode === 'offerwall';
    $('#sAdvertisedUnit').textContent = offerwall ? 'total offer' : 'per hour';
    $('#sAdvertised').placeholder = offerwall ? 'e.g. 1225' : 'e.g. 15';
    $('#sAdvertisedHint').textContent = offerwall
      ? 'Use the full headline offer value, not a per-hour figure — “up to $1,225” is 1225 — with the total hours you would spend to reach it.'
      : 'Use the per-hour figure. Converting a headline: “up to $500 a week” ÷ the hours you would need to play it = the hourly claim.';
    $('#sPaid').placeholder = offerwall ? 'e.g. 0' : 'e.g. 12';
        $('#scanModeHint').textContent = offerwall
      ? 'For milestone, offerwall or wager apps: enter the full advertised offer value and the total hours you expect to spend. Count only withdrawable cash, not bonus or wager credits. Tick “No cashout route” if nothing can be withdrawn.'
      : 'For apps that quote an hourly rate. Enter the rate the ad promised per hour, what actually landed in total, and the hours you spent.';
    if (scanned) renderScan();
  }

  function setNoCashout(enabled) {
    $('#sPaid').disabled = enabled;
    $('#sThreshold').disabled = enabled;
    if (enabled) {
      $('#sPaid').value = '0';
      $('#sThreshold').value = '0';
    }
  }

  const PRESETS = {
    offerwall: {
      name: 'High-ad offerwall — sample', mode: 'offerwall', advertised: 1225, paid: 140,
      hours: 40, threshold: 50, history: 'late', adload: 14, wager: true, noCashout: false,
    },
    survey: {
      name: 'Low-payout survey — sample', mode: 'hourly', advertised: 15, paid: 45,
      hours: 10, threshold: 25, history: 'late', adload: 5, wager: false, noCashout: false,
    },
    steady: {
      name: 'Steady payer — sample', mode: 'hourly', advertised: 12, paid: 110,
      hours: 10, threshold: 10, history: 'ontime', adload: 2, wager: false, noCashout: false,
    },
    nocashout: {
      name: 'No-cashout game — sample', mode: 'offerwall', advertised: 500, paid: 0,
      hours: 20, threshold: 0, history: 'never', adload: 8, wager: false, noCashout: true,
    },
  };

  function applyPreset(key) {
    const preset = PRESETS[key];
    if (!preset) return;
    scanned = false;
    setScanMode(preset.mode);
    $('#sName').value = preset.name;
    $('#sAdvertised').value = preset.advertised;
    $('#sPaid').value = preset.paid;
    $('#sHours').value = preset.hours;
    $('#sThreshold').value = preset.threshold;
    $('#sHistory').value = preset.history;
    $('#sAdload').value = preset.adload;
    $('#sAdloadOut').textContent = `${preset.adload} min`;
    $('#sNoCashout').checked = preset.noCashout;
    $('#sWager').checked = preset.wager;
    setNoCashout(preset.noCashout);
    sampleLoaded = true;
    $('#sampleBadge').hidden = false;
    scanned = true;
    renderScan();
  }

  function resetScan({ focus = true } = {}) {
    scanned = false;
    sampleLoaded = false;
    $('#sampleBadge').hidden = true;
    $('#scanForm').reset();
    $('#sNoCashout').checked = false;
    $('#sWager').checked = false;
    setNoCashout(false);
    $('#sAdloadOut').textContent = `${$('#sAdload').value} min`;
    $('#scanBody').hidden = true;
    $('#scanBody').innerHTML = '';
    $('#scanPlaceholder').hidden = false;
    $('#scanStatus').textContent = '';
    $('#scanResult').dataset.state = 'empty';
    delete $('#scanResult').dataset.verdict;
    setScanMode('hourly');
    if (focus) $('#sAdvertised').focus();
  }

  function startSimilarScan(id) {
    const app = APPS.find((item) => item.id === id);
    if (!app) return;
    resetScan({ focus: false });
    $('#sName').value = app.name;
    setScanMode(/offer|game|milestone|freecash|swagbucks/i.test(app.category) ? 'offerwall' : 'hourly');
    $('#scanStatus').textContent = `Scanning ${app.name}: add the advertised figure and what actually landed.`;
    $('#scan').scrollIntoView({ behavior: 'smooth', block: 'start' });
    window.setTimeout(() => $('#sAdvertised').focus({ preventScroll: true }), 350);
  }

  function markEdited() {
    if (!sampleLoaded) return;
    sampleLoaded = false;
    $('#sampleBadge').hidden = true;
  }

  function renderScan() {
    const name = $('#sName').value.trim() || 'This app';
    const advertised = Math.max(0, Number($('#sAdvertised').value) || 0);
    const hours = Math.max(0, Number($('#sHours').value) || 0);
    const adload = Math.max(0, Number($('#sAdload').value) || 0);
    const history = $('#sHistory').value;
    const noCashout = $('#sNoCashout').checked;
    const wager = $('#sWager').checked;
    const paid = noCashout ? 0 : Math.max(0, Number($('#sPaid').value) || 0);
    const threshold = noCashout ? 0 : Math.max(0, Number($('#sThreshold').value) || 0);

    if (!advertised || !hours) {
      $('#scanStatus').textContent = scanMode === 'offerwall'
        ? 'Add the advertised offer total and the total hours you expect, then score it.'
        : 'Add the advertised hourly pay and the hours you spent, then score it.';
      return;
    }
    if (!noCashout && !history) {
      $('#scanStatus').textContent = 'Choose a payout history. That 30% of the score cannot be inferred.';
      return;
    }
    $('#scanStatus').textContent = '';

    const advertisedHourly = scanMode === 'offerwall' ? advertised / hours : advertised;
    const effective = paid / hours;
    const kept = advertisedHourly > 0 ? clamp(effective / advertisedHourly, 0, 1) : 0;
    const weekly = effective * 10;
    const weeks = noCashout ? Infinity : threshold <= 0 ? 0 : (weekly > 0 ? threshold / weekly : Infinity);
    const historyKey = noCashout ? 'never' : history;
    const historyRow = HISTORY[historyKey];

    const rows = [
      {
        label: 'Pay vs promise',
        weight: 40,
        points: Math.round(kept * 40),
        max: 40,
        detail: scanMode === 'offerwall'
          ? `${Math.round(kept * 100)}% of the advertised offer total.`
          : `${Math.round(kept * 100)}% of the advertised hourly rate.`,
      },
      {
        label: 'Payout history',
        weight: 30,
        points: historyRow.points,
        max: 30,
        detail: noCashout ? 'No cashout route: zero points.' : historyRow.label + '.',
      },
      {
        label: 'Cashout threshold',
        weight: 15,
        points: Math.round(weeks === 0 ? 15 : 15 * clamp(1 - (weeks - 1) / 11, 0, 1)),
        max: 15,
        detail: noCashout
          ? 'No cashout route: zero points.'
          : threshold <= 0
            ? 'No threshold entered.'
            : !Number.isFinite(weeks)
              ? 'Unreachable at this rate.'
              : weeks < 1
                ? 'Reachable inside a week.'
                : `About ${Math.round(weeks)} week${Math.round(weeks) === 1 ? '' : 's'} at this pace.`,
      },
      {
        label: 'Ad load',
        weight: 15,
        points: Math.round(15 * clamp(1 - adload / 15, 0, 1)),
        max: 15,
        detail: `${adload} min/hr leaves ${Math.max(0, 60 - adload)} min for the app.`,
      },
    ];

    const total = rows.reduce((sum, row) => sum + row.points, 0);
    const verdict = total >= 75 ? 'verified' : total >= 45 ? 'caution' : 'avoid';
    const lines = {
      verified: 'This one mostly does what it says. Keep your own receipt and re-check if the rate changes.',
      caution: 'It pays something, but not the way the ad promised. Treat every headline number as marketing.',
      avoid: 'The numbers do not support the promise. Do not spend hours chasing a payout you cannot see.',
    };

    const findings = [];
    if (noCashout) findings.push(['bad', 'No cashout route: the advertised total is not cash you can withdraw.']);
    if (!noCashout && history === 'never') findings.push(['bad', 'Nothing has ever been paid out. Everything else in the app is decoration.']);
    if (!noCashout && history === 'stuck') findings.push(['bad', 'A withdrawal that never arrives is a payout failure, not a delay.']);
    if (!noCashout && history === 'late') findings.push(['warn', 'Payouts arrive late or short, so any rate you see is provisional until the money clears.']);
    if (!noCashout && history === 'ontime') findings.push(['good', 'Payouts have arrived on time and in full, which is the thing most apps fail at.']);
    if (wager) findings.push(['warn', 'Wager-dependent offer: count only withdrawable cash, not bonus credits or deposits returned as playable balance.']);

    if (kept < 0.5) {
      findings.push(['bad', `You kept ${Math.round(kept * 100)}% of the advertised ${scanMode === 'offerwall' ? 'offer value' : 'rate'}. The headline is doing the selling, not the app.`]);
    } else if (kept < 0.9) {
      findings.push(['warn', `The real return is ${Math.round(kept * 100)}% of the claim: payable, but overstated.`]);
    } else {
      findings.push(['good', 'The advertised figure roughly holds against what you were paid.']);
    }

    if (!noCashout) {
      if (!Number.isFinite(weeks)) {
        findings.push(['bad', `The ${money(threshold, 0)} cashout is unreachable: with nothing paid out, no number of hours gets you there.`]);
      } else if (weeks > 12) {
        findings.push(['bad', `The ${money(threshold, 0)} cashout is about ${int(Math.round(weeks))} weeks away at this pace.`]);
      } else if (weeks > 1) {
        findings.push(['warn', `Reaching the ${money(threshold, 0)} threshold takes about ${Math.round(weeks)} weeks at this rate.`]);
      } else if (threshold > 0) {
        findings.push(['good', `The ${money(threshold, 0)} threshold is reachable inside a week at this rate.`]);
      }
    }

    if (adload >= 10) {
      findings.push(['bad', `${adload} minutes of ads per hour — the app is paid whether or not you are.`]);
    } else if (adload >= 5) {
      findings.push(['warn', `${adload} minutes of ads per hour eats into every hour you log.`]);
    } else {
      findings.push(['good', 'Ad load is low, so the app is not obviously farming your attention.']);
    }

    const thresholdLabel = noCashout
      ? 'No cashout'
      : threshold <= 0
        ? 'None'
        : !Number.isFinite(weeks)
          ? 'Never'
          : weeks < 1 ? '<1 wk' : `${Math.round(weeks)} wk`;
    const adCost = paid > 0 ? `${int(Math.round((adload * hours) / paid))} min` : '—';

    $('#scanPlaceholder').hidden = true;
    $('#scanBody').hidden = false;
    $('#scanResult').dataset.state = 'scored';
    $('#scanResult').dataset.verdict = verdict;
    $('#scanBody').innerHTML = `
      <div class="sv-top">
        <div>
          <span class="sv-label">${sampleLoaded ? 'Preset result' : 'Scan result'} · ${scanMode === 'offerwall' ? 'milestone / offerwall' : 'hourly / session'}</span>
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
            <div class="brow-top"><span>${row.label} <small class="brow-weight">${row.weight}% weight</small></span><b>${row.points}<small>/${row.max}</small></b></div>
            <div class="bar" aria-hidden="true"><i style="width:${(row.points / row.max) * 100}%"></i></div>
            <p class="brow-note">${esc(row.detail)}</p>
          </div>
        `).join('')}
      </div>

      <dl class="scan-facts">
        <div><dt>Input mode</dt><dd>${scanMode === 'offerwall' ? 'Milestone / offerwall' : 'Hourly / session'}</dd></div>
        <div><dt>Effective hourly</dt><dd>${money(effective)}</dd></div>
        <div><dt>Promise kept</dt><dd>${Math.round(kept * 100)}%</dd></div>
        <div><dt>Threshold</dt><dd>${thresholdLabel}</dd></div>
        <div><dt>Ads per $1 earned</dt><dd>${adCost}</dd></div>
        ${scanMode === 'offerwall' ? `<div><dt>Advertised total</dt><dd>${money(advertised)}</dd></div>` : ''}
      </dl>

      <ul class="findings">
        ${findings.slice(0, 5).map(([tone, text]) => `<li class="f-${tone}">${esc(text)}</li>`).join('')}
      </ul>

      <div class="scan-foot">
        <span>${sampleLoaded ? 'Preset values — not a published dossier' : 'Scored from your inputs · not a published dossier'}</span>
        <button class="link-btn" type="button" id="scanClear">Clear</button>
      </div>
    `;
  }

  /* ---------------- wiring ---------------- */

  renderStats();
  renderGrid();
  renderReports();
  setScanMode('hourly');

  $('#grid').addEventListener('click', (event) => {
    const reportButton = event.target.closest('[data-report-card]');
    if (reportButton) {
      startReport(reportButton.dataset.reportCard);
      return;
    }
    const scanButton = event.target.closest('[data-scan-card]');
    if (scanButton) {
      startSimilarScan(scanButton.dataset.scanCard);
      return;
    }
    const card = event.target.closest('.card-main');
    if (card) openDossier(card.dataset.id);
  });

  $('#search').addEventListener('input', (event) => {
    state.query = event.target.value;
    renderGrid();
  });

  $('#sort').addEventListener('change', (event) => {
    state.sort = event.target.value;
    renderGrid();
  });

  $('#clearFilters').addEventListener('click', () => {
    state.query = '';
    state.verdict = 'all';
    state.sort = 'trust-asc';
    $('#search').value = '';
    $('#sort').value = 'trust-asc';
    document.querySelectorAll('.chip').forEach((chip) => {
      const active = chip.dataset.verdict === 'all';
      chip.classList.toggle('is-active', active);
      chip.setAttribute('aria-pressed', String(active));
    });
    renderGrid();
    $('#search').focus();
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

    const scanButton = event.target.closest('[data-scan-id]');
    if (scanButton) {
      closeDossier();
      startSimilarScan(scanButton.dataset.scanId);
      return;
    }

    const reportButton = event.target.closest('[data-report]');
    if (reportButton) {
      closeDossier();
      startReport(reportButton.dataset.report);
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

  document.querySelectorAll('[data-scan-mode]').forEach((button) => {
    button.addEventListener('click', () => {
      markEdited();
      setScanMode(button.dataset.scanMode);
    });
  });

  document.querySelectorAll('[data-preset]').forEach((button) => {
    button.addEventListener('click', () => applyPreset(button.dataset.preset));
  });

  $('#scanForm').addEventListener('submit', (event) => {
    event.preventDefault();
    scanned = true;
    renderScan();
  });

  ['#sName', '#sAdvertised', '#sPaid', '#sHours', '#sThreshold', '#sHistory'].forEach((sel) => {
    const field = $(sel);
    ['input', 'change'].forEach((eventName) => {
      field.addEventListener(eventName, () => {
        markEdited();
        if (scanned) renderScan();
      });
    });
  });

  $('#sAdload').addEventListener('input', (event) => {
    markEdited();
    $('#sAdloadOut').textContent = `${event.target.value} min`;
    if (scanned) renderScan();
  });

  $('#sNoCashout').addEventListener('change', (event) => {
    markEdited();
    setNoCashout(event.target.checked);
    if (scanned) renderScan();
  });

  $('#sWager').addEventListener('change', () => {
    markEdited();
    if (scanned) renderScan();
  });

  $('#scanResult').addEventListener('click', (event) => {
    if (event.target.id !== 'scanClear') return;
    resetScan();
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

    const report = {
      app: appName,
      promised: numberOrNull($('#rPromised')),
      received: numberOrNull($('#rReceived')),
      note: $('#rNote').value.trim(),
      dateLabel: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
    };

    const wasEditing = Boolean(editingId);
    if (editingId) {
      reports = reports.map((item) => item.id === editingId ? { ...item, ...report } : item);
    } else {
      reports.unshift({ id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, ...report });
    }

    saveReports();
    renderReports();
    resetReportForm();

    const status = $('#formStatus');
    status.textContent = wasEditing ? 'Updated. It is still saved on this device only.' : 'Logged. It is saved on this device only.';
    window.setTimeout(() => { if (status.textContent) status.textContent = ''; }, 4000);
  });

  $('#reportList').addEventListener('click', (event) => {
    const dossier = event.target.closest('[data-dossier]');
    if (dossier) {
      openDossier(dossier.dataset.dossier);
      return;
    }
    const remove = event.target.closest('[data-remove]');
    const edit = event.target.closest('[data-edit]');
    if (edit) {
      startEditReport(edit.dataset.edit);
      return;
    }
    if (!remove) return;
    reports = reports.filter((report) => report.id !== remove.dataset.remove);
    if (editingId === remove.dataset.remove) resetReportForm();
    saveReports();
    renderReports();
  });

  $('#cancelEdit').addEventListener('click', () => {
    resetReportForm();
    $('#formStatus').textContent = '';
  });

  function logDraft() {
    const lines = [];
    let size = 0;

    for (const [index, report] of reports.entries()) {
      const bits = [
        `${report.app} - promised ${report.promised === null ? 'not stated' : money(report.promised)}`,
        `received ${report.received === null ? 'not stated' : money(report.received)}`,
      ];
      if (report.note) bits.push(`note: ${String(report.note).replace(/\s+/g, ' ').slice(0, 80)}`);
      if (report.dateLabel) bits.push(`logged ${report.dateLabel}`);

      const line = bits.join(', ');
      if (size + line.length > 700) {
        lines.push(`...and ${reports.length - index} more (the CSV export has the full log).`);
        break;
      }
      lines.push(line);
      size += line.length + 1;
    }

    return {
      subject: `Payout log - ${reports.length} report${reports.length === 1 ? '' : 's'}`,
      body: `Payout log from Scam Pro-Tectors\n\n${lines.join('\n')}\n\nSent from the local log in my browser.`,
    };
  }

  function flashMailStatus(message, ms = 9000) {
    const status = $('#emailStatus');
    if (!status) return;
    status.textContent = message;
    window.setTimeout(() => { if (status.textContent === message) status.textContent = ''; }, ms);
  }

  function emailReports() {
    if (!reports.length) return;
    openMail(logDraft());
    flashMailStatus(`Draft opened in your mail app, addressed to ${SUPPORT_ADDRESS}. If it opens empty, use Copy log instead.`);
  }

  async function copyLog() {
    if (!reports.length) return;
    const { subject, body } = logDraft();
    const text = `To: ${SUPPORT_ADDRESS}\nSubject: ${asciiText(subject)}\n\n${asciiText(body)}`;

    let copied = false;
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
        copied = true;
      }
    } catch (error) {
      copied = false;
    }

    if (!copied) {
      // Plain-http pages and older browsers have no async clipboard, so fall back
      // to selecting a hidden field.
      const field = document.createElement('textarea');
      field.value = text;
      field.setAttribute('readonly', '');
      field.style.cssText = 'position:fixed;top:-1000px;left:-1000px;opacity:0';
      document.body.append(field);
      field.select();
      try { copied = document.execCommand('copy'); } catch (error) { copied = false; }
      field.remove();
    }

    flashMailStatus(copied
      ? `Copied ${reports.length} ${reports.length === 1 ? 'entry' : 'entries'} with the address and subject - paste it into an email to ${SUPPORT_ADDRESS}.`
      : `Copying was blocked by the browser. Use Export CSV and email it to ${SUPPORT_ADDRESS}.`);
  }

  $('#emailReports').addEventListener('click', emailReports);
  const copyButton = $('#copyLog');
  if (copyButton) copyButton.addEventListener('click', copyLog);
  $('#exportJson').addEventListener('click', () => exportReports('json'));
  $('#exportCsv').addEventListener('click', () => exportReports('csv'));

  $('#clearReports').addEventListener('click', () => {
    if (!reports.length) return;
    if (!window.confirm(`Delete all ${reports.length} saved payout ${reports.length === 1 ? 'entry' : 'entries'}? This cannot be undone.`)) return;
    reports = [];
    saveReports();
    resetReportForm();
    renderReports();
    const status = $('#formStatus');
    status.textContent = 'All local payout entries cleared.';
    window.setTimeout(() => { if (status.textContent) status.textContent = ''; }, 4000);
  });
})();
