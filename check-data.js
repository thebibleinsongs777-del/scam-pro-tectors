#!/usr/bin/env node
/* Scam Pro-tectors — pre-publish data integrity check.
   Read-only. Loads data.js + data-extra.js into a sandbox, verifies every
   dossier field the page renders without a fallback, then verifies the counts
   written into index.html and sitemap.xml against the data.

   Usage:  node check-data.js
   Exit:   0 = clean, 1 = at least one error. Warnings never fail the build. */
'use strict';

const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = __dirname;
const errors = [];
const warnings = [];
const notes = [];
let ratingIds = [];

const fail = (message) => errors.push(message);
const warn = (message) => warnings.push(message);
const note = (message) => notes.push(message);
const read = (file) => fs.readFileSync(path.join(ROOT, file), 'utf8');
const list = (items) => (items.length > 6 ? `${items.slice(0, 6).join(', ')} +${items.length - 6} more` : items.join(', '));

const VERDICTS = ['verified', 'caution', 'avoid'];
const SEVERITIES = ['high', 'med', 'low'];
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const ID_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const DATE_RE = /^([A-Z][a-z]{2}) (\d{1,2}), (\d{4})$/;

/* Printed by the card/drawer with no fallback, so they must be real strings. */
const REQUIRED_TEXT = [
  'id', 'name', 'category', 'promise', 'promiseLabel', 'payoutLabel',
  'platform', 'platformShort', 'callout', 'payoutNote', 'spend',
  'reachLabel', 'reportsLabel', 'checked', 'advice',
];

const isText = (value) => typeof value === 'string' && value.trim().length > 0;
const isNumber = (value) => typeof value === 'number' && Number.isFinite(value);

function checkDate(value) {
  const match = DATE_RE.exec(value || '');
  if (!match) return null;
  const month = MONTHS.indexOf(match[1]);
  if (month < 0) return null;
  const day = Number(match[2]);
  const year = Number(match[3]);
  const date = new Date(Date.UTC(year, month, day));
  if (date.getUTCFullYear() !== year || date.getUTCMonth() !== month || date.getUTCDate() !== day) return null;
  return date.toISOString().slice(0, 10);
}

/* ---- structured ratings ---- */

const RATING_SOURCES = ['appStore', 'googlePlay', 'trustpilot', 'editorial'];
const RATING_STATUS = { appStore: ['none'], googlePlay: ['none'], trustpilot: ['scored', 'suspended', 'none'] };
const EDITORIAL_SCORE_RE = /^\d+(?:\.\d)?\/(?:5|10|100)$/;

function checkRatingDate(value, at, where) {
  const text = String(value || '');
  const monthOnly = /^([A-Z][a-z]{2}) (\d{4})$/.exec(text);
  if (monthOnly) {
    if (MONTHS.indexOf(monthOnly[1]) < 0) fail(`${at}: ratings.${where}.checked "${text}" has no real month`);
    return;
  }
  if (!checkDate(text)) fail(`${at}: ratings.${where}.checked "${text}" is not "Mon YYYY" or a real "Mon D, YYYY" date`);
}

function checkRatingBlock(block, at, where) {
  if (!block || typeof block !== 'object') return fail(`${at}: ratings.${where} is not an object`);
  if (block.status !== undefined) {
    const allowed = RATING_STATUS[where];
    if (!allowed || allowed.indexOf(block.status) < 0) {
      fail(`${at}: ratings.${where}.status "${block.status}" is not one of ${(allowed || []).join('/')}`);
    }
    if (block.status !== 'scored') {
      if (!isText(block.note)) fail(`${at}: ratings.${where}.status "${block.status}" needs a note saying what the source shows`);
      if (block.score !== undefined) fail(`${at}: ratings.${where} has a status and a score; use one or the other`);
      if (block.checked !== undefined) checkRatingDate(block.checked, at, where);
      return;
    }
  }
  if (!isNumber(block.score) || block.score <= 0 || block.score > 5) {
    fail(`${at}: ratings.${where}.score ${JSON.stringify(block.score)} is not a number above 0 and up to 5`);
  }
  if (block.count !== undefined && !isText(block.count)) {
    fail(`${at}: ratings.${where}.count must be text such as "about 182K ratings", or left out`);
  }
  if (!isText(block.checked)) fail(`${at}: ratings.${where} has a score but no checked date`);
  else checkRatingDate(block.checked, at, where);
}

