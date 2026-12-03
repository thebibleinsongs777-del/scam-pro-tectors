/* Scam Pro-Tectors — structured ratings for the dossiers.

   Every dossier carries a block. App Store figures are the listing's own
   average and rating count, read from Apple's search API on Dec 2, 2026;
   Google Play and editorial figures come from the sources the dossier
   cites; Trustpilot figures are the profile's own TrustScore, read on the
   checked date. A block with status 'none' is a finding, not a zero: the
   note says why no listing or score could be recorded. Scores are out of 5.
   The checked date is either "Mon YYYY" or "Mon D, YYYY". */

(() => {
  'use strict';

  const RATINGS = {
    'freecash': {
      appStore: { score: 4.7, count: 'about 186K ratings', checked: 'Dec 2, 2026' },
      googlePlay: { score: 4.2, count: 'about 617K reviews', note: '10M+ downloads', checked: 'Dec 2026'},
    },
    'cozycuehour': {
      appStore: { score: 4.6, count: 'about 11K ratings', checked: 'Dec 2, 2026' },
    },
    'beastgameschallenge': {
      appStore: { status: 'none', note: 'no App Store listing for this impersonation app' },
      googlePlay: { score: 3.1, count: '48 reviews', checked: 'Dec 2026'},
    },
    'beastplinko': {
      appStore: { status: 'none', note: 'no store listing; the download leads to a casino sign-up' },
      trustpilot: { status: 'none', note: 'no Trustpilot profile: the advertised app does not exist, and the “Plinko” profiles belong to unrelated casinos' },
    },
    'coinmaster': {
      appStore: { score: 4.8, count: 'about 1.4M ratings', checked: 'Dec 2, 2026' },
    },
    'monopolygo': {
      appStore: { score: 4.8, count: 'about 3.9M ratings', checked: 'Dec 2, 2026' },
    },
    'royalmatch': {
      appStore: { score: 4.7, count: 'about 3.9M ratings', checked: 'Dec 2, 2026' },
    },
    'raidshadowlegends': {
      appStore: { score: 4.7, count: 'about 533K ratings', checked: 'Dec 2, 2026' },
    },
    'worldofwarships': {
      appStore: { status: 'none', note: 'the iOS listing is World of Warships Blitz, a different product' },
      trustpilot: { status: 'scored', score: 1.2, count: '336 reviews', checked: 'Dec 2, 2026', note: 'the profile is worldofwarships.eu, separate from Wargaming’s own profile'},
    },
    'beastgo': {
      appStore: { score: 4.7, count: 'about 4K ratings', note: 'same game on iOS (bundle com.ninthart.beastgo.ios); the Freecash offer itself is Android-only', checked: 'Dec 2, 2026' },
    },
    'zipscratch': {
      appStore: { score: 4.4, count: 'about 3K ratings', checked: 'Dec 2, 2026' },
    },
    'bligz': {
      appStore: { score: 4.8, count: 'about 9K ratings', checked: 'Dec 2, 2026' },
    },
    'medusasgaze': {
      appStore: { score: 4.7, count: '750 ratings', checked: 'Dec 2, 2026' },
    },
    'medusaspath': {
      appStore: { score: 4.5, count: '547 ratings', checked: 'Dec 2, 2026' },
    },
    'goldenwildrush': {
      appStore: { score: 4.7, count: 'about 4K ratings', checked: 'Dec 2, 2026' },
    },
    'justplay': {
      appStore: { status: 'none', note: 'Android-only app; no App Store listing. JustPlay’s own terms say the iOS app under this name is not operated by JustPlay' },
      trustpilot: { status: 'scored', score: 2.9, count: '2,248 reviews', checked: 'Dec 2, 2026'},
    },
    'amazesmash': {
      appStore: { score: 4.7, count: 'about 5K ratings', checked: 'Dec 2, 2026' },
    },
    'progolf': {
      appStore: { score: 4.6, count: 'about 13K ratings', checked: 'Dec 2, 2026' },
    },
    'angrysmash': {
      appStore: { score: 4.9, count: 'about 12K ratings', checked: 'Dec 2, 2026' },
    },
    'solitairecash': {
      appStore: { score: 4.6, count: 'about 602K ratings', checked: 'Dec 2, 2026' },
    },
    'bingocash': {
      appStore: { score: 4.7, count: 'about 378K ratings', checked: 'Dec 2, 2026' },
    },
    'bubblecash': {
      appStore: { score: 4.6, count: 'about 261K ratings', checked: 'Dec 2, 2026' },
    },
    'blackoutbingo': {
      appStore: { score: 4.5, count: 'about 95K ratings', checked: 'Dec 2, 2026' },
    },
    'pocket7games': {
      appStore: { score: 4.5, count: 'about 103K ratings', checked: 'Dec 2, 2026' },
      trustpilot: { status: 'scored', score: 1.9, count: '79 reviews', checked: 'Dec 2026'},
    },
    'cashgiraffe': {
      appStore: { score: 4.6, count: 'about 23K ratings', checked: 'Dec 2, 2026' },
    },
    'mistplay': {
      appStore: { score: 4.5, count: 'about 70K ratings', checked: 'Dec 2, 2026' },
      googlePlay: { score: 4.4, count: 'about a million ratings', checked: 'Nov 2026'},
      trustpilot: { status: 'scored', score: 4.1, checked: 'Nov 2026', note: 'review count not published'},
    },
    'scrambly': {
      appStore: { status: 'none', note: 'the only App Store listing is a separate walking app, not this offerwall' },
      trustpilot: { status: 'scored', score: 4.3, count: '21,833 reviews', checked: 'Dec 2, 2026'},
    },
    'bingoclash': {
      appStore: { score: 4.5, count: 'about 125K ratings', checked: 'Dec 2, 2026' },
    },
    'bingotour': {
      appStore: { score: 4.8, count: 'about 265K ratings', checked: 'Dec 2, 2026' },
    },
    'bingobling': {
      appStore: { score: 4.8, count: 'about 226K ratings', checked: 'Dec 2, 2026' },
    },
    'swagbucks': {
      appStore: { score: 4.4, count: 'about 148K ratings', checked: 'Dec 2, 2026' },
      trustpilot: { status: 'scored', score: 4, count: '43,314 reviews', checked: 'Sep 2026'},
    },
    'prizerebel': {
      appStore: { status: 'none', note: 'web platform; no iOS app' },
      trustpilot: { status: 'scored', score: 3.5, count: '789 reviews', checked: 'Nov 2026'},
    },
    'boardkings': {
      appStore: { score: 4.7, count: 'about 93K ratings', checked: 'Dec 2, 2026' },
    },
    'solitairegrandharvest': {
      appStore: { score: 4.8, count: 'about 508K ratings', checked: 'Dec 2, 2026' },
    },
    'sunshineisland': {
      appStore: { score: 4.7, count: 'about 13K ratings', checked: 'Dec 2, 2026' },
    },
    'stateofsurvival': {
      appStore: { score: 4.6, count: 'about 382K ratings', checked: 'Dec 2, 2026' },
    },
    'dicedreams': {
      appStore: { score: 4.9, count: 'about 677K ratings', checked: 'Dec 2, 2026' },
    },
    'idlebanktycoon': {
      appStore: { score: 4.8, count: 'about 120K ratings', checked: 'Dec 2, 2026' },
    },
    'callofdragons': {
      appStore: { score: 4.8, count: 'about 36K ratings', checked: 'Dec 2, 2026' },
    },
    'puzzleschaos': {
      appStore: { score: 4.7, count: 'about 21K ratings', checked: 'Dec 2, 2026' },
    },
    'mergedragons': {
      appStore: { score: 4.7, count: 'about 423K ratings', checked: 'Dec 2, 2026' },
    },
    'magnetminer': {
      appStore: { score: 2.2, count: '106 ratings', checked: 'Dec 2, 2026' },
    },
    'colorwoodblock': {
      appStore: { status: 'none', note: 'no listing under this exact name; the closest is “Colorwood Blocks: Wood Puzzle” (Burny Games, 4.7 from about 25K ratings), but the offer does not name it, so no score is attributed' },
      trustpilot: { status: 'none', note: 'no Trustpilot profile for the game; the offer is reviewed through the app stores only' },
    },
    'disneysolitaire': {
      appStore: { score: 4.9, count: 'about 805K ratings', checked: 'Dec 2, 2026' },
    },
    'ageofcoins': {
      appStore: { score: 4.9, count: 'about 20K ratings', checked: 'Dec 2, 2026' },
    },
    'goblinwood': {
      appStore: { score: 4.8, count: 'about 22K ratings', note: 'listed as “Goblins Wood: lumber tycoon” (ProGamesLab); the offer shortens the name', checked: 'Dec 2, 2026' },
      trustpilot: { status: 'none', note: 'no Trustpilot profile for the game or for its publisher ProGamesLab' },
    },
    'goodmastrs3d': {
      appStore: { status: 'none', note: 'no App Store listing found at check time' },
      trustpilot: { status: 'none', note: 'no Trustpilot profile for the game' },
    },
    'seaofconquest': {
      appStore: { score: 4.4, count: 'about 6K ratings', checked: 'Dec 2, 2026' },
    },
    'monkeywords': {
      appStore: { score: 5, count: '242 ratings', checked: 'Dec 2, 2026' },
    },
    'mafiacity': {
      appStore: { score: 4.8, count: 'about 127K ratings', checked: 'Dec 2, 2026' },
    },
    'mergedom': {
      appStore: { score: 4.7, count: 'about 40K ratings', checked: 'Dec 2, 2026' },
    },
    'matchmasters': {
      appStore: { score: 4.7, count: 'about 190K ratings', checked: 'Dec 2, 2026' },
    },
    'gameofvampires': {
      appStore: { score: 4.7, count: 'about 21K ratings', checked: 'Dec 2, 2026' },
    },
    'everlegion': {
      appStore: { score: 4.8, count: 'about 5K ratings', checked: 'Dec 2, 2026' },
    },
    'eatventure': {
      appStore: { score: 4.8, count: 'about 81K ratings', checked: 'Dec 2, 2026' },
    },
    'mudarkepoch': {
      appStore: { score: 4.8, count: 'about 4K ratings', checked: 'Dec 2, 2026' },
    },
    'solitairemaster': {
      appStore: { score: 4.7, count: 'about 35K ratings', checked: 'Dec 2, 2026' },
    },
    'animalsandcoins': {
      appStore: { score: 4.9, count: 'about 364K ratings', checked: 'Dec 2, 2026' },
    },
    'bingoblitz': {
      appStore: { score: 4.7, count: 'about 618K ratings', checked: 'Dec 2, 2026' },
      googlePlay: { status: 'listed', count: 'about 1.44M reviews', note: '50M+ downloads; listing says no real-money prizes', checked: 'Nov 2026' },
    },
    'solitairesmash': {
      appStore: { score: 4.8, count: 'about 238K ratings', checked: 'Dec 2, 2026' },
    },
    'frozencity': {
      appStore: { score: 4.8, count: 'about 48K ratings', checked: 'Dec 2, 2026' },
    },
    'farmville3': {
      appStore: { score: 4.7, count: 'about 85K ratings', checked: 'Dec 2, 2026' },
    },
    'gameofthronesslots': {
      appStore: { score: 4.6, count: 'about 75K ratings', checked: 'Dec 2, 2026' },
    },
    'swagbucksmahjong': {
      appStore: { status: 'none', note: 'no App Store listing for this offer; the closest match was an unrelated mahjong app' },
      trustpilot: { status: 'none', note: 'runs inside Swagbucks; the Swagbucks profile recorded in that dossier covers the platform, not this game' },
    },
    'surveyjunkie': {
      appStore: { score: 4.6, count: 'about 88K ratings', checked: 'Dec 2, 2026' },
    },
    'brandedsurveys': {
      appStore: { score: 4.6, count: 'about 16K ratings', checked: 'Dec 2, 2026' },
    },
    'prolific': {
      appStore: { status: 'none', note: 'web platform; no iOS app' },
      trustpilot: { status: 'scored', score: 4.5, count: '15,614 reviews', checked: 'Dec 2, 2026'},
    },
    'qmee': {
      appStore: { score: 4.6, count: 'about 35K ratings', checked: 'Dec 2, 2026' },
    },
    'inboxdollars': {
      appStore: { score: 4.5, count: 'about 224K ratings', checked: 'Dec 2, 2026' },
    },
    'cloudresearchconnect': {
      appStore: { status: 'none', note: 'web platform; no iOS app' },
      trustpilot: { status: 'scored', score: 2.3, count: '183 reviews', checked: 'Dec 2, 2026', note: 'the Trustpilot profile covers CloudResearch as a whole, not Connect alone'},
    },
    'respondent': {
      appStore: { status: 'none', note: 'web platform; no iOS app' },
      trustpilot: { status: 'scored', score: 3.8, count: '1,477 reviews', checked: 'Dec 2, 2026'},
    },
    'usertesting': {
      appStore: { score: 3.1, count: 'about 3K ratings', checked: 'Dec 2, 2026' },
    },
    'userinterviews': {
      appStore: { status: 'none', note: 'web platform; no iOS app' },
      trustpilot: { status: 'scored', score: 3.2, count: '1,274 reviews', checked: 'Dec 2, 2026'},
    },
    'dscout': {
      appStore: { score: 4.4, count: 'about 4K ratings', checked: 'Dec 2, 2026' },
    },
    'usercrowdapp': {
      appStore: { score: 2.3, count: '13 ratings', checked: 'Dec 2, 2026' },
    },
    'attapoll': {
      appStore: { score: 4.6, count: 'about 65K ratings', checked: 'Dec 2, 2026' },
    },
    'clickworker': {
      appStore: { score: 4.3, count: 'about 7K ratings', checked: 'Dec 2, 2026' },
    },
    'microworkers': {
      appStore: { status: 'none', note: 'web platform; no iOS app' },
      trustpilot: { status: 'none', note: 'no Trustpilot profile for microworkers.com; microworkers.info is an unrelated lookalike domain' },
    },
    'sproutgigs': {
      appStore: { status: 'none', note: 'web platform; no iOS app' },
      trustpilot: { status: 'suspended', checked: 'Dec 2, 2026', note: 'guidelines breach: Trustpilot removed fake reviews and shows no TrustScore; 1,352 reviews, 66% one-star'},
    },
    'appen': {
      appStore: { score: 1.9, count: '125 ratings', checked: 'Dec 2, 2026' },
    },
    'testerup': {
      appStore: { score: 4.2, count: 'about 81K ratings', checked: 'Dec 2, 2026' },
    },
    'mturk': {
      appStore: { status: 'none', note: 'no listing: Mechanical Turk permanently closed on Sep 30, 2026, and the old iOS app is discontinued' },
      trustpilot: { status: 'scored', score: 3, count: '79 reviews', checked: 'Dec 2, 2026', note: 'historic score — the service closed in September 2026'},
    },
    'earnlab': {
      appStore: { status: 'none', note: 'web platform; no iOS app' },
      trustpilot: { status: 'scored', score: 3, count: '858 reviews', checked: 'Dec 2, 2026'},
    },
    'rapidworkers': {
      appStore: { status: 'none', note: 'web platform; no iOS app' },
      trustpilot: { status: 'scored', score: 2.5, count: '211 reviews', checked: 'Dec 2, 2026'},
    },
    'rakuten': {
      appStore: { score: 4.8, count: 'about 362K ratings', checked: 'Dec 2, 2026' },
    },
    'ibotta': {
      appStore: { score: 4.8, count: 'about 2M ratings', checked: 'Dec 2, 2026' },
    },
    'fetchrewards': {
      appStore: { score: 4.9, count: 'about 7.9M ratings', checked: 'Dec 2, 2026' },
    },
    'upside': {
      appStore: { score: 4.8, count: 'about 696K ratings', checked: 'Dec 2, 2026' },
    },
    'receipthog': {
      appStore: { score: 4.7, count: 'about 279K ratings', checked: 'Dec 2, 2026' },
    },
    'coinout': {
      appStore: { score: 4.6, count: 'about 91K ratings', checked: 'Dec 2, 2026' },
    },
    'checkout51': {
      appStore: { score: 4, count: 'about 6K ratings', checked: 'Dec 2, 2026' },
    },
    'topcashback': {
      appStore: { score: 4.7, count: 'about 17K ratings', checked: 'Dec 2, 2026' },
    },
    'shopkickapp': {
      appStore: { status: 'none', note: 'no listing: Shopkick shut down on Mar 27, 2026 and the app was pulled from both stores; Shopkick, Inc. filed Chapter 7 on May 29, 2026' },
      trustpilot: { status: 'scored', score: 3.5, count: '957 reviews', checked: 'Dec 2, 2026', note: 'historic score — the service closed in March 2026'},
    },
    'mypoints': {
      appStore: { score: 4.2, count: 'about 6K ratings', checked: 'Dec 2, 2026' },
    },
    'heycash': {
      appStore: { status: 'none', note: 'web platform; no iOS app' },
      trustpilot: { status: 'scored', score: 3.8, count: '8,535 reviews', checked: 'Dec 2, 2026'},
    },
    'kashkick': {
      appStore: { score: 4.7, count: 'about 138K ratings', checked: 'Dec 2, 2026' },
    },
    'topsurveys': {
      appStore: { status: 'none', note: 'web platform; no iOS app' },
      trustpilot: { status: 'none', note: 'no Trustpilot profile for this panel; the 2 reviews under topsurveys.com are filed as phone/internet services and cannot be tied to it' },
    },
    'appstation': {
      appStore: { status: 'none', note: 'Android-only app; no App Store listing' },
      trustpilot: { status: 'none', note: 'no Trustpilot profile for appstation.online; its reviews are on Google Play' },
    },
    'custard': {
      appStore: { status: 'none', note: 'UK offerwall, web only; no App Store listing' },
      trustpilot: { status: 'scored', score: 4.4, count: '1,389 reviews', checked: 'Dec 2, 2026', note: 'the profile is joincustard.co.uk'},
    },
    'playbackrewards': {
      appStore: { status: 'none', note: 'no App Store listing found at check time' },
      trustpilot: { status: 'scored', score: 2.8, count: '3 reviews', checked: 'Dec 2, 2026', note: 'too few reviews to read as a rating'},
    },
    'lonestar-casino': {
      appStore: { score: 4.3, count: 'about 1.4K ratings', checked: 'Dec 2, 2026' },
      googlePlay: { status: 'none', note: 'no official Android app; Android players use the mobile site'},
      trustpilot: { status: 'suspended', checked: 'Oct 21, 2026', note: 'guidelines breach: Trustpilot removed fake reviews and shows no TrustScore'},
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
    'jackpotgo': {
      trustpilot: { status: 'none', note: 'not read for this check; SweepsHub describes the player reviews as mostly five-star' },
      editorial: [
        { label: 'SweepsGuard', score: 'B' },
      ],
    },
    'crowncoins': {
      trustpilot: { status: 'none', note: 'a Dec 2026 guide cites about 4.5 from a very large review count; not re-read here' },
    },
    'bubblewand': {
      appStore: { score: 4.8, count: 'about 10K ratings', checked: 'Nov 2025' },
    },
  };

  window.SPT_RATINGS_IDS = Object.keys(RATINGS);

  (window.SPT_APPS || []).forEach((app) => {
    if (RATINGS[app.id]) app.ratings = RATINGS[app.id];
  });
})();
