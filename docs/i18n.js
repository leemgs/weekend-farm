(() => {
  'use strict';

  const STORAGE_KEY = 'weekend_farm_language';
  const messages = {
    en: {
      home: 'Home', dashboard: 'Dashboard', calendar: 'Farm Calendar', gallery: 'Photo Album', agriStocks: 'Agri Stocks', smartFarm: 'Smart Farm', farmShelter: 'Farm Shelter', record: 'Add a Memory', certifications: 'Certifications',
      certTitle: 'Practical Certifications That Pay Off in Rural Retirement', certIntro: 'A collection of practical certifications that can bring small jobs and side income while living in the countryside after leaving your job — from hands-on operator licenses to licenses that are immediately useful for farming and rural life, with their uses, pros, cons, cautions, real cases, and scope of use. The Tree Doctor (tree-care) national qualification is consolidated in the Life-Plan portal.',
      certHubEyebrow: 'TREE DOCTOR · LIFE-PLAN PORTAL', certHubTitle: 'Tree Doctor (Namu-uisa) — tree-care national qualification, now in one place', certHubCopy: 'Including the 163 who passed the 12th Tree Doctor examination, a total of <strong>1,900 people have qualified</strong> since the programme began in 2018. By law, tree care for apartment complexes, parks, and street trees may only be done by a licensed Tree Doctor (or a tree hospital that employs one). The shortest route for IT B.S./M.S./Ph.D. holders (pass rates for three industrial-engineer exams, Credit Bank 41/36 credits, the official 2027 schedule, 150-hour training, and exam strategy) and the field-job / Jugok-ri prep guides are maintained in one place — the <strong>Life-Plan portal</strong>.', certHubStat1: '12th exam final pass', certHubStat2: 'Cumulative since 2018', certHubStat3: 'Required training hours', certHubLink: 'See the shortest route <span>→</span>', certHubLink2: 'Tree Doctor track · field jobs', certHubLink3: 'Jugok-ri prep checklist', certHubNote: 'The Life-Plan portal is a private space for invited readers (access code required). The detailed Tree Doctor guide formerly on this page has moved there.',
      certCompareTitle: 'Compare at a Glance', certCompareCaption: 'Compare the type, difficulty, time to obtain, and rural income form of practical rural certifications. Tree Doctor (national professional qualification) is covered in the Life-Plan portal.',
      certColName: 'Certification', certColType: 'Type', certColLevel: 'Difficulty', certColPeriod: 'Time to obtain (approx.)', certColMonthly: 'Est. monthly income (ref.)', certColIncome: 'Rural income form',
      certDetailTitle: 'Certification Details', certNoticeTitle: 'Please note', certNoticeLabel: 'Always verify',
      eduCenter: 'Education Center', climate: 'Climate Crisis',
      climateTitle: 'Earth Passes 1.5℃ — the Climate ‘Guardrail’ Breaks Down', climateIntro: 'The UN Environment Programme (UNEP) projects that global average temperature is likely to exceed 1.5℃ above pre-industrial levels within a few years. As this guardrail breaks, why can country living become a realistic answer for a happy retirement?',
      climateAlertEyebrow: 'An irreversible warning', climateAlertTitle: 'If we fail to stay within 1.5℃, disasters intensify from around 2030', climateAlertCopy: 'Even if every country fulfills its current emissions pledges, temperatures could still rise up to <strong>1.8℃</strong>. Crossing 1.5℃ can trigger Earth-system <strong>tipping points</strong>, starting chain reactions that are hard to reverse.',
      climateNowTitle: 'What Is Happening Now', tippingTitle: 'Irreversible Risks — Earth-System Tipping Points', overshootTitle: 'Even If We Overshoot — How Briefly Can We Stay Above?', relateTitle: 'Why Country Life Becomes the Answer for a Happy Retirement in the Climate Era', actionTitle: 'Small Actions to Start Today',
      climateCtaEyebrow: 'Climate crisis & country life', climateCtaTitle: 'As the 1.5℃ guardrail breaks, country living is an answer for a happy retirement', climateCtaCopy: 'See the risks of exceeding 1.5℃ and the tipping points — and why a life close to nature becomes a stronger, happier foundation for later years.', climateCtaLink: 'Learn more →',
      eduTitle: 'Starting & Running a Rural Smart-Farm Education Center', eduIntro: 'How to open a smart-farm education center or academy after moving to the countryside — using government support to gather trainees, teach, and build sustainable income. In an age of climate crisis and population decline, farm education is a growing market.',
      eduVisionEyebrow: 'Why a rural education center now', eduVisionTitle: 'Climate crisis and population decline are actually growing the demand for education', eduVisionCopy: 'As climate disasters raise the uncertainty of open-field farming, demand for <strong>facility and smart-farm transition training</strong> rises; with population decline and baby-boomer retirement, the market for <strong>return-to-farming and second-career retraining</strong> expands. Governments are increasing rural lifelong-education and vocational-training budgets to counter regional decline, so education centers can be a beneficiary sector.',
      eduStartTitle: 'How to Start the Business', eduFundTitle: 'Get Government Support, Gather Trainees, Teach, and Earn', eduLicenseTitle: 'Getting Licensed as an Education Institution and Sustaining It', eduFutureTitle: 'Future Vision — Opportunity in an Age of Climate Crisis and Population Decline', eduCaseTitle: 'Real Cases (Representative Models)', eduNoticeTitle: 'Please note',
      eduNoticeCopy: 'Government support programs, licensing standards, and budgets change every year and by region. Before preparing, always check the latest notices from the Ministry of Employment and Labor / HRD-Net, the Ministry of Agriculture and its education portal (agriedu), your local education office, and local governments / agricultural technology centers. Fraudulent claims of state training subsidies are subject to cancellation, clawback, and criminal liability. The income estimates above are references that depend on scale, completion rate, and contract volume, and are not guaranteed.',
      certNoticeCopy: 'Exam schedules, eligibility, fees, and legal standards vary by time and region. Before preparing, always check the latest notices from official bodies such as Q-Net, the Korea Forest Service / Korea Forest Disaster Prevention Technology Institute (Tree Doctor), the Ministry of Land/regional aviation offices, and your local authority. The monthly income figures above are rough market-based estimates, not official statistics; they vary greatly by full-time/side-job/part-time status, skill, region, workload, season, and equipment costs, and are not guaranteed. Time-to-obtain and income form are also for reference only. Tree Doctor and tree-care qualification details are consolidated in the Life-Plan portal.',
      heroTitle: 'Weekdays in the city,<br><em>weekends at our little farm</em>',
      heroCopy: 'Follow the sea breeze to our green path in Ujeong-eup, Hwaseong. We plant seeds, gather around the fire, and preserve the stories each season brings.',
      plan: 'What shall we plant today? <span>→</span>', memories: 'Browse memories',
      heroNote: '<span>✦</span> Everything grows a little more slowly with the seasons of Ujeong-eup.',
      heroStampOne: '🌿 A sea-breeze garden', heroStampTwo: '☀️ Sunlit weekends', heroStampThree: '🧺 Harvested together',
      do2chonEyebrow: 'WHY 5-do 2-chon · One picture explains it all',
      do2chonTitle: 'Five days in the city, two in the country<br><em>One scene explains everything</em>',
      do2chonCopy: 'Buying land, building a farm hut, expanding into a rural stay shelter in effect since January 2025, and tending a weekend farm — this single picture holds the reason for all of it. Five days working in the city, two days touching the soil in the countryside, we reclaim the slower days we had forgotten.',
      do2chonCaptionTitle: 'Three children behind the straw stack — a winter afternoon we miss',
      do2chonCaption: 'This one picture explains why we begin 5-do 2-chon · a farm hut · a rural stay shelter (in effect Jan 2025) · a weekend farm.',
      do2chonTag1: '5-do 2-chon', do2chonTag1Note: 'Five days city, two days country',
      do2chonTag2: 'Farm hut', do2chonTag2Note: 'A small pause on our own land',
      do2chonTag3: 'Rural stay shelter', do2chonTag3Note: 'In effect Jan 2025 · countryside stays',
      do2chonTag4: 'Weekend farm', do2chonTag4Note: 'Plant, tend, and share the weekend',
      seasonTitle: 'Another green day has begun', seasonCopy: 'We stroll through the dewy beds, fill a basket with ripe vegetables, and prepare an unhurried supper.', morningStep: 'Greet every leaf', noonStep: 'Meet the new sprouts', afternoonStep: 'A seasonal basket', eveningStep: 'Supper under sunset',
      ourFarm: 'OUR FARM', location: 'Ujeong-eup, Hwaseong',
      statBandEyebrow: 'Our farm at a glance', statBandTitle: 'The Weekend Farm, by the numbers',
      stat1Label: 'Weekend farm since 2021', stat2Label: 'Months of garden calendar', stat3Label: 'Seasonal crop guides', stat4Label: 'Farm photos archived',
      journalEyebrow: '2026 SEASON JOURNAL · JUGOK-RI', journalTitle: 'The 2026 farm journal, weekend by weekend', journalCopy: 'A real log drawn from the weekend work notes in Google Calendar — planting, building, harvesting and winterizing across one full year.',
      stackEyebrow: 'FARM STACK · SMART & DIY INFRASTRUCTURE', stackTitle: 'A city worker’s weekend farm stack', stackCopy: 'The 2026 equipment list of the Jugok-ri farm hut, built hands-on across power, water, network, security and woodwork.',
      hubBandEyebrow: 'LIFE-PLAN HUB · SECOND ACT', hubBandTitle: 'The second act beyond the farm<br>continues in the Life-Plan hub', hubBandCopy: 'The shortest path to the Tree Doctor national qualification, the Jugok-ri preparation checklist, and field-job exploration after retirement are kept in one place on the leemgs/life-plan hub. The public profile and research record live at leemgs.github.io.',
      smartCard: 'Smart Farm', smartDesc: 'Design a weekend farm that lightens your hands with IP cameras, sensors, smart irrigation and AI.', smartLink: 'Explore the smart farm design →',
      agriStocksCard: 'Agri Stocks', agriStocksDesc: 'Study agro ETFs, farm machinery and AI smart-farm companies in the age of climate crisis and food security.', agriStocksLink: 'Study the agriculture value chain →',
      eduCenterCard: 'Education Center', eduCenterDesc: 'Open a smart-farm education center or academy in the countryside and build teaching income.', eduCenterLink: 'Open the education center guide →',
      notesTitle: 'How we cultivate our weekends', notesCopy: 'Plan what to plant and preserve the people and scenery that made each season special.',
      calendarCard: 'Garden Calendar', calendarDesc: 'Plan sowing, transplanting, and harvesting with the seasons.', calendarLink: 'Open calendar →',
      albumCard: 'Our Photo Album', albumDesc: 'Collect the bright moments from our retreat and garden.', albumLink: 'Browse album →',
      shelterCard: 'Build a Farm Shelter', shelterDesc: 'Plan the site, filings, utilities, budget, and year-round care in order.', shelterLink: 'Open building guide →',
      letterCard: 'Letter from the Farm', letterDesc: 'Even a small harvest becomes abundant when shared. See you this weekend.', together: 'Slowly, joyfully, together',
      skillLevelsTitle: 'Five Farm-Life Skill Levels for City Workers', skillLevelsIntro: 'A five-step guide from a small rented plot to running a family retreat after retirement. These are not ranks or qualifications, but checkpoints for finding a pace of life that fits you.', skillLevelsCaption: 'Compare the scale, skills, and preparation goals of each farm-life level.', skillLevelColumn: 'Level', skillStageColumn: 'Life stage', skillSpaceColumn: 'Space & operation', skillAbilityColumn: 'Skills to build', skillGoalColumn: 'Prepare for the next step',
      skillLevel1Name: 'Meet the soil', skillLevel1Stage: 'Weekend trial · beginner', skillLevel1Space: 'Grow forgiving crops such as lettuce and herbs in containers or a 1–2 pyeong plot.', skillLevel1Ability: 'Learn watering, sunlight observation, sowing, harvesting, and the habit of keeping notes.', skillLevel1Goal: 'Complete one growing season and decide whether gardening feels restorative rather than obligatory.',
      skillLevel2Name: 'Weekend grower', skillLevel2Stage: 'About 5 pyeong of rented garden', skillLevel2Space: 'Grow several seasonal vegetables and supply part of the family’s table.', skillLevel2Ability: 'Learn bed preparation, compost and feeding, pest observation, crop planning, and tool care.', skillLevel2Goal: 'Track travel time, annual cost, family participation, and a maintenance schedule you can sustain.',
      skillLevel3Name: 'Self-sufficiency planner', skillLevel3Stage: 'Four-season operation · more home-grown food', skillLevel3Space: 'Plan succession and rotation, growing only what the family can eat, store, or share.', skillLevel3Ability: 'Learn seedling care, irrigation, soil improvement, monthly scheduling, storage, and absence planning.', skillLevel3Goal: 'Visit candidate areas in every season and research sunlight, drainage, access, infrastructure, and budget.',
      skillLevel4Name: 'Transition planner', skillLevel4Stage: 'Land search · pre-retirement trial', skillLevel4Space: 'Use a long lease or candidate site to test small fruit trees, rest areas, and weekend-stay routines.', skillLevel4Ability: 'Learn land-document checks, total budgeting, drainage, power, water and wastewater planning, maintenance, and what work you can safely manage.', skillLevel4Goal: 'Before buying, verify building, farmland, and development feasibility with the local authority and relevant experts, and retain an emergency reserve.',
      skillLevel5Name: 'Family-retreat steward', skillLevel5Stage: 'A retirement base on your own land', skillLevel5Space: 'Legally establish an eligible farm hut or rural stay shelter with suitable power, water, toilet, and kitchen facilities, alongside a garden, barbecue area, and shaded summer retreat.', skillLevel5Ability: 'Manage permits, safety, construction quality, and cost while building a year-round maintenance system that works even when family is away.', skillLevel5Goal: 'Plant site-appropriate fruit trees about seven years before retirement, shape their canopy and shade, then spend retirement enjoying family and the seasons rather than construction.',
      skillPrincipleTitle: 'Progress principle', skillPrincipleCopy: 'Experience each level for at least one season. Move forward only when time, health, family agreement, and maintenance costs remain sustainable.', skillLegalTitle: 'Always verify', skillLegalCopy: 'Rules for farm huts, rural stay shelters, and utilities vary by land, locality, and time. Before contracting or building, obtain the current requirements in writing from the relevant local authority.',
      calendarTitle: 'Vegetable Growing Calendar', calendarIntro: 'Based on outdoor growing conditions in coastal Ujeong-eup, Hwaseong. Adjust sowing and transplanting dates for sea winds, late frost, and soil temperature.',
      searchPlaceholder: 'Search crops', growPeriod: 'Sowing · transplanting · growing', harvestPeriod: 'Harvest time', categoryHeader: 'Category', allCategories: 'All', cropHeader: 'Ujeong-eup crops', vegetableCategory: 'Vegetable', fruitCategory: 'Fruit', fruitTreeCategory: 'Fruit tree', flowerCategory: 'Flower', treeCategory: 'Tree', specialCategory: 'Specialty crop', sow: 'Sow', plant: 'Plant', harvest: 'Harvest', bloom: 'Bloom',
      glossaryTitle: 'Growing Terms', glossaryIntro: 'Learn what each label in the calendar means.', sowTerm: 'Sowing', sowDefinition: 'Placing seeds directly in the field or in seed trays.', plantTerm: 'Transplanting', plantDefinition: 'Moving established seedlings into their permanent garden bed.', growTerm: 'Growing', growDefinition: 'The period for watering, weeding, feeding, and caring for the crop.', harvestTerm: 'Harvest', harvestDefinition: 'The time to gather the mature, edible parts of the crop.',
      dashboardTitle: 'Your Farm This Month', dashboardIntro: 'See what to sow, transplant, harvest, and record before your next farm weekend.', currentPlan: 'Current farm plan', annualCrops: 'Crops Planned This Year', totalCrops: 'Total', harvestCrops: 'Crops to harvest this month', storedPhotos: 'Farm photos archived', monthlyTasks: 'This Month’s Farm Work', viewCalendar: 'View full calendar →', sowShort: 'Put seeds in the soil', plantShort: 'Move seedlings to the bed', harvestShort: 'Gather mature crops', noTasks: 'No crops scheduled this month.', temperatureGuide: 'Check growing conditions as well as the calendar. Sowing ranges use average soil temperature and transplanting ranges use average air temperature. For harvest, crop maturity and dry weather matter more than a fixed average temperature; also check each crop’s post-harvest storage tip.', sowTemperature: 'Soil', plantTemperature: 'Air', optimalTemperature: 'recommended', harvestCondition: 'Harvest', harvestDryMorning: 'dry, cool morning', harvestMaturity: 'check maturity', storageMethod: 'Post-harvest storage', storageFallback: 'remove damaged parts, keep unwashed, and refrigerate promptly.', quickLinks: 'Farm Management Shortcuts', calendarQuick: 'Review the yearly schedule for every crop.', galleryQuick: 'Record changes around the farm in photos.',
      galleryTitle: 'Four Seasons on Our Farm', galleryIntro: 'Photos are stored by year and category in the leemgs/weekend-farm GitHub repository—not temporary browser storage.',
      retreat: 'Retreat', gardenCategory: 'Garden', barbecue: 'Barbecue', tools: 'Farm Tools', categoryRecord: ' Records', permanentAlbum: 'A permanent album connected to GitHub Pages.', managePhotos: 'Add · edit · delete photos', loading: 'Loading photos from GitHub…', emptyGallery: '<b>No photos yet.</b><br><br>Use Photo Manager to add the first memory.', loadError: 'Could not load the photo list.',
      photoAdmin: 'Photo Manager', adminTitle: 'Manage Photo Repository', connectTitle: '1. Connect to GitHub', connected: 'Connected', connect: 'Connect', disconnect: 'Disconnect',
      tokenHelp: 'Enter a fine-grained token with <b>Contents: Read and write</b> access to this repository. It is kept only in this tab’s <code>sessionStorage</code> and is never committed.',
      manageTitle: '2. Manage Photos', manageHelp: 'Choose a category to list existing photos from every year with edit, rename, and delete actions. New-photo years are detected from EXIF date, filename, then modified date. Editing can replace both the image and its stored filename.',
      autoYear: 'Detect year automatically', choosePhotos: 'Choose photos', saveGithub: 'Save to GitHub',
      perPage: 'Photos per page', byYear: 'By year', previous: 'Previous', next: 'Next', pageOf: 'Page {current} of {total} · {count} photos', openOriginal: 'Open original ↗', photoViewer: 'View photo', cropResultCount: '{count} crops shown', resetFilters: 'Reset filters'
    }
  };

  const readLanguage = () => {
    try { return localStorage.getItem(STORAGE_KEY) === 'en' ? 'en' : 'ko'; } catch (error) { return 'ko'; }
  };
  let language = readLanguage();
  const t = (key, fallback = '') => messages[language]?.[key] || fallback;

  function apply() {
    document.documentElement.lang = language;
    document.querySelectorAll('[data-i18n]').forEach((element) => {
      const fallback = element.dataset.i18nKo || element.innerHTML;
      if (!element.dataset.i18nKo) element.dataset.i18nKo = fallback;
      element.innerHTML = language === 'ko' ? element.dataset.i18nKo : t(element.dataset.i18n, fallback);
    });
    document.querySelectorAll('[data-i18n-placeholder]').forEach((element) => {
      if (!element.dataset.placeholderKo) element.dataset.placeholderKo = element.placeholder;
      element.placeholder = language === 'ko' ? element.dataset.placeholderKo : t(element.dataset.i18nPlaceholder, element.placeholder);
    });
    const skillTableLabels = language === 'en'
      ? [t('skillStageColumn'), t('skillSpaceColumn'), t('skillAbilityColumn'), t('skillGoalColumn')]
      : ['생활 단계', '공간·운영', '쌓아야 할 역량', '다음 단계 준비'];
    document.querySelectorAll('.skill-table:not(.cert-table) tbody tr').forEach((row) => {
      row.querySelectorAll('td').forEach((cell, index) => { cell.dataset.label = skillTableLabels[index]; });
    });
    document.querySelectorAll('.language-toggle button').forEach((button) => {
      button.classList.toggle('active', button.dataset.lang === language);
      button.setAttribute('aria-pressed', String(button.dataset.lang === language));
    });
    if (language === 'en') {
      const titles = {
        '': 'Weekend Farm Retreat', 'index.html': 'Weekend Farm Retreat',
        'dashboard.html': 'Weekend Farm Retreat | Dashboard',
        'calendar.html': 'Weekend Farm Retreat | Calendar',
        'gallery.html': 'Weekend Farm Retreat | Photo Album',
        'certifications.html': 'Weekend Farm Retreat | Certifications',
        'climate.html': 'Weekend Farm Retreat | Climate Crisis',
        'edu-center.html': 'Weekend Farm Retreat | Education Center',
        'farm-shelter.html': 'Weekend Farm Retreat | Farm Shelter',
        'agri-stocks.html': 'Weekend Farm Retreat | Agri Stocks',
        'smart-farm.html': 'Weekend Farm Retreat | Smart Farm'
      };
      const name = location.pathname.split('/').pop() || 'index.html';
      if (titles[name]) document.title = titles[name];
    }
    window.dispatchEvent(new CustomEvent('farm-language-change', { detail: { language } }));
  }

  function setLanguage(next) {
    language = next === 'en' ? 'en' : 'ko';
    try { localStorage.setItem(STORAGE_KEY, language); } catch (error) {}
    try { sessionStorage.setItem('weekend_farm_scroll', String(window.scrollY || 0)); } catch (error) {}
    location.reload();
  }

  function initNavToggle() {
    const toggle = document.querySelector('.nav-toggle');
    const header = toggle && toggle.closest('.site-header');
    if (!toggle || !header) return;
    const setOpen = (open) => {
      header.classList.toggle('nav-open', open);
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open
        ? (language === 'en' ? 'Close menu' : '메뉴 닫기')
        : (language === 'en' ? 'Open menu' : '메뉴 열기'));
    };
    toggle.addEventListener('click', () => setOpen(!header.classList.contains('nav-open')));
    header.querySelectorAll('.links a').forEach((link) => link.addEventListener('click', () => setOpen(false)));
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && header.classList.contains('nav-open')) setOpen(false);
    });
    window.addEventListener('resize', () => { if (window.innerWidth > 1280) setOpen(false); });
  }

  window.FarmI18n = { get language() { return language; }, t, apply, setLanguage };
  document.addEventListener('DOMContentLoaded', () => {
    document.querySelectorAll('.language-toggle button').forEach((button) => button.addEventListener('click', () => setLanguage(button.dataset.lang)));
    initNavToggle();
    apply();
    try {
      const savedScroll = sessionStorage.getItem('weekend_farm_scroll');
      if (savedScroll !== null) {
        sessionStorage.removeItem('weekend_farm_scroll');
        window.scrollTo(0, Number(savedScroll) || 0);
      }
    } catch (error) {}
  });
})();