function checkRatings(app, at) {
  const ratings = app.ratings;
  if (ratings === undefined) return fail(`${at}: no ratings block — every dossier must carry real figures, or be removed from the catalogue`);
  if (!ratings || typeof ratings !== 'object') return fail(`${at}: ratings must be an object`);

  const keys = Object.keys(ratings);
  if (!keys.length) return fail(`${at}: ratings is empty`);
  for (const key of keys) {
    if (RATING_SOURCES.indexOf(key) < 0) fail(`${at}: ratings.${key} is not one of ${RATING_SOURCES.join('/')}`);
  }

  for (const key of ['appStore', 'googlePlay', 'trustpilot']) {
    if (ratings[key]) checkRatingBlock(ratings[key], at, key);
  }

  if (ratings.editorial !== undefined) {
    const list = ratings.editorial;
    if (!Array.isArray(list) || list.length < 2) {
      fail(`${at}: ratings.editorial must list at least 2 reviewer scores, or be left out`);
    } else {
      list.forEach((item, index) => {
        if (!isText(item && item.label)) fail(`${at}: ratings.editorial ${index + 1} has no reviewer label`);
        if (!isText(item && item.score) || !EDITORIAL_SCORE_RE.test(item.score)) {
          fail(`${at}: ratings.editorial ${index + 1} score "${item && item.score}" is not a published "4.3/5", "8.3/10" or "91/100" figure`);
        }
      });
    }
  }

  const usable = ['appStore', 'googlePlay', 'trustpilot'].some((key) => ratings[key])
    || Boolean(ratings.editorial && ratings.editorial.length);
  if (!usable) fail(`${at}: ratings has no usable block`);
}

function loadApps() {
  const sandbox = { window: {} };
  for (const file of ['data.js', 'data-extra.js', 'data-ratings.js']) {
    try {
      vm.runInNewContext(read(file), sandbox, { filename: file, timeout: 5000 });
    } catch (error) {
      fail(`${file} did not load: ${error.message}`);
      return null;
    }
  }
  if (!Array.isArray(sandbox.window.SPT_APPS) || !sandbox.window.SPT_APPS.length) {
    fail('data.js + data-extra.js produced no non-empty window.SPT_APPS array');
    return null;
  }
  ratingIds = Array.isArray(sandbox.window.SPT_RATINGS_IDS) ? sandbox.window.SPT_RATINGS_IDS : [];
  return sandbox.window.SPT_APPS;
}

