/* Scam Pro-Tectors — structured ratings for the dossiers.

   Only figures a cited source states are recorded here: the App Store score
   and rating count, the Google Play score, the Trustpilot status with the
   date it was checked, and the editorial scores a reviewer published.

   Every dossier in the catalogue must have an entry here: the pre-publish
   check fails a dossier without one, because the site only publishes a
   dossier that carries real figures. Scores are the store figure out of 5.
   trustpilot.status is 'scored' (with a score), 'suspended' (Trustpilot
   shows no score, see the note) or 'none' (no page). A store block with
   status 'none' means the app is not on that store.

   The checked date is either "Mon YYYY" (a source checked that month) or
   "Mon D, YYYY" (checked that day). The editorial list keeps each score
   exactly as published, scales included — they are not normalised. */

(() => {
  'use strict';

  const RATINGS = {
    freecash: {
      appStore: { score: 4.7, count: 'about 182K ratings', checked: 'Dec 2026' },
      googlePlay: { score: 4.2, count: 'about 617K reviews', note: '10M+ downloads', checked: 'Dec 2026' },
    },
    pocket7games: {
      appStore: { score: 4.5, count: 'about 103K ratings', checked: 'Dec 2026' },
      trustpilot: { status: 'scored', score: 1.9, count: '79 reviews', checked: 'Dec 2026' },
    },
    swagbucks: {
      trustpilot: { status: 'scored', score: 4.0, count: '43,314 reviews', checked: 'Sep 2026' },
    },
    prizerebel: {
      trustpilot: { status: 'scored', score: 3.5, count: '789 reviews', checked: 'Nov 2026' },
    },
    mistplay: {
      googlePlay: { score: 4.4, count: 'about a million ratings', checked: 'Nov 2026' },
      trustpilot: { status: 'scored', score: 4.1, checked: 'Nov 2026', note: 'review count not published' },
    },
    beastgameschallenge: {
      googlePlay: { score: 3.1, count: '48 reviews', checked: 'Dec 2026' },
    },
    'lonestar-casino': {
      appStore: { score: 4.3, count: 'about 1.4K ratings', checked: 'Dec 2, 2026' },
      googlePlay: { status: 'none', note: 'no official Android app; Android players use the mobile site' },
      trustpilot: {
        status: 'suspended',
        checked: 'Oct 21, 2026',
        note: 'guidelines breach: Trustpilot removed fake reviews and shows no TrustScore',
      },
      editorial: [
        { label: 'TrueSweeps', score: '4.0/10' },
        { label: 'Lineups', score: '4.3/5' },
        { label: 'SlotsFan', score: '4.4/5' },
        { label: 'Covers', score: '4.8/5' },
        { label: 'SweepCasinos', score: '8.3/10' },
        { label: 'SweepsKings', score: '85/100' },
        { label: 'RG.org', score: '91/100' },
      ],
    },
  };

  // Listed for the pre-publish check, so a renamed dossier cannot leave an
  // orphaned ratings block behind.
  window.SPT_RATINGS_IDS = Object.keys(RATINGS);

  (window.SPT_APPS || []).forEach((app) => {
    if (RATINGS[app.id]) app.ratings = RATINGS[app.id];
  });
})();
