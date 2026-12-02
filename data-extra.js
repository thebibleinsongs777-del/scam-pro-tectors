/* Scam Pro-Tectors — second catalogue.
   These are real services. Spend is "Not published" wherever no source gives
   a figure; no payout is invented for offers whose live card is not public. */

(() => {
  'use strict';

  const S = {
    fcGames: { label: 'Freecash — game offers', url: 'https://freecash.com/academy/en/discover/service/make-money-playing-games' },
    fcSupport: { label: 'Freecash — resolving uncredited offers', url: 'https://freecash.com/academy/en/support/offer/tracking/resolving-uncredited-offers' },
    fcCall: { label: 'Freecash — Call of Dragons', url: 'https://freecash.com/academy/en/discover/games/call-of-dragons' },
    fcPuzzles: { label: 'Freecash — Puzzles & Chaos', url: 'https://freecash.com/academy/en/discover/games/puzzles-chaos' },
    budget: { label: 'The Budget Diet — best Freecash games', url: 'https://www.thebudgetdiet.com/best-freecash-games' },
    eneba: { label: 'Eneba — best Swagbucks games 2026', url: 'https://www.eneba.com/hub/play-to-earn/best-swagbucks-games/' },
    daily: { label: 'DailyGames — Freecash review 2026', url: 'https://dailygames.cc/blog/freecash-review-2026-how-much-can-you-earn' },
    earnlabMerge: { label: 'EarnLab — Merge Dragons guide', url: 'https://earnlab.com/guides/merge-dragons' },
    scrimpr: { label: 'Scrimpr — Merge Dragons guide', url: 'https://scrimpr.co.uk/earn-money-online/swagbucks-merge-dragons-guide' },
    swagbucks: { label: 'Swagbucks — official site', url: 'https://www.swagbucks.com/' },

    techradar: { label: 'TechRadar — best survey apps 2026', url: 'https://www.techradar.com/pro/software-services/i-tested-the-7-best-survey-and-poll-apps-to-earn-money-in-2026' },
    finderSurveys: { label: 'Finder — how to earn money through surveys', url: 'https://www.finder.com/make-money-online/how-to-earn-money-surveys' },
    fcSurveys: { label: 'Freecash Academy — best paid survey sites 2026', url: 'https://freecash.com/academy/en/surveys/best-online-paid-survey-sites' },
    usercrowd: { label: 'UserCrowd — paid user testing sites compared', url: 'https://www.usercrowd.com/blog/best-paid-user-testing-sites-2026' },
    finderProlific: { label: 'Finder — sites like Prolific 2026', url: 'https://www.finder.com/make-money-online/sites-like-prolific' },
    surveydonut: { label: 'Survey Donut — task sites that pay daily', url: 'https://surveydonut.com/simple-online-tasks-that-pay-daily/' },
    sideincome: { label: 'SideIncomeFinder — survey sites ranked by hourly pay', url: 'https://sideincomefinder.com/blog/best-survey-sites-ranked' },
    rapid: { label: 'RapidWorkers — micro job sites 2026', url: 'https://www.rapidworkers.io/post/best-micro-job-sites-in-2026-which-ones-actually-pay/' },
    microtaches: { label: 'Microtaches — microtask payouts compared', url: 'https://microtaches.com/en/blog/microtask-platforms-compared' },
    earnlabMicro: { label: 'EarnLab — best microtask sites 2026', url: 'https://earnlab.com/blog/best-microtask-sites-2026' },
    efg: { label: 'European Funding Guide — game apps that pay in the UK', url: 'https://www.european-funding-guide.eu/uk/game-apps-that-pay-real-money-uk' },

    finderReceipts: { label: 'Finder — best receipt and cashback apps 2026', url: 'https://www.finder.com/make-money-online/best-receipt-scanning-cashback-apps' },
    wealthypot: { label: 'WealthyPot — cashback apps compared 2026', url: 'https://wealthypot.com/cashback-apps' },
    lji: { label: 'LJI — best cash back apps 2026', url: 'https://lji.io/guides/best-cash-back-apps' },
    finderFetch: { label: 'Finder — apps like Fetch 2026', url: 'https://www.finder.com/make-money-online/apps-like-fetch' },
    shopkick: { label: 'Shopkick — official site', url: 'https://www.shopkick.com/' },
    mypoints: { label: 'MyPoints — official site', url: 'https://www.mypoints.com/' },

    heycash: { label: 'HeyCash — official site', url: 'https://heycash.com/' },
    kashkick: { label: 'KashKick — official site', url: 'https://www.kashkick.com/' },
        topsurveys: { label: 'TopSurveys — official site', url: 'https://www.topsurveys.app/' },
    appstation: { label: 'AppStation — official site', url: 'https://appstation.online/' },
    appstationPlay: { label: 'Google Play — AppStation', url: 'https://play.google.com/store/apps/details?id=online.appstation.app' },
    coinoutHelp: { label: 'CoinOut Help — how soon can I redeem my first reward', url: 'https://support.coinout.com/hc/en-us/articles/38086418738971-How-soon-can-I-redeem-my-first-reward' },
    coinoutLevels: { label: 'CoinOut Help — rewards by level', url: 'https://support.coinout.com/hc/en-us/articles/17281275092379-What-level-do-I-need-to-be-to-redeem-a-reward' },
    testerupPayout: { label: 'TesterUp — payout thresholds', url: 'https://www.testerup.com/payout-info' },
    testerupTerms: { label: 'TesterUp — terms and conditions', url: 'https://www.testerup.com/terms' },
    custard: { label: 'Custard — official site', url: 'https://custard.app/' },
    playback: { label: 'Playback Rewards — official site', url: 'https://playbackrewards.com/' },
    budgetHey: { label: 'The Budget Diet — HeyCash review', url: 'https://www.thebudgetdiet.com/is-heycash-legit' },
    budgetKash: { label: 'The Budget Diet — KashKick review', url: 'https://www.thebudgetdiet.com/kashkick-review' },
    budgetTop: { label: 'The Budget Diet — TopSurveys review', url: 'https://www.thebudgetdiet.com/topsurveys-review' },
    budgetApp: { label: 'The Budget Diet — AppStation review', url: 'https://www.thebudgetdiet.com/appstation-review' },
    budgetPlay: { label: 'The Budget Diet — Playback Rewards review', url: 'https://www.thebudgetdiet.com/is-playback-rewards-legit' },

    lonestar: { label: 'LoneStar Casino — official site', url: 'https://lonestarcasino.com/' },
    lonestarApp: { label: 'App Store — Lonestar Casino', url: 'https://apps.apple.com/us/app/lonestar-casino/id6755718101' },
    lineups: { label: 'Lineups — LoneStar Casino review 2026', url: 'https://www.lineups.com/sweepstakes-casinos/lonestar' },
    sweepspulse: { label: 'SweepPulse — LoneStar blacklist review', url: 'https://sweepspulse.com/sweepstakes-casinos/lonestar' },
    truesweeps: { label: 'TrueSweeps — LoneStar hands-on review', url: 'https://truesweeps.com/reviews/lonestar' },
    slotsfan: { label: 'SlotsFan — LoneStar Casino review', url: 'https://www.slotsfan.com/sweepstakes/lonestar' },
    covers: { label: 'Covers — LoneStar Casino review', url: 'https://www.covers.com/casino/reviews/lonestar-casino' },
    rgorg: { label: 'RG.org — LoneStar Casino review', url: 'https://rg.org/casinos/review/lonestar' },
    sweepskings: { label: 'SweepsKings — LoneStar Casino review', url: 'https://sweepskings.com/reviews/lonestar/' },
    sweepcasinos: { label: 'SweepCasinos — LoneStar Casino review', url: 'https://sweepcasinos.com/reviews/lonestar-casino' },
  };

  const PLATFORM = {
    prolific: ['Web only', 'Web'],
    brandedsurveys: ['Web', 'Web'],
    cloudresearchconnect: ['Web', 'Web'],
    respondent: ['Web', 'Web'],
    userinterviews: ['Web', 'Web'],
    clickworker: ['Web', 'Web'],
    microworkers: ['Web', 'Web'],
    sproutgigs: ['Web', 'Web'],
    appen: ['Web', 'Web'],
    mturk: ['Web (closed)', 'Web'],
    earnlab: ['Web', 'Web'],
    rapidworkers: ['Web', 'Web'],
    topsurveys: ['Web', 'Web'],
    surveyjunkie: ['Web, iOS, Android', 'Web · iOS · Android'],
    qmee: ['Web, iOS, Android', 'Web · iOS · Android'],
    inboxdollars: ['Web, iOS, Android', 'Web · iOS · Android'],
    usertesting: ['Web, iOS, Android', 'Web · iOS · Android'],
    dscout: ['iOS, Android', 'iOS · Android'],
    attapoll: ['iOS, Android', 'iOS · Android'],
    usercrowdapp: ['Web, iOS, Android (beta)', 'Web · iOS · Android'],
    testerup: ['iOS, Android', 'iOS · Android'],
    playbackrewards: ['iOS, Android', 'iOS · Android'],
    mypoints: ['Web, iOS, Android', 'Web · iOS · Android'],
  };

  const make = (app) => ({
    id: app.id,
    name: app.name,
    category: app.category,
    verdict: app.verdict || 'caution',
    score: app.score,
    real: true,
    promise: app.promise,
    promiseLabel: app.promiseLabel,
    paidLabel: app.paidLabel || 'Varies',
    platform: app.platform || (PLATFORM[app.id] ? PLATFORM[app.id][0] : (/offer|Cashback/i.test(app.category) ? 'iOS, Android' : 'Web')),
    platformShort: app.platformShort || (PLATFORM[app.id] ? PLATFORM[app.id][1] : (/offer|Cashback/i.test(app.category) ? 'iOS · Android' : 'Web')),
    callout: app.callout,
    effectiveHourly: 0,
    payoutNote: app.payoutNote,
    adLoad: null,
    adLoadLabel: app.adLoadLabel || (/offer/i.test(app.category) ? 'Optional ads' : 'Not tracked'),
    threshold: app.threshold === undefined ? '$25' : app.threshold,
    thresholdShort: app.thresholdShort || undefined,
    spend: app.spend || 'Not published',
    reachRate: null,
    reachLabel: 'Not published',
    payoutDays: app.payoutDays === undefined ? null : app.payoutDays,
    payoutLabel: app.payoutLabel || (/offer/i.test(app.category) ? 'Up to 72h per milestone' : 'Per platform terms'),
    reports: 0,
    reportsLabel: 'Public sources only',
    checked: app.checked || 'Dec 1, 2026',
    flags: app.flags.map(([severity, title, detail]) => ({ severity, title, detail })),
    evidence: app.evidence.map(([text, key, date]) => ({
      summary: true,
      text,
      source: S[key].label,
      date,
    })),
    sources: app.sources.map((key) => ({ label: S[key].label, url: S[key].url })),
    advice: app.advice,
  });

  const fcGame = (id, name, genre, score = 50) => ({
    id,
    name,
    category: `Freecash offer · ${genre}`,
    score,
    promise: 'Payout set by the live offer card',
    promiseLabel: 'Not published',
    payoutNote: 'No public per-tier ladder found. Freecash sets the amount, level target and deadline on the live card; offers rotate by country and account.',
    callout: `${name} is a Freecash game offer, but no public per-tier ladder was found. Check the live card for the level target, payout and deadline before installing — a round-up listing is not a rate.`,
    spend: 'Not published',
    flags: [
      ['med', 'No public payout ladder', `${name} appears in a 2026 Freecash round-up, but the per-tier amounts are not published outside the live card. Country and account change what you see.`],
      ['med', 'Tracking and deadlines decide the payout', 'Freecash allows 48–72 hours for a milestone to credit and does not extend missed deadlines. Screenshot the card and your progress before you start.'],
      ['low', 'Offer availability rotates', `Freecash says game offers and amounts vary by country, device and account; ${name} may not be available when you look.`],
    ],
    evidence: [
      [`${name} is listed among Freecash game offers in a 2026 round-up, which notes that offers rotate and availability varies.`, 'budget', '2026'],
      ['Freecash says game payouts and availability vary by offer, and a completed milestone can take 48–72 hours to credit.', 'fcGames', 'accessed Dec 2026'],
    ],
    sources: ['budget', 'fcGames', 'fcSupport'],
    advice: 'Only start if the live card names a level and amount you can reach without buying progress. Screenshot the offer before installing.',
  });

  const sbGame = (id, name, genre, score = 55) => ({
    id,
    name,
    category: `Swagbucks offer · ${genre}`,
    score,
    promise: 'Payout set by the live Swagbucks offer',
    promiseLabel: 'Not published',
    payoutNote: 'No public per-tier ladder found; Swagbucks sets the milestone, amount and deadline on the offer page.',
    callout: `${name} is a Swagbucks game offer. The live offer page sets the level target, reward and deadline; the round-ups reviewed here name the game but publish no fixed ladder.`,
    spend: 'Not published',
    threshold: '$3+',
    payoutLabel: 'Per offer terms',
    flags: [
      ['med', 'No public payout ladder', `${name} is named in a 2026 Swagbucks games round-up, but the per-tier amount is only shown on the live offer page.`],
      ['med', 'Milestones and deadlines vary', 'Swagbucks offer terms change by country and account. A missed deadline is not usually paid, even with screenshots.'],
      ['low', 'Game offers rotate', `${name} may not be available in every market or at every time of year.`],
    ],
    evidence: [
      [`${name} is one of the games named in Eneba's 2026 Swagbucks games ranking, which notes that offers rotate and some milestones attach a purchase.`, 'eneba', 'Nov 2026'],
      ['Swagbucks publishes the reward and deadline on each game offer page; the site does not publish a universal per-game rate.', 'swagbucks', 'accessed Dec 2026'],
    ],
    sources: ['eneba', 'swagbucks'],
    advice: 'Read the offer page in your own account before installing. If the page does not state the level and reward, do not start the grind.',
  });

  const list = [
    /* ---------------- games with a public figure ---------------- */

    /* ---------------- other Freecash games ---------------- */

    /* ---------------- Swagbucks games ---------------- */

    /* ---------------- surveys, research and micro-tasks ---------------- */

    /* ---------------- cashback and receipts ---------------- */

    /* ---------------- offer and survey platforms ---------------- */
    {
      id: 'lonestar-casino', name: 'LoneStar Casino', category: 'Games · sweepstakes casino', verdict: 'avoid', score: 30,
      promise: '100,000 Gold Coins + 2.5 Sweep Coins; redeem from 45 Sweep Coins', promiseLabel: '45 SC minimum',
      paidLabel: '45 SC gift card / 100 SC cash',
      platform: 'iOS, web', platformShort: 'iOS · web',
      payoutNote: 'No standard redemption time published. A 45 SC gift card arrived in 2.5 days in one test; other reports run from next day to about a month, and prizes of $2,500 or more can be paid in installments.',
      spend: 'None required — Gold Coin bundles optional',
      threshold: '45 SC', thresholdShort: '45 SC',
      payoutDays: 3, payoutLabel: '2.5 days in one test · up to a month reported',
      adLoadLabel: 'No forced ads',
      callout: 'The operator, RealPlay Tech Inc., is real and some players do get gift cards within days. At the same time, Trustpilot has withdrawn its score after removing fake reviews, and the Illinois Gaming Board has sent a cease-and-desist letter. The ratings split tenfold — 4.3–4.8/5 and 85–91/100 from affiliate sites, 4.0/10 from a hands-on test, and 87 of 126 cashout mentions negative in a July–September 2026 Trustpilot sample.',
      checked: 'Dec 2, 2026',
      flags: [
        ['high', 'Trustpilot pulled its score for fake reviews', 'The 4.4 from about 16,000 reviews that affiliate round-ups still quote is gone: the Trustpilot profile carries a guidelines-breach notice and says a number of fake reviews were removed (checked October 21, 2026). A score produced that way is not player sentiment, whatever number an affiliate page prints.'],
        ['high', 'Redemptions reported pending for weeks', 'AskGamblers complaints describe $7,600 and $3,581 redemptions pending for more than two weeks, answered with generic processing replies. A July–September 2026 sample of Trustpilot reviews found 87 of 126 cashout mentions negative. No standard redemption time is published; one test received a 45 SC gift card in 2.5 days.'],
        ['high', 'Illinois cease-and-desist, and no state licence', 'The Illinois Gaming Board sent a cease-and-desist letter on February 4, 2026, alleging that offering online casino games in the state is illegal; no court has ruled on it. The site is not state-licensed, which is why Lineups scores security and fairness 3.9 out of 5.'],
        ['med', 'The ratings disagree by a factor of ten', 'Affiliate reviews score LoneStar 85/100 (SweepsKings), 91/100 (RG.org), 4.8/5 (Covers), 4.4/5 (SlotsFan) and 8.3/10 (SweepCasinos); Lineups’ own editorial score is 4.3/5. A hands-on test that completed no redemption scored it 4.0/10. The review sites that break it out mark payout speed lowest: 3.8/5 on Lineups, 3.7/5 on Covers.'],
        ['med', 'The rules let the operator hold and void balances', 'Coins are voided after 60 days of inactivity, only one redemption can be open at a time, payouts are capped at $10,000 a day, prizes of $2,500 or more may be paid in installments, and documents are due within 30 days or the prize can be forfeited. Purchases are optional, so testing it costs time — and these terms decide whether that time becomes a gift card.'],
      ],
      evidence: [
        ['Trustpilot shows no TrustScore for LoneStar: the profile flags a breach of Trustpilot guidelines and says a number of fake reviews were removed. Affiliate reviews still quote a 4.4 from about 16,000 reviews.', 'lineups', 'Oct 21, 2026'],
        ['The reviewer blacklisted LoneStar in November 2026 and cites AskGamblers complaints about $7,600 and $3,581 redemptions pending for more than two weeks, plus an Illinois Gaming Board cease-and-desist letter dated February 4, 2026.', 'sweepspulse', 'Nov 16, 2026'],
        ['One hands-on test registered, verified a phone, bought a Gold Coin package and played, but completed no redemption; it scored LoneStar 4.0/10 provisionally, citing a dated interface and weak support.', 'truesweeps', 'Sep 15, 2026'],
        ['The App Store listing by Realplay LTD shows 4.3 from about 1.4K ratings, an 18+ rating and in-app purchases, and places the app in the free casino chart.', 'lonestarApp', 'accessed Dec 2, 2026'],
        ['A September 2026 test received a 45 SC grocery gift card 2.5 days after the request; the same review records Reddit reports from next day to about a month, a $45 gift-card and $100 cash minimum, 1x playthrough and a 3.8/5 payout-speed score.', 'lineups', 'Sep–Oct 2026'],
      ],
      sources: ['lonestar', 'lonestarApp', 'lineups', 'sweepspulse', 'truesweeps', 'slotsfan', 'covers', 'rgorg', 'sweepskings', 'sweepcasinos'],
      advice: 'Do not buy coin bundles to reach the floor: at 1 SC = $1, the 45 SC minimum is a $45 gift card, not a wage. If you already hold a balance, request the smallest gift card, upload ID before the 30-day deadline and screenshot every ticket — the documented complaints are about silence and weeks, not money vanishing.',
    },
  ];

  window.SPT_APPS.push(...list.map(make));
})();