function checkDossier(app, seenIds) {
  if (!app || typeof app !== 'object') return fail('an entry in SPT_APPS is not an object');
  const at = isText(app.id) ? app.id : '(entry with no id)';

  if (!isText(app.id)) fail(`${at}: id is missing`);
  else if (!ID_RE.test(app.id)) fail(`${at}: id is not lowercase kebab-case`);
  else if (seenIds.has(app.id)) fail(`${at}: duplicate id`);
  else seenIds.add(app.id);

  for (const field of REQUIRED_TEXT) {
    if (!isText(app[field])) fail(`${at}: ${field} is missing or empty (rendered without a fallback)`);
  }

  if (!VERDICTS.includes(app.verdict)) fail(`${at}: verdict "${app.verdict}" is not one of ${VERDICTS.join('/')}`);
  if (typeof app.real !== 'boolean') fail(`${at}: real must be true or false`);
  if (app.fake !== undefined && typeof app.fake !== 'boolean') fail(`${at}: fake must be true or false when present`);
  if (app.fake && app.real) fail(`${at}: marked both fake and real`);
  if (app.fake && app.verdict !== 'avoid') warn(`${at}: fake listing is filed under "${app.verdict}", not avoid`);
  if (!app.fake && app.real !== true) note(`${at}: not real and not fake, so the page labels it "sample"`);

  if (!Number.isInteger(app.score) || app.score < 0 || app.score > 100) {
    fail(`${at}: score ${JSON.stringify(app.score)} is not an integer from 0 to 100`);
  }
  if (!isNumber(app.reports) || app.reports < 0) fail(`${at}: reports must be a number >= 0`);
  if (!isNumber(app.effectiveHourly) || app.effectiveHourly < 0) {
    fail(`${at}: effectiveHourly must be a number >= 0 (the card and the dossier do arithmetic on it)`);
  }

  /* The card and dossier fall back to labels, so a missing number is allowed
     only when its label is there to render instead. */
  if (app.promisedWeekly === null || app.promisedWeekly === undefined) {
    if (!isText(app.promiseLabel)) fail(`${at}: promisedWeekly is missing and promiseLabel is empty, so the card would print $0`);
  } else if (!isNumber(app.promisedWeekly) || app.promisedWeekly < 0) {
    fail(`${at}: promisedWeekly ${JSON.stringify(app.promisedWeekly)} is not a number >= 0`);
  }

  if (app.threshold !== null && app.threshold !== undefined) {
    if (typeof app.threshold !== 'string' || !app.threshold.trim()) {
      fail(`${at}: threshold is ${JSON.stringify(app.threshold)}; it must be a string or null (null renders as "Not published")`);
    }
  }

  if (app.adLoad === null || app.adLoad === undefined) {
    if (!isText(app.adLoadLabel)) fail(`${at}: adLoad is missing and adLoadLabel is empty, so the card would print "null min ads/hr"`);
  } else if (!isNumber(app.adLoad) || app.adLoad < 0 || app.adLoad > 20) {
    fail(`${at}: adLoad ${JSON.stringify(app.adLoad)} is not a number from 0 to 20`);
  }

  const isoChecked = checkDate(app.checked);
  if (!isoChecked) fail(`${at}: checked "${app.checked}" is not a real "Mon D, YYYY" date`);

  if (!Array.isArray(app.flags) || !app.flags.length) fail(`${at}: flags is empty`);
  else app.flags.forEach((flag, index) => {
    if (!SEVERITIES.includes(flag && flag.severity)) fail(`${at}: flag ${index + 1} severity "${flag && flag.severity}" is not high/med/low`);
    if (!isText(flag && flag.title)) fail(`${at}: flag ${index + 1} has no title`);
    if (!isText(flag && flag.detail)) fail(`${at}: flag ${index + 1} has no detail`);
  });

  if (!Array.isArray(app.evidence) || !app.evidence.length) fail(`${at}: evidence is empty`);
  else app.evidence.forEach((item, index) => {
    if (!isText(item && item.source)) fail(`${at}: evidence ${index + 1} has no source`);
    if (!isText(item && item.date)) fail(`${at}: evidence ${index + 1} has no date`);
    if (!isText(item && (item.summary ? item.text : item.quote))) {
      fail(`${at}: evidence ${index + 1} has no ${item && item.summary ? 'text' : 'quote'}`);
    }
  });

  if (!Array.isArray(app.sources) || !app.sources.length) fail(`${at}: sources is empty (the footer promises linked sources)`);
  else {
    const urls = [];
    app.sources.forEach((source, index) => {
      if (!isText(source && source.label)) fail(`${at}: source ${index + 1} has no label`);
      if (!isText(source && source.url) || !/^https:\/\//.test(source.url)) {
        fail(`${at}: source ${index + 1} url is not an absolute https link`);
      } else urls.push(source.url);
    });
    const duplicates = urls.filter((url, index) => urls.indexOf(url) !== index);
    if (duplicates.length) fail(`${at}: duplicate source url(s) ${list([...new Set(duplicates)])}`);
  }

  checkRatings(app, at);

  return isoChecked;
}

function extract(html, pattern, label) {
  const match = pattern.exec(html);
  if (!match) {
    fail(`index.html: could not find ${label}`);
    return null;
  }
  return match;
}

function checkMarkup(apps, checkedDates) {
  const html = read('index.html');
  const total = apps.length;
  const displayVerdict = (app) => (app.fake ? 'fake' : app.real ? app.verdict : 'sample');
  const computed = { all: total, verified: 0, caution: 0, avoid: 0, fake: 0, sample: 0 };
  apps.forEach((app) => { computed[displayVerdict(app)] += 1; });

  const countMatch = extract(html, /<span id="dossierCount">(\d+)<\/span>/, 'the dossier count in the hero');
  if (countMatch && Number(countMatch[1]) !== total) {
    fail(`index.html: hero says ${countMatch[1]} dossiers, data has ${total}`);
  }

  const licenceMatch = extract(html, /All <b>(\d+) dossiers<\/b>/, 'the "All N dossiers" licensing line');
  if (licenceMatch && Number(licenceMatch[1]) !== total) {
    fail(`index.html: licensing says "All ${licenceMatch[1]} dossiers", data has ${total}`);
  }

  const footerMatch = extract(html, /All (\d+) dossiers in this build/, 'the footer disclaimer count');
  if (footerMatch && Number(footerMatch[1]) !== total) {
    fail(`index.html: footer says "All ${footerMatch[1]} dossiers", data has ${total}`);
  }

  /* Dossiers are dated when checked, so one added on a later day is newer
     than the rest. The page and the sitemap show the newest check date;
     older dates are listed as a note, not an error. */
  const sortedDates = [...checkedDates].sort();
  if (!sortedDates.length) fail('no dossier has a valid checked date');
  else if (sortedDates.length > 1) {
    note(`dossiers carry ${sortedDates.length} check dates (${list(sortedDates)}); the page and sitemap use the newest`);
  }
  const singleDate = sortedDates.length ? sortedDates[sortedDates.length - 1] : null;

  const eyebrowMatch = extract(html, /· updated ([A-Z][a-z]{2} \d{1,2}, \d{4})/, 'the hero "updated" date');
  if (eyebrowMatch && singleDate && checkDate(eyebrowMatch[1]) !== singleDate) {
    fail(`index.html: hero says updated ${eyebrowMatch[1]}, dossiers are checked ${singleDate}`);
  }
  const footerDateMatch = extract(html, /Last updated ([A-Z][a-z]{2} \d{1,2}, \d{4})/, 'the footer "Last updated" date');
  if (footerDateMatch && singleDate && checkDate(footerDateMatch[1]) !== singleDate) {
    fail(`index.html: footer says last updated ${footerDateMatch[1]}, dossiers are checked ${singleDate}`);
  }

  const fallback = {};
  const chipRe = /data-verdict="(all|fake|avoid|caution|verified)"[^>]*>[\s\S]*?<span class="chip-count">(\d+)<\/span>/g;
  let chip;
  while ((chip = chipRe.exec(html))) fallback[chip[1]] = Number(chip[2]);
  for (const verdict of Object.keys(fallback)) {
    if (fallback[verdict] !== computed[verdict]) {
      warn(`index.html: the static fallback count on the ${verdict} chip is ${fallback[verdict]}, data has ${computed[verdict]} (app.js overwrites it, so only a no-JS or crawler view shows the wrong number)`);
    }
  }

  const canonicalMatch = extract(html, /<link rel="canonical" href="([^"]+)"/, 'the canonical link');
  const ogUrlMatch = extract(html, /<meta property="og:url" content="([^"]+)"/, 'the og:url meta tag');
  if (canonicalMatch && !/^https:\/\//.test(canonicalMatch[1])) fail(`index.html: canonical is not an absolute https link`);
  if (canonicalMatch && ogUrlMatch && canonicalMatch[1] !== ogUrlMatch[1]) {
    fail(`index.html: og:url ${ogUrlMatch[1]} and canonical ${canonicalMatch[1]} differ`);
  }
  if (canonicalMatch && /-preview\.freebuff\.site/.test(canonicalMatch[1])) {
    warn(`index.html: canonical still points at the preview host (${canonicalMatch[1]}); publishing production without the subdomain rename advertises the wrong URL`);
  }

  checkSitemap(canonicalMatch ? canonicalMatch[1] : null, singleDate);

  return { total, computed, singleDate };
}

function checkSitemap(canonicalUrl, singleDate) {
  const xml = read('sitemap.xml');
  const locations = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]);
  const lastmod = [...xml.matchAll(/<lastmod>([^<]+)<\/lastmod>/g)].map((match) => match[1]);

  if (locations.length !== 1) fail(`sitemap.xml lists ${locations.length} urls; the site is a single page`);
  const [loc] = locations;
  if (loc && !/^https:\/\/[^\s]+$/.test(loc)) fail(`sitemap.xml: <loc> ${loc || '(missing)'} is not an absolute https url`);
  if (loc && canonicalUrl && loc !== canonicalUrl) fail(`sitemap.xml: <loc> ${loc} does not match canonical ${canonicalUrl}`);
  if (!lastmod.length) fail('sitemap.xml: no <lastmod>');
  else {
    for (const value of lastmod) {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(value) || Number.isNaN(Date.parse(value))) {
        fail(`sitemap.xml: lastmod "${value}" is not a YYYY-MM-DD date`);
      } else if (singleDate && value !== singleDate) {
        fail(`sitemap.xml: lastmod ${value} does not match the checked date ${singleDate}`);
      }
    }
  }
}

function report({ total, computed, singleDate } = {}) {
  if (!total) return;

  const byVerdict = VERDICTS.map((verdict) => {
    const scores = apps.filter((app) => app.verdict === verdict && app.real && !app.fake).map((app) => app.score).sort((a, b) => a - b);
    return scores.length ? `${verdict} ${scores[0]}–${scores[scores.length - 1]}` : `${verdict} —`;
  });
  note(`score span: ${byVerdict.join(' · ')}`);

  const shared = {};
  apps.forEach((app) => (app.sources || []).forEach((source) => {
    const key = source && source.url;
    if (key) shared[key] = (shared[key] || new Set()).add(app.id);
  }));
  const reused = Object.entries(shared).filter(([, ids]) => ids.size > 1).length;
  if (reused) note(`${reused} source url(s) are cited by more than one dossier (allowed — shared evidence)`);
  const rated = apps.filter((app) => app.ratings).length;
  if (rated) note(`ratings: ${rated} dossier(s) carry store or review-site figures`);
  note(`flags: ${apps.reduce((sum, app) => sum + (app.flags || []).length, 0)} · evidence: ${apps.reduce((sum, app) => sum + (app.evidence || []).length, 0)} · sources: ${apps.reduce((sum, app) => sum + (app.sources || []).length, 0)}`);
}

const apps = loadApps();
let summary = null;

if (apps) {
  const seenIds = new Set();
  const dates = new Set();
  apps.forEach((app) => {
    const isoDate = checkDossier(app, seenIds);
    if (isoDate) dates.add(isoDate);
  });
  for (const id of ratingIds) {
    if (!seenIds.has(id)) fail(`data-ratings.js: "${id}" is not a dossier id (a typo, or the dossier was renamed)`);
  }
  summary = checkMarkup(apps, dates);
  report(summary);
}

console.log('Scam Pro-tectors — data check');
console.log('===============================');
if (summary) {
  const { total, computed, singleDate } = summary;
  const verdicts = VERDICTS.map((verdict) => `${computed[verdict]} ${verdict}`).join(' · ');
  console.log(`Dossiers   ${total}  (${verdicts}${computed.fake ? ` · ${computed.fake} fake` : ''})`);
  console.log(`Checked    ${singleDate || 'no single date'}`);
  console.log(`Page+map   1 url · counts cross-checked`);
}
console.log('');

if (errors.length) {
  console.log(`ERROR  ${errors.length}`);
  errors.forEach((message) => console.log(`  ✗ ${message}`));
  console.log('');
}
if (warnings.length) {
  console.log(`WARN   ${warnings.length}`);
  warnings.forEach((message) => console.log(`  ! ${message}`));
  console.log('');
}
if (notes.length) {
  console.log(`NOTE   ${notes.length}`);
  notes.forEach((message) => console.log(`  · ${message}`));
  console.log('');
}
if (!errors.length && !warnings.length) console.log('Clean: data, page counts and sitemap agree.');
else if (!errors.length) console.log('No errors; warnings only.');
else console.log('Not publishable: fix the errors above (this check changes nothing).');

process.exit(errors.length ? 1 : 0);
