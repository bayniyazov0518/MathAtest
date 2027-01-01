import { MANAGE_TEXTS, type ManageTexts } from './manageTexts';
import type { AppLanguage } from './types';
import type { SectionId } from '../attestation/spec2026';
import type { AppSection, DiscussionTopic, MathTopic } from '../types';

export interface TranslationDictionary {
  meta: {
    title: string;
    loading: string;
  };
  nav: Record<AppSection, string>;
  navSub: Record<AppSection, string>;
  topics: Record<MathTopic, string>;
  topicsShort: Record<MathTopic, string>;
  discussionTopics: Record<DiscussionTopic, string>;
  cadence: {
    all: string;
    daily: string;
    weekly: string;
    monthly: string;
    full: string;
    dailyLong: string;
    weeklyLong: string;
    monthlyLong: string;
    fullLong: string;
  };
  readiness: {
    readyFull: string;
    readyShort: string;
    midFull: string;
    midShort: string;
    lowFull: string;
    lowShort: string;
  };
  shell: {
    returnToMathKAA: string;
    methodistRole: string;
    teacherRole: string;
    profileBtn: string;
    signOutBtn: string;
    ecosystemLabel: string;
    modeEmbedded: string;
    modeStandalone: string;
    quickDailyTestBtn: string;
    openMenuAria: string;
    closeMenuAria: string;
    collapseMenuAria: string;
    slogan: string;
    themeLight: string;
    themeDark: string;
    authLoadError: string;
    authSignInError: string;
  };
  welcome: {
    navFeatures: string;
    navTopics: string;
    navWorkflow: string;
    navEcosystem: string;
    signInGoogle: string;
    /** Beside the Google sign, where the full text does not fit. */
    signInShort: string;
    signingIn: string;
    eyebrow: string;
    heroTitle: string;
    heroDesc: string;
    primaryCta: string;
    signingInLong: string;
    googleNote: string;
    statUnlimited: string;
    statTopics: string;
    statThreshold: string;
    bannerAlt: string;
    bannerSubtitle: string;
    bannerCaption: string;
    modulesTitle: string;
    modulesDesc: string;
    features: { index: string; title: string; description: string }[];
    topicsTitle: string;
    topicDetails: [string, string][];
    ecosystemTitle: string;
    ecosystemSteps: { index: string; title: string; description: string }[];
    footerLeft: string;
    footerRight: string;
    footerCredit: string;
  };
  /** The video about the platform on the start page. */
  trailer: { openBtn: string; title: string; closeAria: string; loadError: string };
  /** The announcement of the monthly contest; its date is set in src/config/contest.ts. */
  contest: {
    title: string;
    desc: string;
    dateSoon: string;
    dateLabel: string;
    timeSoon: string;
    startLabel: string;
    timeZone: string;
    prepareBtn: string;
  };
  /** The mode for looking around without signing in. */
  guest: {
    lookAroundBtn: string;
    name: string;
    notice: string;
    noticeDetail: string;
    notSaved: string;
  };
  /** The teachers' group, and the bot's reminders in the profile window. */
  telegram: {
    groupTitle: string;
    groupSub: string;
    groupDesc: string;
    groupBtn: string;
    title: string;
    desc: string;
    connectBtn: string;
    connected: string;
  };
  /** Shown when the site is open inside Telegram's own browser. */
  /** The notice that the site works in trial mode. */
  trial: {
    title: string;
    report: string;
    groupLink: string;
    badge: string;
    closeAria: string;
  };
  inApp: {
    title: string;
    detail: string;
    copyBtn: string;
    copied: string;
  };
  dashboard: {
    methodistSub: string;
    teacherSub: string;
    hello: string;
    methodistDesc: string;
    teacherDesc: string;
    addSchoolLink: string;
    seedTitle: string;
    seedDesc: string;
    seedBtn: string;
    seedingBtn: string;
    kpiTeachers: string;
    unlimitedTag: string;
    readyLabel: string;
    kpiAvgCohort: string;
    threshold70: string;
    targetReached: string;
    targetRemaining: string;
    kpiTodayTests: string;
    todayTag: string;
    totalDbResults: string;
    kpiWeakestCohort: string;
    avgAccuracy: string;
    extraLessonRec: string;
    kpiMyAvg: string;
    bestScore: string;
    kpiMyRank: string;
    weeklyPoints: string;
    kpiTestsDone: string;
    testsUnit: string;
    streakDays: string;
    daysUnit: string;
    kpiWeakTopic: string;
    practiceTopicLink: string;
    trendTitle: string;
    trendSubMethodist: string;
    trendSubTeacher: string;
    fullAnalyticsLink: string;
    tooltipAvgScore: string;
    thresholdLine: string;
    noDailyTitle: string;
    noDailyDesc: string;
    startFirstTestBtn: string;
    attentionTitle: string;
    attentionDesc: string;
    leaderboardLink: string;
    noSchool: string;
    weakShort: string;
    allAbove65: string;
    noTeachersYet: string;
    teachersJoinHint: string;
    topicMasteryTitle: string;
    topicMasteryDesc: string;
    recommendedTitle: string;
    allTestsLink: string;
    questionsUnit: string;
    minUnit: string;
    startTestBtn: string;
  };
  tests: {
    title: string;
    subtitle: string;
    filterTopicAria: string;
    allTopics: string;
    builtInSource: string;
    methodistSource: string;
    mixedTopic: string;
    startBtn: string;
    emptyFilter: string;
    clearFilters: string;
    exitTest: string;
    answeredLabel: string;
    finishTestBtn: string;
    savingBtn: string;
    flaggedTitle: string;
    questionWord: string;
    flaggedBtn: string;
    flagLaterBtn: string;
    prevBtn: string;
    nextBtn: string;
    seeResultBtn: string;
    calculatingBtn: string;
    reviewCompleted: string;
    reviewTitle: string;
    retryBtn: string;
    backToListBtn: string;
    totalScoreLabel: string;
    correctAnswersLabel: string;
    wrongPrefix: string;
    timeSpentLabel: string;
    timeLimitPrefix: string;
    ratingPointsLabel: string;
    ratingAddedDesc: string;
    topicBreakdownTitle: string;
    questionsSolutionsTitle: string;
    correctTag: string;
    wrongTag: string;
    askInDiscussionBtn: string;
    solutionPrefix: string;
    stepsBtn: string;
    nextStepBtn: string;
    allStepsBtn: string;
    stepLabel: (step: number, total: number) => string;
    answerPrefix: string;
    discussionTopicSuffix: string;
    discussionBodyTemplate: (testTitle: string, prompt: string, correctOpt: string) => string;
  };
  diagnostic: {
    title: string;
    cardDesc: string;
    draftBadge: string;
    draftNote: string;
    freeNote: string;
    startBtn: string;
    resumeBtn: string;
    openResultBtn: string;
    retakeBtn: string;
    lastResult: string;
    loading: string;
    loadError: string;
    retryLoadBtn: string;
    matchHint: string;
    orderHint: string;
    optionsLabel: string;
    confirmTitle: string;
    unanswered: (count: number) => string;
    confirmBtn: string;
    continueBtn: string;
    timeUp: string;
    startHere: string;
    startWhy: (points: number) => string;
    allCorrect: string;
    nextSections: string;
    pointsUnit: string;
    sectionsTitle: string;
    practiceBtn: string;
    saving: string;
    saved: string;
    saveError: string;
    saveRetryBtn: string;
    blankTag: string;
    yourAnswer: string;
    correctOrder: string;
    sections: Record<SectionId, string>;
  };
  practice: {
    title: string;
    cardDesc: string;
    openBtn: string;
    subtitle: string;
    draftNote: string;
    noDiagnostic: string;
    diagnosticBtn: string;
    fromDiagnostic: string;
    task: (stage: number) => string;
    questions: (count: number) => string;
    done: string;
    locked: (previous: number) => string;
    sectionProgress: (done: number, total: number) => string;
    starsCount: (stars: number) => string;
    starsHint: string;
    firstStar: string;
    notReady: string;
    loadProgressError: string;
    needed: (needed: number, total: number) => string;
    finishBtn: string;
    passedTitle: (stage: number) => string;
    passedNext: (next: number) => string;
    passedLast: string;
    againTitle: string;
    againText: (correct: number, needed: number, total: number) => string;
    nextBtn: string;
    repeatBtn: string;
    backBtn: string;
    saveError: string;
  };
  /** How long each question took, on the result pages. */
  timing: {
    title: string;
    slowest: (numbers: string) => string;
    allWithin: (norm: string) => string;
    hint: (norm: string) => string;
    showAll: (count: number) => string;
    tipTitle: string;
  };
  adaptive: {
    title: string;
    cardDesc: string;
    openBtn: string;
    subtitle: (count: number) => string;
    savedHere: string;
    levels: Record<'easy' | 'medium' | 'hard', string>;
    points: (count: number) => string;
    best: (points: number, level: string) => string;
    notTried: string;
    checkBtn: string;
    right: (points: number) => string;
    wrong: string;
    nextHarder: string;
    nextEasier: string;
    nextSame: string;
    pointsLabel: string;
    levelLabel: string;
    pathLabel: string;
    pathHint: string;
    resultTitle: string;
    againBtn: string;
    backBtn: string;
  };
  analytics: {
    title: string;
    subtitle: string;
    selectTeacherAria: string;
    allTeachersOption: string;
    exportCsvBtn: string;
    csvHeaders: string[];
    kpiCompleted: string;
    kpiAvg: string;
    kpiPassed70: string;
    kpiAvgTime: string;
    chartDailyTitle: string;
    chartWeeklyTitle: string;
    chartTopicsTitle: string;
    chartSubtitle: string;
    tabDaily: string;
    tabWeekly: string;
    tabTopics: string;
    tooltipMastery: string;
    ledgerTitle: string;
    ledgerSub: string;
    colDate: string;
    colTeacher: string;
    colTest: string;
    colType: string;
    colCorrect: string;
    colTime: string;
    colResult: string;
    emptyLedger: string;
  };
  leaderboard: {
    title: (count: number) => string;
    subtitle: string;
    cardReady: string;
    cardMid: string;
    cardLow: string;
    teacherUnit: string;
    sortWeekly: string;
    sortAvg: string;
    sortTests: string;
    filterSchoolAria: string;
    allSchools: (count: number) => string;
    searchPlaceholder: string;
    colRank: string;
    podiumTitle: string;
    place: (place: number) => string;
    colTeacher: string;
    colWeakest: string;
    colTests: string;
    colAvg: string;
    colPoints: string;
    colStatus: string;
    youTag: string;
    methodistTag: string;
    noResults: string;
    showingCount: (shown: number, total: number) => string;
    loadMore: (count: number) => string;
  };
  discussions: {
    title: string;
    subtitle: string;
    closeComposer: string;
    newThreadBtn: string;
    composerTitle: string;
    topicTitleLabel: string;
    topicTitlePlaceholder: string;
    categoryLabel: string;
    bodyLabel: string;
    bodyPlaceholder: string;
    formulaPreview: string;
    validationError: string;
    cancelBtn: string;
    publishingBtn: string;
    publishBtn: string;
    allFilter: string;
    searchPlaceholder: string;
    pinnedAria: string;
    resolvedAria: string;
    repliesUnit: string;
    emptyListTitle: string;
    emptyListDesc: string;
    unpinBtn: string;
    pinBtn: string;
    markResolvedBtn: string;
    deleteBtn: string;
    resolvedNotice: string;
    repliesHeading: (count: number) => string;
    verifiedBadge: string;
    unverifyBtn: string;
    verifyBtn: string;
    noRepliesYet: string;
    replyPlaceholder: string;
    sendBtn: string;
    selectThreadHint: string;
    nowLabel: string;
  };
  manage: ManageTexts;
  methodist: {
    title: string;
    subtitle: string;
    builderTitle: string;
    builderDesc: string;
    testTitleLabel: string;
    testTitlePlaceholder: string;
    typeLabel: string;
    durationLabel: string;
    descLabel: string;
    descPlaceholder: string;
    mainTopicLabel: string;
    mixedOption: string;
    customQHeading: (count: number) => string;
    qPromptPlaceholder: string;
    optPlaceholders: [string, string, string, string];
    correctLabels: [string, string, string, string];
    explanationPlaceholder: string;
    addQBtn: string;
    bankHeading: (count: number) => string;
    bankLoadError: string;
    totalQCount: (count: number) => string;
    errFillQuestion: string;
    errTitleLen: string;
    errNeedQuestion: string;
    publishedSuccess: string;
    defaultDesc: string;
    defaultExplanation: string;
    publishingBtn: string;
    publishTestBtn: string;
    publishedTestsTitle: (count: number) => string;
    noPublishedTests: string;
    matrixTitle: (count: number) => string;
    matrixSub: string;
    colTeacher: string;
    colAvg: string;
    emptyMatrix: string;
  };
  adminTools: {
    title: string;
    desc: string;
    howToAdd: string;
    searchLabel: string;
    noneFound: string;
    mainBadge: string;
    adminBadge: string;
    stats: (tests: number, avg: number, points: number) => string;
    makeAdminBtn: string;
    removeAdminBtn: string;
    resetBtn: string;
    emailLabel: string;
    emailLoading: string;
    noEmail: string;
    makeTitle: string;
    makeDesc: string;
    removeTitle: string;
    removeDesc: string;
    resetTitle: string;
    resetDesc: string;
    resetConfirm: string;
    deleteBtn: string;
    deleteTitle: string;
    deleteDesc: string;
    deleteConfirm: string;
    deleteDone: (name: string) => string;
    working: string;
    failed: string;
    made: (name: string) => string;
    removed: (name: string) => string;
    resetDone: (name: string) => string;
  };
  profileModal: {
    title: string;
    closeAria: string;
    desc: string;
    nameLabel: string;
    namePlaceholder: string;
    schoolLabel: string;
    schoolPlaceholder: string;
    nameError: string;
    saveError: string;
    cancelBtn: string;
    savingBtn: string;
    saveBtn: string;
  };
  errorBoundary: {
    title: string;
    fallbackMsg: string;
    dbErrorPrefix: string;
    reloadBtn: string;
  };
}

export const TRANSLATIONS: Record<AppLanguage, TranslationDictionary> = {
  kaa: {
    meta: {
      title: 'KAAAtest — MathKAA Atestaciya Platforması',
      loading: 'KAAAtest júklenbekte...',
    },
    nav: {
      dashboard: 'Bas bet',
      tests: 'Atestaciya testleri',
      analytics: 'Progres analizi',
      leaderboard: 'Reyting',
      discussions: 'Pikir almasıw',
      methodist: 'Metodist paneli',
    },
    navSub: {
      dashboard: 'Jeke kabinet',
      tests: 'Kúnlik, háptelik hám tolıq',
      analytics: 'Kúnlik hám háptelik ósiw',
      leaderboard: 'Qatnasıwshılar dizimi',
      discussions: 'Soraw hám juwaplar',
      methodist: 'Test dúziw hám baqlaw',
    },
    topics: {
      algebra: 'Algebra hám teńlemeler',
      analysis: 'Funkciyalar hám analiz',
      geometry: 'Planimetriya',
      stereometry: 'Stereometriya',
      trigonometry: 'Trigonometriya',
      methodology: 'Metodika hám pedagogika',
    },
    topicsShort: {
      algebra: 'Algebra',
      analysis: 'Analiz',
      geometry: 'Planimetriya',
      stereometry: 'Stereometriya',
      trigonometry: 'Trigonometriya',
      methodology: 'Metodika',
    },
    discussionTopics: {
      algebra: 'Algebra hám teńlemeler',
      analysis: 'Funkciyalar hám analiz',
      geometry: 'Planimetriya',
      stereometry: 'Stereometriya',
      trigonometry: 'Trigonometriya',
      methodology: 'Metodika hám pedagogika',
      general: 'Ulıwma pikirler',
    },
    cadence: {
      all: 'Barlıǵı',
      daily: 'Kúnlik',
      weekly: 'Háptelik',
      monthly: 'Aylıq jarıs',
      full: 'Tolıq sınaw',
      dailyLong: 'Kúnlik sınaw',
      weeklyLong: 'Háptelik bahalaw',
      monthlyLong: 'Aylıq jarıs',
      fullLong: 'Tolıq sınaw',
    },
    readiness: {
      readyFull: 'Atestaciyaǵa tayar (≥70%)',
      readyShort: 'Tayar',
      midFull: 'Ósiwde — bekkemlew kerek',
      midShort: 'Ósiwde',
      lowFull: 'Qosımsha tayarlıq usınıladı',
      lowShort: 'Tayarlıqta',
    },
    shell: {
      returnToMathKAA: 'MathKAA bas betine qaytıw',
      methodistRole: 'Matematika metodisti',
      teacherRole: 'Matematika muǵallimi',
      profileBtn: 'Profil',
      signOutBtn: 'Shıǵıw',
      ecosystemLabel: 'MathKAA ekosisteması',
      modeEmbedded: 'Biriktirilgen',
      modeStandalone: 'Bólek rejim',
      quickDailyTestBtn: 'Kúnlik test baslaw',
      openMenuAria: 'Menyudı ashıw',
      closeMenuAria: 'Menyudı jabıw',
      collapseMenuAria: 'Menyudı qısıw yamasa keńeytiw',
      slogan: 'Atestaciyaǵa tayarlıq',
      themeLight: 'Jaqtı tema',
      themeDark: 'Qarańǵı tema',
      authLoadError: 'Profil maǵlıwmatların júklewde qátelik júz berdi.',
      authSignInError: 'Google arqalı kiriwde qátelik júz berdi. Qayta urınıp kóriń.',
    },
    trailer: {
      openBtn: 'Platforma menen tanısıw',
      title: 'KAAAtest platforması haqqında',
      closeAria: 'Videonı jabıw',
      loadError: 'Video júklenbedi. Internetti tekserip, qaytadan ashıp kóriń.',
    },
    welcome: {
      navFeatures: 'Imkaniyatlar',
      navTopics: 'Pán bólimleri',
      navWorkflow: 'Tayarlıq tártibi',
      navEcosystem: 'MathKAA ekosisteması',
      signInGoogle: 'Google arqalı kiriw',
      signInShort: 'Kiriw',
      signingIn: 'Kiriwde...',
      eyebrow: 'MathKAA ekosisteması · Matematika muǵallimleri ushın atestaciya orayı',
      heroTitle: 'KAAAtest — matematika atestaciyasına sistemalı tayarlıq platforması',
      heroDesc:
        'Barlıq matematika muǵallimleri ushın sheklewsiz ashıq tayarlıq maydanı. Kúnlik qısqa shınıǵıwlar, háptelik baqlaw testleri, bekkemletuǵın temalar diagnostikası hám ulıwma reyting bir orında jámlesken.',
      primaryCta: 'KAAAtestke kiriw',
      signingInLong: 'Kiriw ámelge asırılmaqta...',
      googleNote: 'Google akkauntı arqalı tez qosılıw',
      statUnlimited: 'Qatnasıwshılar sanı sheksiz',
      statTopics: 'Atestaciya pán bólimi',
      statThreshold: 'Maqsetli ótiw shegarası',
      bannerAlt: 'Matematikalıq belgiler menen ósip baratuǵın grafik',
      bannerSubtitle: 'MathKAA · KAAAtest moduli',
      bannerCaption: 'Hár kúni 10 minutlıq shınıǵıw + háptelik baqlaw testi arqalı turaqlı ósiw.',
      modulesTitle: 'KAAAtest platformasınıń tiykarǵı bólimleri',
      modulesDesc: 'Metodist baqlawı hám muǵallimlerdiń óz betinshe tayarlıǵı ushın bir pútin sistema.',
      features: [
        {
          index: '01',
          title: 'Atestaciya testleri',
          description:
            'Algebra, analiz, planimetriya, stereometriya, trigonometriya hám metodika boyınsha kúnlik, háptelik hám tolıq sınaw testleri.',
        },
        {
          index: '02',
          title: 'Kúnlik hám háptelik analiz',
          description:
            'Hár bir muǵallimniń dinamikası, 70% atestaciya shegarasına jaqınlasıwı hám bekkemlew kerek bolǵan temaları boyınsha anıq grafikler.',
        },
        {
          index: '03',
          title: 'Ashıq ulıwma reyting',
          description:
            'Qatnasıwshılar sanına sheklewsiz — barlıq matematika muǵallimleriniń háptelik aktivligi hám ortasha ballı boyınsha reyting.',
        },
        {
          index: '04',
          title: 'Óz ara pikir almasıw',
          description:
            'Qıyın atestaciya esapların birgelikte talqılaw, sheshim usılların bólisiw hám metodist tastıyıqlaǵan juwaplardı alıw.',
        },
      ],
      topicsTitle: 'Qamtılǵan atestaciya bólimleri',
      topicDetails: [
        ['01. Algebra hám teńlemeler', 'Logarifm, kórsetkishli, irracional teńlemeler, progressiyalar'],
        ['02. Funkciyalar hám analiz', 'Limit, tuwındı, urınba, ekstremumlar hám anıq integral'],
        ['03. Planimetriya', 'Úshmúyeshlik, sheńber, trapeciya, vektorlar hám maydanlar'],
        ['04. Stereometriya', 'Kub, prizma, piramida, konus, cilindr hám shar kólemleri'],
        ['05. Trigonometriya', 'Trigonometriyalıq teńlikler, teńlemeler hám keri funkciyalar'],
        ['06. Metodika hám pedagogika', 'Blum taksonomiyası, PISA sawatlılıǵı hám formativ bahalaw'],
      ],
      ecosystemTitle: 'MathKAA ekosisteması menen baylanıs',
      ecosystemSteps: [
        {
          index: '01',
          title: 'Bólek platforma sıpatında tolıq jumıs',
          description:
            'Házirshe KAAAtest óz aldına platforma retinde islep turadı — barlıq rayon hám mekteplerden sheksiz muǵallimler qosıla aladı.',
        },
        {
          index: '02',
          title: 'MathKAA platformasına biriktiriwge tayar arxitektura',
          description:
            'KAAAtest modulli komponent hám ortaq dizayn ózgeriwshileri menen qurılǵan — keyinsheli MathKAA platformasınıń /atestaciya bólimi sıpatında ańsat qosıladı.',
        },
        {
          index: '03',
          title: 'Metodist baqlawı hám CSV esabatlar',
          description:
            'Metodist jańa kúnlik hám háptelik testler qosadı, mektepler kesiminde analiz júrgizedi hám nátiyjelerdi CSV formatında júklep aladı.',
        },
      ],
      footerLeft: 'KAAAtest — MathKAA ekosisteması atestaciya moduli',
      footerRight: 'Matematika muǵallimleri ushın',
      footerCredit: 'Islegen: Abdikadir',
    },
    contest: {
      title: 'Aylıq matematika jarısı',
      desc: 'Hár aydıń juwmaǵında matematika muǵallimleri ushın jarıs ótkeriledi. Barlıq muǵallimlerdi qatnasıwǵa shaqıramız!',
      dateSoon: 'Sánesi hám waqtı usı jerde daǵazalanadı.',
      dateLabel: 'Sánesi:',
      timeSoon: 'Waqtı usı jerde daǵazalanadı.',
      startLabel: 'Baslanıwı:',
      timeZone: '(Tashkent waqtı)',
      prepareBtn: 'Jarısqa tayarlanıw',
    },
    guest: {
      lookAroundBtn: 'Kirmesten kórip shıǵıw',
      name: 'Miyman',
      notice: 'Siz kirmesten kórip atırsız: nátiyjeler saqlanbaydı.',
      noticeDetail: 'Testler menen sheshimler ashıq. Bet jabılsa yamasa jańalansa, juwaplarıńız óshedi.',
      notSaved: 'Siz kirmesten kórip atırsız, sonlıqtan nátiyje saqlanbadı.',
    },
    telegram: {
      groupTitle: 'Telegram gruppamız',
      groupSub: 'Muǵallimler menen sóylesiw',
      groupDesc:
        'Basqa muǵallimler menen pikir almasıń, soraw beriń hám jańalıqlardan birinshi bolıp xabardar bolıń.',
      groupBtn: 'Gruppaǵa ótiw',
      title: 'Telegram eskertiwi',
      desc: 'Bir neshe kún kirmeseńiz, bot jeke xabar jiberedi. Onı qálegen waqıtta óshiriwge boladı.',
      connectBtn: 'Telegram eskertiwin qosıw',
      connected: 'Telegram eskertiwi qosılǵan. Óshiriw ushın botqa /toqtat dep jazıń.',
    },
    trial: {
      title: 'Sayt sınaw rejiminde islep tur.',
      report: 'Qáte kórseńiz, bizge jazıń:',
      groupLink: 'Telegram gruppa',
      badge: 'Sınaw',
      closeAria: 'Jabıw',
    },
    inApp: {
      title: 'Sayt Telegram ishinde ashıldı.',
      detail:
        'Google kirgizbese, Telegram menyusınan (⋮ yamasa ⋯) brauzerde ashıwdı tańlań yamasa siltemeni kóshirip, brauzerge qoyıń.',
      copyBtn: 'Siltemeni kóshiriw',
      copied: 'Kóshirildi',
    },
    dashboard: {
      methodistSub: 'KAAAtest metodist basqarıwı · MathKAA ekosisteması',
      teacherSub: 'KAAAtest muǵallim jeke kabineti',
      hello: 'Salam',
      methodistDesc: 'Barlıq muǵallimlerdiń kúnlik belsendiligin hám bekkemlew kerek bolǵan temalardı baqlań.',
      teacherDesc: 'Kúnlik qısqa testler hám háptelik sınawlar arqalı 70% atestaciya shegarasınan ótiń.',
      addSchoolLink: 'Mektep atın qosıw →',
      seedTitle: 'Baslanǵısh úlgi maǵlıwmatlardı hám 1-hápte diagnostika testin júklew',
      seedDesc:
        'Platformanı dárhal sınap kóriw ushın 5 úlgi muǵallim, 1 háptelik test hám 2 talqılaw temasın bazaǵa qosıwıńız múmkin.',
      seedBtn: 'Úlgi maǵlıwmatlardı qosıw',
      seedingBtn: 'Júklenbekte...',
      kpiTeachers: 'Qosılǵan muǵallimler',
      unlimitedTag: 'sheklewsiz',
      readyLabel: 'Tayar (≥70%):',
      kpiAvgCohort: 'Ulıwma ortasha ball',
      threshold70: 'shegara 70%',
      targetReached: 'Maqsetli kórsetkishke jetildi',
      targetRemaining: 'Maqsetke qaldı:',
      kpiTodayTests: 'Búgingi tapsırılǵan testler',
      todayTag: 'búgin',
      totalDbResults: 'Jámi bazadaǵı nátiyjeler:',
      kpiWeakestCohort: 'Bekkemlew kerek bólim (ulıwma)',
      avgAccuracy: 'Ortasha durıslıq:',
      extraLessonRec: 'Qosımsha sabaq usınıladı',
      kpiMyAvg: 'Ortasha nátiyje',
      bestScore: 'eń joqarı:',
      kpiMyRank: 'Reytingtegi ornıńız',
      weeklyPoints: 'Háptelik ball:',
      kpiTestsDone: 'Islengen testler',
      testsUnit: 'test',
      streakDays: 'Kúnlik izbe-izlik:',
      daysUnit: 'kún',
      kpiWeakTopic: 'Kúsheytiw kerek bólim',
      practiceTopicLink: 'Usı bólimnen test islew',
      trendTitle: 'Sońǵı 7 kúnlik progres dinamikası',
      trendSubMethodist: 'Barlıq muǵallimlerdiń kúnlik ortasha ballı (%)',
      trendSubTeacher: 'Siziń kúnlik test nátiyjelerińiz (%)',
      fullAnalyticsLink: 'Tolıq analiz →',
      tooltipAvgScore: 'Ortasha ball',
      thresholdLine: '70% shegara',
      noDailyTitle: 'Házirshe kúnlik test nátiyjeleri joq',
      noDailyDesc: 'Birinshi kúnlik testti tapsırǵannan keyin grafik avtomatikalıq túrde tolıp baradı.',
      startFirstTestBtn: 'Birinshi testti baslaw',
      attentionTitle: 'Qollap-quwatlaw usınılatuǵın muǵallimler',
      attentionDesc: 'Qosımsha sabaq hám másláhát paydalı bolatuǵın qatnasıwshılar',
      leaderboardLink: 'Reyting →',
      noSchool: 'Mektep kórsetilmegen',
      weakShort: 'Bekkemlew ushın:',
      allAbove65: 'Barlıq muǵallimler tayarlıqta jaqsı alǵa ilgerilemekte',
      noTeachersYet: 'Házirshe muǵallimler qosılmaǵan',
      teachersJoinHint: 'Muǵallimler Google arqalı kirip test islegende bul jerde kórinip turadı.',
      topicMasteryTitle: 'Bólimler boyınsha ózlestiriw',
      topicMasteryDesc: 'Hár bir matematika bólimindegi durıs juwaplar úlesi',
      recommendedTitle: 'Usınılǵan atestaciya testleri',
      allTestsLink: 'Barlıq testler',
      questionsUnit: 'soraw',
      minUnit: 'min',
      startTestBtn: 'Testti baslaw',
    },
    tests: {
      title: 'Atestaciya testleri',
      subtitle: 'Kúnlik qısqa shınıǵıwlar, háptelik baqlaw testleri hám 6 tiykarǵı bólim boyınsha sınawlar.',
      filterTopicAria: 'Bólim boyınsha filtrlew',
      allTopics: 'Barlıq bólimler',
      builtInSource: 'Tiykarǵı baza',
      methodistSource: 'Metodist testi',
      mixedTopic: 'Aralas',
      startBtn: 'Baslaw',
      emptyFilter: 'Tańlanǵan filtr boyınsha test tabılmadı',
      clearFilters: 'Filtrlerdi tazalaw',
      exitTest: 'Testten shıǵıw',
      answeredLabel: 'Juwap berildi',
      finishTestBtn: 'Testti juwmaqlaw',
      savingBtn: 'Saqlanbaqta...',
      flaggedTitle: 'Belgilep qoyılǵan',
      questionWord: 'Soraw',
      flaggedBtn: 'Belgilengen',
      flagLaterBtn: 'Keyinirek tekseriw',
      prevBtn: 'Aldınǵı',
      nextBtn: 'Keyingi soraw',
      seeResultBtn: 'Nátiyjeni kóriw',
      calculatingBtn: 'Esaplanbaqta...',
      reviewCompleted: 'Test juwmaqlandı',
      reviewTitle: 'Nátiyje hám qáteler analizi',
      retryBtn: 'Qayta tapsırıw',
      backToListBtn: 'Testler dizimine qaytıw',
      totalScoreLabel: 'Ulıwma ball',
      correctAnswersLabel: 'Durıs juwaplar',
      wrongPrefix: 'Qáte:',
      timeSpentLabel: 'Sarplanǵan waqıt',
      timeLimitPrefix: 'Limit:',
      ratingPointsLabel: 'Reyting ballı',
      ratingAddedDesc: 'Háptelik reytingke qosıldı',
      topicBreakdownTitle: 'Bólimler boyınsha kórsetkish',
      questionsSolutionsTitle: 'Sorawlar hám tolıq sheshimler',
      correctTag: 'Durıs juwap',
      wrongTag: 'Qáte juwap',
      askInDiscussionBtn: 'Pikir almasıwda soraw',
      solutionPrefix: 'Sheshimi:',
      stepsBtn: 'Qádemlep kóriw',
      nextStepBtn: 'Keyingi qádem',
      allStepsBtn: 'Barlıq qádemler',
      stepLabel: (n, total) => `${n}/${total}-qádem`,
      answerPrefix: 'Juwabı:',
      discussionTopicSuffix: 'Soraw boyınsha talqılaw',
      discussionBodyTemplate: (testTitle, prompt, correctOpt) =>
        `Test: ${testTitle}\n\nSoraw: ${prompt}\n\nDurıs juwap: ${correctOpt}\n\nUsı máseleniń basqa ańsatıraq sheshiw jolı bar ma?`,
    },
    diagnostic: {
      title: 'Diagnostika testi',
      cardDesc: '2026-jılǵı specifikaciya boyınsha 13 bólimnen 50 soraw. Sońında tayarlıqtı qaysı bólimnen baslaw qolaylı ekenin kórsetedi.',
      draftBadge: 'Sınaw nusqası',
      draftNote: 'Bul testtiń sınaw nusqası: sorawlardı metodist ele tastıyıqlaǵan joq.',
      freeNote: 'Nátiyje reytingke hám ortasha ballǵa qosılmaydı.',
      startBtn: 'Testti baslaw',
      resumeBtn: 'Dawam etiw',
      openResultBtn: 'Nátiyjeni kóriw',
      retakeBtn: 'Qayta tapsırıw',
      lastResult: 'Sońǵı nátiyje:',
      loading: 'Sorawlar júklenbekte...',
      loadError: 'Sorawlardı júklew múmkin bolmadı. Internetti tekserip, qayta kóriń.',
      retryLoadBtn: 'Qayta júklew',
      matchHint: 'Hár bir qatar ushın sáykes variant háribin tańlań. Bir variant artıq.',
      orderHint: 'Qádemlerdi durıs izbe-izlikte basıń. Qayta bassańız, qádem dizimnen shıǵadı.',
      optionsLabel: 'Variantlar',
      confirmTitle: 'Testti juwmaqlaysız ba?',
      unanswered: (n) => (n > 0 ? `${n} sorawǵa juwap berilmegen.` : 'Barlıq sorawǵa juwap berildi.'),
      confirmBtn: 'Juwmaqlaw',
      continueBtn: 'Testke qaytıw',
      timeUp: '120 minut tamamlandı, test ózi juwmaqlandı. Berilgen juwaplar esapqa alındı.',
      startHere: 'Usı bólimnen baslań',
      startWhy: (n) => `Bul bólimde jáne ${n} ball jıynawǵa boladı.`,
      allCorrect: 'Barlıq bólimdegi sorawlarǵa durıs juwap berdińiz.',
      nextSections: 'Keyin:',
      pointsUnit: 'ball',
      sectionsTitle: 'Bólimler boyınsha nátiyje',
      practiceBtn: 'Tapsırmalarǵa ótiw',
      saving: 'Nátiyje saqlanbaqta...',
      saved: 'Nátiyje saqlandı.',
      saveError: 'Nátiyje ele saqlanbadı, ol usı brauzerde turıptı.',
      saveRetryBtn: 'Qayta saqlaw',
      blankTag: 'Juwap berilmegen',
      yourAnswer: 'Sizdiń juwabıńız:',
      correctOrder: 'Durıs izbe-izlik:',
      sections: {
        numbers: 'Sanlar',
        expressions: 'Ańlatpalar',
        progressions: 'Progressiyalar',
        equations: 'Teńleme hám teńsizlikler',
        combinatorics: 'Kombinatorika',
        probability: 'Itimallıq',
        binomial: 'Nyuton binomı',
        analysis: 'Limit, tuwındı, integral',
        planimetry: 'Planimetriya',
        stereometry: 'Stereometriya hám vektorlar',
        standards: 'Kásiplik standart',
        pedagogy: 'Ulıwma pedagogika',
        method: 'Matematika oqıtıw metodikası',
      },
    },
    practice: {
      title: 'Izbe-iz tapsırmalar',
      cardDesc: 'Hár bólimde ańsattan quramalıǵa qaray 5 tapsırma bar: birin orınlasańız, keyingisi ashıladı. Qayta tapsırıw sheklenbegen.',
      openBtn: 'Tapsırmalardı ashıw',
      subtitle: 'Hár bólimde 5 tapsırma, hár tapsırmada 5 soraw bar. Birinshi tapsırma ashıq, keyingisi aldıńǵısında keminde 4 durıs juwap bergennen keyin ashıladı. Qayta tapsırıw sheklenbegen.',
      draftNote: 'Bul sınaw nusqası: sorawlardı metodist ele tastıyıqlaǵan joq.',
      noDiagnostic: 'Diagnostika testin tapsırsańız, bólimler sizge qolaylı tártipte turadı. Onsız da qálegen bólimnen baslawǵa boladı.',
      diagnosticBtn: 'Diagnostikaǵa ótiw',
      fromDiagnostic: 'Bólimler diagnostika nátiyjeńiz boyınsha tártiplengen.',
      task: (n) => `${n}-tapsırma`,
      questions: (n) => `${n} soraw`,
      done: 'Orınlandı',
      locked: (n) => `${n}-tapsırmadan keyin ashıladı`,
      sectionProgress: (done, total) => `${done}/${total} orınlandı`,
      starsCount: (n) => `${n} juldızsha jıynadıńız`,
      starsHint: 'Hár orınlanǵan tapsırma ushın bir juldızsha beriledi',
      firstStar: 'Birinshi juldızshańızdı alıń',
      notReady: 'Bul bólimlerge tapsırmalar ele qosılmaǵan:',
      loadProgressError: 'Saqlanǵan nátiyjelerdi júklew múmkin bolmadı. Házir tek usı brauzerdegi nátiyjeler kórinip tur.',
      needed: (need, total) => `Orınlaw ushın ${total} sorawdan ${need} durıs juwap kerek`,
      finishBtn: 'Tekseriw',
      passedTitle: (n) => `${n}-tapsırma orınlandı`,
      passedNext: (n) => `${n}-tapsırma ashıldı.`,
      passedLast: 'Bul bólimdegi barlıq tapsırmalar orınlandı.',
      againTitle: 'Jáne bir márte kóriń',
      againText: (c, need, total) => `Durıs juwaplar: ${c}/${total}. Keyingisi ushın ${need} durıs juwap kerek. Tómendegi sheshimlerdi kórip, qayta tapsırıń.`,
      nextBtn: 'Keyingi tapsırma',
      repeatBtn: 'Qayta tapsırıw',
      backBtn: 'Tapsırmalar dizimi',
      saveError: 'Nátiyje bazaǵa ele saqlanbadı, ol usı brauzerde turıptı.',
    },
    timing: {
      title: 'Waqıt analizi',
      slowest: (n) => `Eń kóp waqıt ketken soraw: ${n}.`,
      allWithin: (norm) => `Hár sorawǵa ${norm} waqıttan aspadı.`,
      hint: (norm) => `Attestaciyada bir sorawǵa ortasha ${norm} waqıt tuwrı keledi, sızıqtaǵı belgi sonı kórsetedi. Qatardı bassańız, sorawdıń sheshimi ashıladı.`,
      showAll: (n) => `Barlıq ${n} sorawdıń waqtı`,
      tipTitle: 'Tezirek jolı',
    },
    adaptive: {
      title: 'Maslasıwshı shınıǵıw',
      cardDesc: 'Sorawlar sizdiń dárejeńizge maslasadı: durıs juwaptan keyin qıyınıraq, qáte juwaptan keyin ańsatıraq soraw beriledi.',
      openBtn: 'Shınıǵıwdı ashıw',
      subtitle: (n) => `Bólimdi tańlań: ${n} soraw beriledi, birinshisi ańsat. Soraw qansha qıyın bolsa, balı sonsha kóp.`,
      savedHere: 'Eń jaqsı nátiyjeńiz tek usı brauzerde saqlanadı.',
      levels: { easy: 'Ańsat', medium: 'Orta', hard: 'Qıyın' },
      points: (n) => `${n} ball`,
      best: (n, level) => `Eń jaqsı nátiyje: ${n} ball, dáreje: ${level.toLowerCase()}`,
      notTried: 'Ele islenbegen',
      checkBtn: 'Juwap beriw',
      right: (n) => `Durıs! +${n} ball`,
      wrong: 'Juwap qáte',
      nextHarder: 'Keyingi soraw qıyınıraq boladı.',
      nextEasier: 'Keyingi soraw ańsatıraq boladı.',
      nextSame: 'Keyingi soraw usı dárejede boladı.',
      pointsLabel: 'Ball',
      levelLabel: 'Jetken dárejeńiz',
      pathLabel: 'Sorawlardıń dárejesi',
      pathHint: 'Baǵana qansha biyik bolsa, soraw sonsha qıyın. Jasıl: durıs juwap, qızıl: qáte juwap.',
      resultTitle: 'Shınıǵıw juwmaqlandı',
      againBtn: 'Jáne shınıǵıw',
      backBtn: 'Bólimler dizimi',
    },
    analytics: {
      title: 'Kúnlik hám háptelik progres analizi',
      subtitle: 'Dinamikanı kúnler, hápteler hám matematika bólimleri kesiminde baqlaw.',
      selectTeacherAria: 'Muǵallimdi tańlaw',
      allTeachersOption: 'Barlıq muǵallimler (ulıwma)',
      exportCsvBtn: 'CSV júklep alıw',
      csvHeaders: ['Sáne', 'Muǵallim', 'Test atı', 'Turi', 'Ball (%)', 'Durıs/Jámi', 'Waqıt (sek)'],
      kpiCompleted: 'Tapsırılǵan testler',
      kpiAvg: 'Ortasha nátiyje',
      kpiPassed70: '70% ten joqarı sınawlar',
      kpiAvgTime: 'Ortasha test waqtı',
      chartDailyTitle: 'Sońǵı 10 kúnlik dinamika',
      chartWeeklyTitle: 'Sońǵı 8 háptelik progres',
      chartTopicsTitle: '6 matematika bólimi boyınsha ózlestiriw (%)',
      chartSubtitle: 'Jasıl úzik sızıq — 70% atestaciya ótiw shegarası',
      tabDaily: 'Kúnlik',
      tabWeekly: 'Háptelik',
      tabTopics: 'Bólimler boyınsha',
      tooltipMastery: 'Ózlestiriw',
      ledgerTitle: 'Test nátiyjeleri jurnalı',
      ledgerSub: 'Sońǵı tapsırılǵan testler',
      colDate: 'Sáne',
      colTeacher: 'Muǵallim',
      colTest: 'Test atı',
      colType: 'Turi',
      colCorrect: 'Durıs',
      colTime: 'Waqıt',
      colResult: 'Nátiyje',
      emptyLedger: 'Házirshe bul tańlaw boyınsha test nátiyjeleri joq.',
    },
    leaderboard: {
      title: (count) => `KAAAtest ulıwma reytingi (${count} qatnasıwshı)`,
      subtitle: 'Qatnasıwshılar sanına sheklewsiz — háptelik aktivlik, ortasha atestaciya ballı hám turaqlı shınıǵıw nátiyjeleri.',
      cardReady: 'Atestaciyaǵa tayar (≥70%)',
      cardMid: 'Ósiwde (50% – 69%)',
      cardLow: 'Tayarlıqta (<50%)',
      teacherUnit: 'muǵallim',
      sortWeekly: 'Háptelik ball',
      sortAvg: 'Ortasha ball (%)',
      sortTests: 'Testler sanı',
      filterSchoolAria: 'Mektep boyınsha filtrlew',
      allSchools: (count) => `Barlıq mektepler (${count})`,
      searchPlaceholder: 'Muǵallim yamasa mektep izlew...',
      colRank: 'Orın',
      podiumTitle: 'Eń joqarı nátiyjeler',
      place: (n) => `${n}-orın`,
      colTeacher: 'Muǵallim',
      colWeakest: 'Bekkemlew bólimi',
      colTests: 'Testler',
      colAvg: 'Ortasha',
      colPoints: 'Háptelik ball',
      colStatus: 'Tayarlıq jaǵdayı',
      youTag: '(Siz)',
      methodistTag: '· Metodist',
      noResults: 'Izlew boyınsha qatnasıwshı tabılmadı.',
      showingCount: (shown, total) => `Kórsetilmekte: ${shown} / ${total}`,
      loadMore: (count) => `Jáne ${count} qatnasıwshını kórsetiw`,
    },
    discussions: {
      title: 'Óz ara pikir almasıw hám esaplar talqılawı',
      subtitle: 'Qıyın atestaciya sorawların birgelikte sheshiń, metodikalıq tájiriybe almasıń.',
      closeComposer: 'Formanı jabıw',
      newThreadBtn: 'Jańa tema ashıw',
      composerTitle: 'Jańa soraw yamasa pikir qaldırıw',
      topicTitleLabel: 'Tema atı',
      topicTitlePlaceholder: 'Mısalı: Parametrli kvadrat teńlemeni tez sheshiw usılı',
      categoryLabel: 'Bólim',
      bodyLabel: 'Másele shárti yamasa pikir',
      bodyPlaceholder: 'Esaptıń shártin, ózińizdiń sheshim urınısıńızdı yamasa sorawıńızdı jazıń...',
      formulaPreview: 'Formulalar usılay kórinedi:',
      validationError: 'Tema keminde 4 hárip, tekst keminde 6 hárip bolıwı kerek.',
      cancelBtn: 'Biykar etiw',
      publishingBtn: 'Járiyalanbaqta...',
      publishBtn: 'Járiyalaw',
      allFilter: 'Barlıǵı',
      searchPlaceholder: 'Temalardan izlew...',
      pinnedAria: 'Bekitilgen',
      resolvedAria: 'Sheshildi',
      repliesUnit: 'juwap',
      emptyListTitle: 'Házirshe temalar joq',
      emptyListDesc: 'Birinshi sorawdı yamasa metodikalıq pikirdi siz qaldırıń.',
      unpinBtn: 'Bekitiwdi alıw',
      pinBtn: 'Joqarıǵa bekitiw',
      markResolvedBtn: 'Sheshildi dep belgilew',
      deleteBtn: 'Óshiriw',
      resolvedNotice: 'Usı tema boyınsha juwap tabıldı hám sheshildi',
      repliesHeading: (count) => `Juwaplar hám pikirler (${count})`,
      verifiedBadge: 'Metodist tastıyıqlaǵan sheshim',
      unverifyBtn: 'Tastıyıqtı alıw',
      verifyBtn: 'Sheshimdi tastıyıqlaw',
      noRepliesYet: 'Házirshe juwap jazılmaǵan. Óz sheshimińizdi yamasa pikirińizdi jazıń.',
      replyPlaceholder: 'Juwap yamasa túsindirme jazıń...',
      sendBtn: 'Jiberiw',
      selectThreadHint: 'Talqılawdı kóriw ushın shep tárepten temanı tańlań yamasa jańa tema ashıń.',
      nowLabel: 'Házir',
    },
    manage: MANAGE_TEXTS.kaa,
    methodist: {
      title: 'Metodist paneli',
      subtitle: 'Barlıq matematika muǵallimleri ushın jańa kúnlik yamasa háptelik atestaciya testlerin dúziw hám diagnostikanı basqarıw.',
      builderTitle: 'Jańa atestaciya testin jaratıw',
      builderDesc: 'Tayar bazadan sorawlar tańlań yamasa ózińizdiń jańa matematika esaplarıńızdı qosıń.',
      testTitleLabel: 'Test atı',
      testTitlePlaceholder: 'Mısalı: 2-hápte baqlaw: Stereometriya hám analiz',
      typeLabel: 'Turi',
      durationLabel: 'Waqıt (minut)',
      descLabel: 'Qısqasha túsindirme',
      descPlaceholder: 'Qaysı temalar qamtılǵanı hám maqsetli ball haqqında...',
      mainTopicLabel: 'Tiykarǵı bólim',
      mixedOption: 'Aralas (barlıq bólimler)',
      customQHeading: (count) => `Óz sorawıńızdı qosıw (qálew boyınsha · qosılǵan: ${count})`,
      qPromptPlaceholder: 'Soraw teksti (mısalı: 2x² − 8 = 0 teńlemeniń korenlerin tabıń)',
      optPlaceholders: ['A variantı', 'B variantı', 'C variantı', 'D variantı'],
      correctLabels: ['Durıs juwap: A', 'Durıs juwap: B', 'Durıs juwap: C', 'Durıs juwap: D'],
      explanationPlaceholder: 'Sheshimi (qısqasha túsindirme)',
      addQBtn: 'Sorawdı qosıw',
      bankHeading: (count) => `Tayar bazadan sorawlar tańlaw (${count} tańlandı)`,
      bankLoadError: 'Bazanıń jańa bólimi júklenbedi. Internetti tekserip, betti qayta ashıń.',
      totalQCount: (count) => `Jámi test sorawları: ${count} / 50`,
      errFillQuestion: 'Jańa soraw teksti hám barlıq 4 juwap variantın toltırıń.',
      errTitleLen: 'Test atı keminde 3 hárip bolıwı kerek.',
      errNeedQuestion: 'Keminde 1 soraw tańlań yamasa jańa soraw qosıń.',
      publishedSuccess: 'Jańa atestaciya testi tabıslı járiyalandı hám barlıq muǵallimlerge ashıldı.',
      defaultDesc: 'Metodist tárepinen atestaciya tayarlıǵı ushın dúzilgen test.',
      defaultExplanation: 'Metodist tárepinen kirgizilgen soraw.',
      publishingBtn: 'Járiyalanbaqta...',
      publishTestBtn: 'Testti KAAAtestte járiyalaw',
      publishedTestsTitle: (count) => `Metodist járiyalaǵan testler (${count})`,
      noPublishedTests: 'Házirshe jeke járiyalanǵan test joq. Joqarıdaǵı forma arqalı birinshi háptelik testti qosıń.',
      matrixTitle: (count) => `Muǵallimlerdiń 6 bólim boyınsha diagnostika matricası (${count} muǵallim)`,
      matrixSub: 'Durıs juwaplar (%)',
      colTeacher: 'Muǵallim',
      colAvg: 'Ortasha',
      emptyMatrix: 'Muǵallimler qosılǵannan keyin matricada kórinedi.',
    },
    adminTools: {
      title: 'Paydalanıwshılar hám adminler',
      desc: 'Saylanǵan adamnıń nátiyjelerin nóllew yamasa akkauntın óshiriw.',
      howToAdd: 'Jańa admin qosıw ushın ol adam aldın saytqa Google akkauntı menen bir ret kiriwi kerek. Sońınan onı usı dizimnen tawıp, «Admin etiw» túymesin basıń.',
      searchLabel: 'Atı yamasa mektebi boyınsha izlew',
      noneFound: 'Bunday adam tabılmadı.',
      mainBadge: 'Bas admin',
      adminBadge: 'Admin',
      stats: (tests, avg, points) => `${tests} test · ortasha ${avg}% · ${points} ball`,
      makeAdminBtn: 'Admin etiw',
      removeAdminBtn: 'Adminlikten alıw',
      resetBtn: 'Nátiyjelerin nóllew',
      emailLabel: 'Google poshtası',
      emailLoading: 'Júklenbekte...',
      noEmail: 'Bul adam saytqa ele kirmegen, sonlıqtan onı admin etip bolmaydı.',
      makeTitle: 'Admin etiw',
      makeDesc: 'Admin metodist panelin ashadı, test qosadı hám óshiredi, barlıq adamlardıń nátiyjelerin kóredi hám nólley aladı. Basqa admin qosa almaydı. Atın hár kim ózi jazadı, sonlıqtan poshtasın tekserip alıń.',
      removeTitle: 'Adminlikten alıw',
      removeDesc: 'Bul adamǵa metodist paneli jabıladı. Óz nátiyjeleri saqlanıp qaladı, keyin qaytadan admin etiwge boladı.',
      resetTitle: 'Nátiyjelerin nóllew',
      resetDesc: 'Barlıq test hám diagnostika nátiyjeleri, ótken tapsırmaları, ortasha bahası hám reyting balları óshiriledi. Tapsırmalar birinshisinen qayta baslanadı. Atı, mektebi hám pikirleri qaladı.',
      resetConfirm: 'Óshirilgen nátiyjelerdi qaytarıp bolmaytuǵının túsindim',
      deleteBtn: 'Óshiriw',
      deleteTitle: 'Akkauntın óshiriw',
      deleteDesc: 'Atı, mektebi, poshtası hám barlıq nátiyjeleri bazadan óshiriledi, reytingten shıǵadı. Pikirleri qaladı. Bul adam saytqa Google arqalı qaytadan kirse, jańa bos akkaunt ashıladı.',
      deleteConfirm: 'Óshirilgen akkaunttı qaytarıp bolmaytuǵının túsindim',
      deleteDone: (name) => `${name}: akkauntı óshirildi.`,
      working: 'Orınlanbaqta...',
      failed: 'Orınlanbadı. Internetti tekserip, qaytadan basıp kóriń.',
      made: (name) => `${name} endi admin.`,
      removed: (name) => `${name} adminlikten alındı.`,
      resetDone: (name) => `${name}: barlıq nátiyjeleri nóllendi.`,
    },
    profileModal: {
      title: 'Profil maǵlıwmatları',
      closeAria: 'Jabıw',
      desc: 'Reyting hám pikir almasıw bóliminde kórinip turıwı ushın tolıq atı-familiyańız hám mektebińizdi kórsetiń.',
      nameLabel: 'Atı-familiya',
      namePlaceholder: 'Mısalı: Baxıtjan Tólebaev',
      schoolLabel: 'Mektep yamasa rayon atı',
      schoolPlaceholder: 'Mısalı: Nókis qalası 12-mektep',
      nameError: 'Atı-familiya keminde 2 háripli bolıwı kerek.',
      saveError: 'Saqlawda qátelik júz berdi.',
      cancelBtn: 'Biykar etiw',
      savingBtn: 'Saqlanbaqta...',
      saveBtn: 'Saqlaw',
    },
    errorBoundary: {
      title: 'Sistemada qátelik júz berdi',
      fallbackMsg: 'Kútilmegen qátelik júz berdi.',
      dbErrorPrefix: 'Maǵlıwmatlar bazası qáteligi',
      reloadBtn: 'Betti qayta júklew',
    },
  },

  uz: {
    meta: {
      title: 'KAAAtest — MathKAA Attestatsiya Platformasi',
      loading: 'KAAAtest yuklanmoqda...',
    },
    nav: {
      dashboard: 'Bosh sahifa',
      tests: 'Attestatsiya testlari',
      analytics: 'Progress tahlili',
      leaderboard: 'Reyting',
      discussions: 'Fikr almashish',
      methodist: 'Metodist paneli',
    },
    navSub: {
      dashboard: 'Shaxsiy kabinet',
      tests: 'Kunlik, haftalik va to‘liq',
      analytics: 'Kunlik va haftalik o‘sish',
      leaderboard: 'Ishtirokchilar ro‘yxati',
      discussions: 'Savol va javoblar',
      methodist: 'Test tuzish va nazorat',
    },
    topics: {
      algebra: 'Algebra va tenglamalar',
      analysis: 'Funksiyalar va tahlil',
      geometry: 'Planimetriya',
      stereometry: 'Stereometriya',
      trigonometry: 'Trigonometriya',
      methodology: 'Metodika va pedagogika',
    },
    topicsShort: {
      algebra: 'Algebra',
      analysis: 'Tahlil',
      geometry: 'Planimetriya',
      stereometry: 'Stereometriya',
      trigonometry: 'Trigonometriya',
      methodology: 'Metodika',
    },
    discussionTopics: {
      algebra: 'Algebra va tenglamalar',
      analysis: 'Funksiyalar va tahlil',
      geometry: 'Planimetriya',
      stereometry: 'Stereometriya',
      trigonometry: 'Trigonometriya',
      methodology: 'Metodika va pedagogika',
      general: 'Umumiy fikrlar',
    },
    cadence: {
      all: 'Barchasi',
      daily: 'Kunlik',
      weekly: 'Haftalik',
      monthly: 'Oylik musobaqa',
      full: 'To‘liq sinov',
      dailyLong: 'Kunlik sinov',
      weeklyLong: 'Haftalik baholash',
      monthlyLong: 'Oylik musobaqa',
      fullLong: 'To‘liq sinov',
    },
    readiness: {
      readyFull: 'Attestatsiyaga tayyor (≥70%)',
      readyShort: 'Tayyor',
      midFull: 'O‘sishda — mustahkamlash kerak',
      midShort: 'O‘sishda',
      lowFull: 'Qo‘shimcha tayyorgarlik tavsiya etiladi',
      lowShort: 'Tayyorgarlikda',
    },
    shell: {
      returnToMathKAA: 'MathKAA bosh sahifasiga qaytish',
      methodistRole: 'Matematika metodisti',
      teacherRole: 'Matematika o‘qituvchisi',
      profileBtn: 'Profil',
      signOutBtn: 'Chiqish',
      ecosystemLabel: 'MathKAA ekotizimi',
      modeEmbedded: 'Birlashtirilgan',
      modeStandalone: 'Alohida rejim',
      quickDailyTestBtn: 'Kunlik testni boshlash',
      openMenuAria: 'Menyuni ochish',
      closeMenuAria: 'Menyuni yopish',
      collapseMenuAria: 'Menyuni yig‘ish yoki yoyish',
      slogan: 'Attestatsiyaga tayyorgarlik',
      themeLight: 'Yorug‘ mavzu',
      themeDark: 'Qorong‘i mavzu',
      authLoadError: 'Profil ma’lumotlarini yuklashda xatolik yuz berdi.',
      authSignInError: 'Google orqali kirishda xatolik yuz berdi. Qayta urinib ko‘ring.',
    },
    trailer: {
      openBtn: 'Platforma bilan tanishish',
      title: 'KAAAtest platformasi haqida',
      closeAria: 'Videoni yopish',
      loadError: 'Video yuklanmadi. Internetni tekshirib, qaytadan ochib ko‘ring.',
    },
    welcome: {
      navFeatures: 'Imkoniyatlar',
      navTopics: 'Fan bo‘limlari',
      navWorkflow: 'Tayyorgarlik tartibi',
      navEcosystem: 'MathKAA ekotizimi',
      signInGoogle: 'Google orqali kirish',
      signInShort: 'Kirish',
      signingIn: 'Kirilmoqda...',
      eyebrow: 'MathKAA ekotizimi · Matematika o‘qituvchilari uchun attestatsiya markazi',
      heroTitle: 'KAAAtest — matematika attestatsiyasiga tizimli tayyorgarlik platformasi',
      heroDesc:
        'Barcha matematika o‘qituvchilari uchun cheklovsiz ochiq tayyorgarlik maydoni. Kunlik qisqa mashqlar, haftalik nazorat testlari, mustahkamlanadigan mavzular diagnostikasi va umumiy reyting bir joyda jamlangan.',
      primaryCta: 'KAAAtestga kirish',
      signingInLong: 'Kirish amalga oshirilmoqda...',
      googleNote: 'Google hisobi orqali tez ulanish',
      statUnlimited: 'Ishtirokchilar soni cheksiz',
      statTopics: 'Attestatsiya fan bo‘limi',
      statThreshold: 'Maqsadli o‘tish chegarasi',
      bannerAlt: 'Matematik belgilar bilan o‘sib boruvchi grafik',
      bannerSubtitle: 'MathKAA · KAAAtest moduli',
      bannerCaption: 'Har kuni 10 daqiqalik mashq + haftalik nazorat testi orqali barqaror o‘sish.',
      modulesTitle: 'KAAAtest platformasining asosiy bo‘limlari',
      modulesDesc: 'Metodist nazorati va o‘qituvchilarning mustaqil tayyorgarligi uchun yagona tizim.',
      features: [
        {
          index: '01',
          title: 'Attestatsiya testlari',
          description:
            'Algebra, tahlil, planimetriya, stereometriya, trigonometriya va metodika bo‘yicha kunlik, haftalik va to‘liq sinov testlari.',
        },
        {
          index: '02',
          title: 'Kunlik va haftalik tahlil',
          description:
            'Har bir o‘qituvchining dinamikasi, 70% attestatsiya chegarasiga yaqinlashishi va mustahkamlash kerak bo‘lgan mavzulari bo‘yicha aniq grafiklar.',
        },
        {
          index: '03',
          title: 'Ochiq umumiy reyting',
          description:
            'Ishtirokchilar soniga cheklovsiz — barcha matematika o‘qituvchilarining haftalik faolligi va o‘rtacha bali bo‘yicha reyting.',
        },
        {
          index: '04',
          title: 'O‘zaro fikr almashish',
          description:
            'Murakkab attestatsiya masalalarini birgalikda muhokama qilish, yechim usullarini bo‘lishish va metodist tasdiqlagan javoblarni olish.',
        },
      ],
      topicsTitle: 'Qamrab olingan attestatsiya bo‘limlari',
      topicDetails: [
        ['01. Algebra va tenglamalar', 'Logarifmik, ko‘rsatkichli, irratsional tenglamalar, progressiyalar'],
        ['02. Funksiyalar va tahlil', 'Limit, hosila, urinma, ekstremumlar va aniq integral'],
        ['03. Planimetriya', 'Uchburchak, aylana, trapetsiya, vektorlar va yuzalar'],
        ['04. Stereometriya', 'Kub, prizma, piramida, konus, silindr va shar hajmlari'],
        ['05. Trigonometriya', 'Trigonometrik ayniyatlar, tenglamalar va teskari funksiyalar'],
        ['06. Metodika va pedagogika', 'Blum taksonomiyasi, PISA savodxonligi va formativ baholash'],
      ],
      ecosystemTitle: 'MathKAA ekotizimi bilan integratsiya',
      ecosystemSteps: [
        {
          index: '01',
          title: 'Alohida platforma sifatida to‘liq ishlash',
          description:
            'Hozircha KAAAtest mustaqil platforma sifatida ishlaydi — barcha tuman va maktablardan cheksiz o‘qituvchilar qo‘shilishi mumkin.',
        },
        {
          index: '02',
          title: 'MathKAA platformasiga ulanishga tayyor arxitektura',
          description:
            'KAAAtest modulli komponent va umumiy dizayn o‘zgaruvchilari bilan qurilgan — keyinchalik MathKAA ning /atestaciya bo‘limi sifatida oson birlashadi.',
        },
        {
          index: '03',
          title: 'Metodist nazorati va CSV hisobotlar',
          description:
            'Metodist yangi kunlik va haftalik testlar yaratadi, maktablar kesimida tahlil yuritadi va natijalarni CSV formatida yuklab oladi.',
        },
      ],
      footerLeft: 'KAAAtest — MathKAA ekotizimi attestatsiya moduli',
      footerRight: 'Matematika o‘qituvchilari uchun',
      footerCredit: 'Ishlab chiqqan: Abdikadir',
    },
    contest: {
      title: 'Oylik matematika musobaqasi',
      desc: 'Har oy yakunida matematika o‘qituvchilari uchun musobaqa o‘tkaziladi. Barcha o‘qituvchilarni qatnashishga taklif qilamiz!',
      dateSoon: 'Sanasi va vaqti shu yerda e’lon qilinadi.',
      dateLabel: 'Sanasi:',
      timeSoon: 'Vaqti shu yerda e’lon qilinadi.',
      startLabel: 'Boshlanishi:',
      timeZone: '(Toshkent vaqti)',
      prepareBtn: 'Musobaqaga tayyorlanish',
    },
    guest: {
      lookAroundBtn: 'Kirmasdan ko‘rib chiqish',
      name: 'Mehmon',
      notice: 'Siz kirmasdan ko‘ryapsiz: natijalar saqlanmaydi.',
      noticeDetail: 'Testlar va yechimlar ochiq. Sahifa yopilsa yoki yangilansa, javoblaringiz o‘chadi.',
      notSaved: 'Siz kirmasdan ko‘ryapsiz, shuning uchun natija saqlanmadi.',
    },
    telegram: {
      groupTitle: 'Telegram guruhimiz',
      groupSub: 'O‘qituvchilar bilan suhbat',
      groupDesc:
        'Boshqa o‘qituvchilar bilan fikr almashing, savol bering va yangiliklardan birinchi bo‘lib xabardor bo‘ling.',
      groupBtn: 'Guruhga o‘tish',
      title: 'Telegram eslatmasi',
      desc: 'Bir necha kun kirmasangiz, bot shaxsiy xabar yuboradi. Uni istalgan vaqtda o‘chirish mumkin.',
      connectBtn: 'Telegram eslatmasini yoqish',
      connected: 'Telegram eslatmasi yoqilgan. O‘chirish uchun botga /toqtat deb yozing.',
    },
    trial: {
      title: 'Sayt sinov rejimida ishlamoqda.',
      report: 'Xato ko‘rsangiz, bizga yozing:',
      groupLink: 'Telegram guruh',
      badge: 'Sinov',
      closeAria: 'Yopish',
    },
    inApp: {
      title: 'Sayt Telegram ichida ochildi.',
      detail:
        'Google kirgizmasa, Telegram menyusidan (⋮ yoki ⋯) brauzerda ochishni tanlang yoki havolani nusxalab, brauzerga qo‘ying.',
      copyBtn: 'Havolani nusxalash',
      copied: 'Nusxalandi',
    },
    dashboard: {
      methodistSub: 'KAAAtest metodist boshqaruvi · MathKAA ekotizimi',
      teacherSub: 'KAAAtest o‘qituvchi shaxsiy kabineti',
      hello: 'Salom',
      methodistDesc: 'Barcha o‘qituvchilarning kunlik faolligini va mustahkamlash kerak bo‘lgan mavzularni kuzating.',
      teacherDesc: 'Kunlik qisqa testlar va haftalik sinovlar orqali 70% attestatsiya chegarasidan o‘ting.',
      addSchoolLink: 'Maktab nomini qo‘shish →',
      seedTitle: 'Boshlang‘ich namuna ma’lumotlar va 1-hafta diagnostika testini yuklash',
      seedDesc:
        'Platformani darhol sinab ko‘rish uchun 5 ta namuna o‘qituvchi, 1 ta haftalik test va 2 ta muhokama mavzusini bazaga qo‘shishingiz mumkin.',
      seedBtn: 'Namuna ma’lumotlarni qo‘shish',
      seedingBtn: 'Yuklanmoqda...',
      kpiTeachers: 'Qo‘shilgan o‘qituvchilar',
      unlimitedTag: 'cheklovsiz',
      readyLabel: 'Tayyor (≥70%):',
      kpiAvgCohort: 'Umumiy o‘rtacha ball',
      threshold70: 'chegara 70%',
      targetReached: 'Maqsadli ko‘rsatkichga erishildi',
      targetRemaining: 'Maqsadgacha qoldi:',
      kpiTodayTests: 'Bugun topshirilgan testlar',
      todayTag: 'bugun',
      totalDbResults: 'Bazadagi jami natijalar:',
      kpiWeakestCohort: 'Mustahkamlash kerak bo‘lim (umumiy)',
      avgAccuracy: 'O‘rtacha aniqlik:',
      extraLessonRec: 'Qo‘shimcha mashg‘ulot tavsiya etiladi',
      kpiMyAvg: 'O‘rtacha natija',
      bestScore: 'eng yuqori:',
      kpiMyRank: 'Reytingdagi o‘rningiz',
      weeklyPoints: 'Haftalik ball:',
      kpiTestsDone: 'Yechilgan testlar',
      testsUnit: 'test',
      streakDays: 'Kunlik ketma-ketlik:',
      daysUnit: 'kun',
      kpiWeakTopic: 'Kuchaytirish kerak bo‘lim',
      practiceTopicLink: 'Shu bo‘limdan test ishlash',
      trendTitle: 'So‘nggi 7 kunlik progress dinamikasi',
      trendSubMethodist: 'Barcha o‘qituvchilarning kunlik o‘rtacha bali (%)',
      trendSubTeacher: 'Sizning kunlik test natijalaringiz (%)',
      fullAnalyticsLink: 'To‘liq tahlil →',
      tooltipAvgScore: 'O‘rtacha ball',
      thresholdLine: '70% chegara',
      noDailyTitle: 'Hozircha kunlik test natijalari yo‘q',
      noDailyDesc: 'Birinchi kunlik testni topshirganingizdan so‘ng grafik avtomatik to‘lib boradi.',
      startFirstTestBtn: 'Birinchi testni boshlash',
      attentionTitle: 'Qo‘llab-quvvatlash tavsiya etiladigan o‘qituvchilar',
      attentionDesc: 'Qo‘shimcha dars va maslahat foydali bo‘ladigan ishtirokchilar',
      leaderboardLink: 'Reyting →',
      noSchool: 'Maktab ko‘rsatilmagan',
      weakShort: 'Mustahkamlash uchun:',
      allAbove65: 'Barcha o‘qituvchilar tayyorgarlikda yaxshi olg‘a bormoqda',
      noTeachersYet: 'Hozircha o‘qituvchilar qo‘shilmagan',
      teachersJoinHint: 'O‘qituvchilar Google orqali kirib test ishlaganda shu yerda ko‘rinadi.',
      topicMasteryTitle: 'Bo‘limlar bo‘yicha o‘zlashtirish',
      topicMasteryDesc: 'Har bir matematika bo‘limidagi to‘g‘ri javoblar ulushi',
      recommendedTitle: 'Tavsiya etilgan attestatsiya testlari',
      allTestsLink: 'Barcha testlar',
      questionsUnit: 'savol',
      minUnit: 'daq',
      startTestBtn: 'Testni boshlash',
    },
    tests: {
      title: 'Attestatsiya testlari',
      subtitle: 'Kunlik qisqa mashqlar, haftalik nazorat testlari va 6 asosiy bo‘lim bo‘yicha sinovlar.',
      filterTopicAria: 'Bo‘lim bo‘yicha filtrlash',
      allTopics: 'Barcha bo‘limlar',
      builtInSource: 'Asosiy baza',
      methodistSource: 'Metodist testi',
      mixedTopic: 'Aralash',
      startBtn: 'Boshlash',
      emptyFilter: 'Tanlangan filtr bo‘yicha test topilmadi',
      clearFilters: 'Filtrlarni tozalash',
      exitTest: 'Testdan chiqish',
      answeredLabel: 'Javob berildi',
      finishTestBtn: 'Testni yakunlash',
      savingBtn: 'Saqlanmoqda...',
      flaggedTitle: 'Belgilab qo‘yilgan',
      questionWord: 'Savol',
      flaggedBtn: 'Belgilangan',
      flagLaterBtn: 'Keyinroq tekshirish',
      prevBtn: 'Oldingi',
      nextBtn: 'Keyingi savol',
      seeResultBtn: 'Natijani ko‘rish',
      calculatingBtn: 'Hisoblanmoqda...',
      reviewCompleted: 'Test yakunlandi',
      reviewTitle: 'Natija va xatolar tahlili',
      retryBtn: 'Qayta topshirish',
      backToListBtn: 'Testlar ro‘yxatiga qaytish',
      totalScoreLabel: 'Umumiy ball',
      correctAnswersLabel: 'To‘g‘ri javoblar',
      wrongPrefix: 'Xato:',
      timeSpentLabel: 'Sarflangan vaqt',
      timeLimitPrefix: 'Limit:',
      ratingPointsLabel: 'Reyting bali',
      ratingAddedDesc: 'Haftalik reytingga qo‘shildi',
      topicBreakdownTitle: 'Bo‘limlar bo‘yicha ko‘rsatkich',
      questionsSolutionsTitle: 'Savollar va to‘liq yechimlar',
      correctTag: 'To‘g‘ri javob',
      wrongTag: 'Xato javob',
      askInDiscussionBtn: 'Fikr almashishda so‘rash',
      solutionPrefix: 'Yechimi:',
      stepsBtn: 'Qadamma-qadam ko‘rish',
      nextStepBtn: 'Keyingi qadam',
      allStepsBtn: 'Barcha qadamlar',
      stepLabel: (n, total) => `${n}/${total}-qadam`,
      answerPrefix: 'Javobi:',
      discussionTopicSuffix: 'Savol bo‘yicha muhokama',
      discussionBodyTemplate: (testTitle, prompt, correctOpt) =>
        `Test: ${testTitle}\n\nSavol: ${prompt}\n\nTo‘g‘ri javob: ${correctOpt}\n\nUshbu masalaning boshqa osonroq yechish usuli bormi?`,
    },
    diagnostic: {
      title: 'Diagnostika testi',
      cardDesc: '2026-yilgi spetsifikatsiya bo‘yicha 13 bo‘limdan 50 savol. Oxirida tayyorgarlikni qaysi bo‘limdan boshlash qulayligini ko‘rsatadi.',
      draftBadge: 'Sinov nusxasi',
      draftNote: 'Bu testning sinov nusxasi: savollarni metodist hali tasdiqlamagan.',
      freeNote: 'Natija reytingga va o‘rtacha ballga qo‘shilmaydi.',
      startBtn: 'Testni boshlash',
      resumeBtn: 'Davom etish',
      openResultBtn: 'Natijani ko‘rish',
      retakeBtn: 'Qayta topshirish',
      lastResult: 'So‘nggi natija:',
      loading: 'Savollar yuklanmoqda...',
      loadError: 'Savollarni yuklab bo‘lmadi. Internetni tekshirib, qayta urinib ko‘ring.',
      retryLoadBtn: 'Qayta yuklash',
      matchHint: 'Har bir qator uchun mos variant harfini tanlang. Bitta variant ortiqcha.',
      orderHint: 'Qadamlarni to‘g‘ri ketma-ketlikda bosing. Qayta bossangiz, qadam ro‘yxatdan chiqadi.',
      optionsLabel: 'Variantlar',
      confirmTitle: 'Testni yakunlaysizmi?',
      unanswered: (n) => (n > 0 ? `${n} ta savolga javob berilmagan.` : 'Barcha savollarga javob berildi.'),
      confirmBtn: 'Yakunlash',
      continueBtn: 'Testga qaytish',
      timeUp: '120 daqiqa tugadi, test o‘zi yakunlandi. Berilgan javoblar hisobga olindi.',
      startHere: 'Shu bo‘limdan boshlang',
      startWhy: (n) => `Bu bo‘limda yana ${n} ball to‘plash mumkin.`,
      allCorrect: 'Barcha bo‘limdagi savollarga to‘g‘ri javob berdingiz.',
      nextSections: 'Keyin:',
      pointsUnit: 'ball',
      sectionsTitle: 'Bo‘limlar bo‘yicha natija',
      practiceBtn: 'Topshiriqlarga o‘tish',
      saving: 'Natija saqlanmoqda...',
      saved: 'Natija saqlandi.',
      saveError: 'Natija hali saqlanmadi, u shu brauzerda turibdi.',
      saveRetryBtn: 'Qayta saqlash',
      blankTag: 'Javob berilmagan',
      yourAnswer: 'Sizning javobingiz:',
      correctOrder: 'To‘g‘ri ketma-ketlik:',
      sections: {
        numbers: 'Sonlar',
        expressions: 'Ifodalar',
        progressions: 'Progressiyalar',
        equations: 'Tenglama va tengsizliklar',
        combinatorics: 'Kombinatorika',
        probability: 'Ehtimollik',
        binomial: 'Nyuton binomi',
        analysis: 'Limit, hosila, integral',
        planimetry: 'Planimetriya',
        stereometry: 'Stereometriya va vektorlar',
        standards: 'Kasbiy standart',
        pedagogy: 'Umumiy pedagogika',
        method: 'Matematika o‘qitish metodikasi',
      },
    },
    practice: {
      title: 'Ketma-ket topshiriqlar',
      cardDesc: 'Har bir bo‘limda osondan murakkabga qarab 5 ta topshiriq bor: bittasini bajarsangiz, keyingisi ochiladi. Qayta topshirish cheklanmagan.',
      openBtn: 'Topshiriqlarni ochish',
      subtitle: 'Har bir bo‘limda 5 ta topshiriq, har bir topshiriqda 5 ta savol bor. Birinchi topshiriq ochiq, keyingisi oldingisida kamida 4 ta to‘g‘ri javob bergandan keyin ochiladi. Qayta topshirish cheklanmagan.',
      draftNote: 'Bu sinov nusxasi: savollarni metodist hali tasdiqlamagan.',
      noDiagnostic: 'Diagnostika testini topshirsangiz, bo‘limlar sizga qulay tartibda turadi. Usiz ham istalgan bo‘limdan boshlash mumkin.',
      diagnosticBtn: 'Diagnostikaga o‘tish',
      fromDiagnostic: 'Bo‘limlar diagnostika natijangiz bo‘yicha tartiblangan.',
      task: (n) => `${n}-topshiriq`,
      questions: (n) => `${n} ta savol`,
      done: 'Bajarildi',
      locked: (n) => `${n}-topshiriqdan keyin ochiladi`,
      sectionProgress: (done, total) => `${done}/${total} bajarildi`,
      starsCount: (n) => `${n} ta yulduzcha to‘pladingiz`,
      starsHint: 'Har bir bajarilgan topshiriq uchun bitta yulduzcha beriladi',
      firstStar: 'Birinchi yulduzchangizni oling',
      notReady: 'Bu bo‘limlarga topshiriqlar hali qo‘shilmagan:',
      loadProgressError: 'Saqlangan natijalarni yuklab bo‘lmadi. Hozir faqat shu brauzerdagi natijalar ko‘rinib turibdi.',
      needed: (need, total) => `Bajarish uchun ${total} ta savoldan ${need} tasiga to‘g‘ri javob kerak`,
      finishBtn: 'Tekshirish',
      passedTitle: (n) => `${n}-topshiriq bajarildi`,
      passedNext: (n) => `${n}-topshiriq ochildi.`,
      passedLast: 'Bu bo‘limdagi barcha topshiriqlar bajarildi.',
      againTitle: 'Yana bir marta ko‘ring',
      againText: (c, need, total) => `To‘g‘ri javoblar: ${c}/${total}. Keyingisi uchun ${need} ta to‘g‘ri javob kerak. Quyidagi yechimlarni ko‘rib, qayta topshiring.`,
      nextBtn: 'Keyingi topshiriq',
      repeatBtn: 'Qayta topshirish',
      backBtn: 'Topshiriqlar ro‘yxati',
      saveError: 'Natija bazaga hali saqlanmadi, u shu brauzerda turibdi.',
    },
    timing: {
      title: 'Vaqt tahlili',
      slowest: (n) => `Eng ko‘p vaqt ketgan savol: ${n}.`,
      allWithin: (norm) => `Har bir savolga ketgan vaqt ${norm} dan oshmadi.`,
      hint: (norm) => `Attestatsiyada bitta savolga o‘rtacha ${norm} vaqt to‘g‘ri keladi, chiziqdagi belgi shuni ko‘rsatadi. Qatorni bossangiz, savolning yechimi ochiladi.`,
      showAll: (n) => `Barcha ${n} ta savolning vaqti`,
      tipTitle: 'Tezroq yo‘li',
    },
    adaptive: {
      title: 'Moslashuvchan mashq',
      cardDesc: 'Savollar sizning darajangizga moslashadi: to‘g‘ri javobdan keyin qiyinroq, noto‘g‘ri javobdan keyin osonroq savol beriladi.',
      openBtn: 'Mashqni ochish',
      subtitle: (n) => `Bo‘limni tanlang: ${n} ta savol beriladi, birinchisi oson. Savol qancha qiyin bo‘lsa, bali shuncha ko‘p.`,
      savedHere: 'Eng yaxshi natijangiz faqat shu brauzerda saqlanadi.',
      levels: { easy: 'Oson', medium: 'O‘rta', hard: 'Qiyin' },
      points: (n) => `${n} ball`,
      best: (n, level) => `Eng yaxshi natija: ${n} ball, daraja: ${level.toLowerCase()}`,
      notTried: 'Hali ishlanmagan',
      checkBtn: 'Javob berish',
      right: (n) => `To‘g‘ri! +${n} ball`,
      wrong: 'Javob noto‘g‘ri',
      nextHarder: 'Keyingi savol qiyinroq bo‘ladi.',
      nextEasier: 'Keyingi savol osonroq bo‘ladi.',
      nextSame: 'Keyingi savol shu darajada bo‘ladi.',
      pointsLabel: 'Ball',
      levelLabel: 'Yetgan darajangiz',
      pathLabel: 'Savollar darajasi',
      pathHint: 'Ustun qancha baland bo‘lsa, savol shuncha qiyin. Yashil: to‘g‘ri javob, qizil: noto‘g‘ri javob.',
      resultTitle: 'Mashq yakunlandi',
      againBtn: 'Yana mashq qilish',
      backBtn: 'Bo‘limlar ro‘yxati',
    },
    analytics: {
      title: 'Kunlik va haftalik progress tahlili',
      subtitle: 'Dinamikani kunlar, haftalar va matematika bo‘limlari kesimida kuzatish.',
      selectTeacherAria: 'O‘qituvchini tanlash',
      allTeachersOption: 'Barcha o‘qituvchilar (umumiy)',
      exportCsvBtn: 'CSV yuklab olish',
      csvHeaders: ['Sana', 'O‘qituvchi', 'Test nomi', 'Turi', 'Ball (%)', 'To‘g‘ri/Jami', 'Vaqt (sek)'],
      kpiCompleted: 'Topshirilgan testlar',
      kpiAvg: 'O‘rtacha natija',
      kpiPassed70: '70% dan yuqori sinovlar',
      kpiAvgTime: 'O‘rtacha test vaqti',
      chartDailyTitle: 'So‘nggi 10 kunlik dinamika',
      chartWeeklyTitle: 'So‘nggi 8 haftalik progress',
      chartTopicsTitle: '6 matematika bo‘limi bo‘yicha o‘zlashtirish (%)',
      chartSubtitle: 'Yashil uzuk chiziq — 70% attestatsiya o‘tish chegarasi',
      tabDaily: 'Kunlik',
      tabWeekly: 'Haftalik',
      tabTopics: 'Bo‘limlar bo‘yicha',
      tooltipMastery: 'O‘zlashtirish',
      ledgerTitle: 'Test natijalari jurnali',
      ledgerSub: 'So‘nggi topshirilgan testlar',
      colDate: 'Sana',
      colTeacher: 'O‘qituvchi',
      colTest: 'Test nomi',
      colType: 'Turi',
      colCorrect: 'To‘g‘ri',
      colTime: 'Vaqt',
      colResult: 'Natija',
      emptyLedger: 'Hozircha bu tanlov bo‘yicha test natijalari yo‘q.',
    },
    leaderboard: {
      title: (count) => `KAAAtest umumiy reytingi (${count} ishtirokchi)`,
      subtitle: 'Ishtirokchilar soniga cheklovsiz — haftalik faollik, o‘rtacha attestatsiya bali va muntazam mashq natijalari.',
      cardReady: 'Attestatsiyaga tayyor (≥70%)',
      cardMid: 'O‘sishda (50% – 69%)',
      cardLow: 'Tayyorgarlikda (<50%)',
      teacherUnit: 'o‘qituvchi',
      sortWeekly: 'Haftalik ball',
      sortAvg: 'O‘rtacha ball (%)',
      sortTests: 'Testlar soni',
      filterSchoolAria: 'Maktab bo‘yicha filtrlash',
      allSchools: (count) => `Barcha maktablar (${count})`,
      searchPlaceholder: 'O‘qituvchi yoki maktab qidirish...',
      colRank: 'O‘rin',
      podiumTitle: 'Eng yuqori natijalar',
      place: (n) => `${n}-o‘rin`,
      colTeacher: 'O‘qituvchi',
      colWeakest: 'Mustahkamlash bo‘limi',
      colTests: 'Testlar',
      colAvg: 'O‘rtacha',
      colPoints: 'Haftalik ball',
      colStatus: 'Tayyorgarlik holati',
      youTag: '(Siz)',
      methodistTag: '· Metodist',
      noResults: 'Qidiruv bo‘yicha ishtirokchi topilmadi.',
      showingCount: (shown, total) => `Ko‘rsatilmoqda: ${shown} / ${total}`,
      loadMore: (count) => `Yana ${count} ishtirokchini ko‘rsatish`,
    },
    discussions: {
      title: 'O‘zaro fikr almashish va masalalar muhokamasi',
      subtitle: 'Murakkab attestatsiya savollarini birgalikda yeching, metodik tajriba almashing.',
      closeComposer: 'Formani yopish',
      newThreadBtn: 'Yangi mavzu ochish',
      composerTitle: 'Yangi savol yoki fikr qoldirish',
      topicTitleLabel: 'Mavzu nomi',
      topicTitlePlaceholder: 'Masalan: Parametrli kvadrat tenglamani tez yechish usuli',
      categoryLabel: 'Bo‘lim',
      bodyLabel: 'Masala sharti yoki fikr',
      bodyPlaceholder: 'Masalaning shartini, o‘z yechim urinishingizni yoki savolingizni yozing...',
      formulaPreview: 'Formulalar shunday ko‘rinadi:',
      validationError: 'Mavzu kamida 4 ta harf, matn kamida 6 ta harf bo‘lishi kerak.',
      cancelBtn: 'Bekor qilish',
      publishingBtn: 'Joylanmoqda...',
      publishBtn: 'Joylash',
      allFilter: 'Barchasi',
      searchPlaceholder: 'Mavzulardan qidirish...',
      pinnedAria: 'Mahkamlangan',
      resolvedAria: 'Yechilgan',
      repliesUnit: 'javob',
      emptyListTitle: 'Hozircha mavzular yo‘q',
      emptyListDesc: 'Birinchi savol yoki metodik fikrni siz qoldiring.',
      unpinBtn: 'Mahkamlashni olish',
      pinBtn: 'Yuqoriga mahkamlash',
      markResolvedBtn: 'Yechilgan deb belgilash',
      deleteBtn: 'O‘chirish',
      resolvedNotice: 'Ushbu mavzu bo‘yicha javob topildi va yechilgan deb belgilandi',
      repliesHeading: (count) => `Javoblar va fikrlar (${count})`,
      verifiedBadge: 'Metodist tasdiqlagan yechim',
      unverifyBtn: 'Tasdiqni olish',
      verifyBtn: 'Yechimni tasdiqlash',
      noRepliesYet: 'Hozircha javob yozilmagan. O‘z yechimingiz yoki fikringizni yozing.',
      replyPlaceholder: 'Javob yoki tushuntirish yozing...',
      sendBtn: 'Yuborish',
      selectThreadHint: 'Muhokamani ko‘rish uchun chap tomondan mavzuni tanlang yoki yangi mavzu oching.',
      nowLabel: 'Hozir',
    },
    manage: MANAGE_TEXTS.uz,
    methodist: {
      title: 'Metodist paneli',
      subtitle: 'Barcha matematika o‘qituvchilari uchun yangi kunlik yoki haftalik attestatsiya testlarini tuzish va diagnostikani boshqarish.',
      builderTitle: 'Yangi attestatsiya testini yaratish',
      builderDesc: 'Tayyor bazadan savollar tanlang yoki o‘zingizning yangi matematika masalalaringizni qo‘shing.',
      testTitleLabel: 'Test nomi',
      testTitlePlaceholder: 'Masalan: 2-hafta nazorat: Stereometriya va tahlil',
      typeLabel: 'Turi',
      durationLabel: 'Vaqt (daqiqa)',
      descLabel: 'Qisqacha izoh',
      descPlaceholder: 'Qaysi mavzular qamrab olingani va maqsadli ball haqida...',
      mainTopicLabel: 'Asosiy bo‘lim',
      mixedOption: 'Aralash (barcha bo‘limlar)',
      customQHeading: (count) => `O‘z savolingizni qo‘shish (ixtiyoriy · qo‘shilgan: ${count})`,
      qPromptPlaceholder: 'Savol matni (masalan: 2x² − 8 = 0 tenglamaning ildizlarini toping)',
      optPlaceholders: ['A varianti', 'B varianti', 'C varianti', 'D varianti'],
      correctLabels: ['To‘g‘ri javob: A', 'To‘g‘ri javob: B', 'To‘g‘ri javob: C', 'To‘g‘ri javob: D'],
      explanationPlaceholder: 'Yechimi (qisqacha tushuntirish)',
      addQBtn: 'Savolni qo‘shish',
      bankHeading: (count) => `Tayyor bazadan savollar tanlash (${count} tanlandi)`,
      bankLoadError: 'Bazaning yangi qismi yuklanmadi. Internetni tekshirib, sahifani qayta oching.',
      totalQCount: (count) => `Jami test savollari: ${count} / 50`,
      errFillQuestion: 'Yangi savol matni va barcha 4 ta javob variantini to‘ldiring.',
      errTitleLen: 'Test nomi kamida 3 ta harf bo‘lishi kerak.',
      errNeedQuestion: 'Kamida 1 ta savol tanlang yoki yangi savol qo‘shing.',
      publishedSuccess: 'Yangi attestatsiya testi muvaffaqiyatli joylandi va barcha o‘qituvchilarga ochildi.',
      defaultDesc: 'Metodist tomonidan attestatsiya tayyorgarligi uchun tuzilgan test.',
      defaultExplanation: 'Metodist tomonidan kiritilgan savol.',
      publishingBtn: 'Joylanmoqda...',
      publishTestBtn: 'Testni KAAAtestga joylash',
      publishedTestsTitle: (count) => `Metodist joylagan testlar (${count})`,
      noPublishedTests: 'Hozircha shaxsiy joylangan test yo‘q. Yuqoridagi forma orqali birinchi haftalik testni qo‘shing.',
      matrixTitle: (count) => `O‘qituvchilarning 6 bo‘lim bo‘yicha diagnostika matritsasi (${count} o‘qituvchi)`,
      matrixSub: 'To‘g‘ri javoblar (%)',
      colTeacher: 'O‘qituvchi',
      colAvg: 'O‘rtacha',
      emptyMatrix: 'O‘qituvchilar qo‘shilgandan so‘ng matritsada ko‘rinadi.',
    },
    adminTools: {
      title: 'Foydalanuvchilar va adminlar',
      desc: 'Tanlangan odamning natijalarini nollash yoki akkauntini o‘chirish.',
      howToAdd: 'Yangi admin qo‘shish uchun u avval saytga Google akkaunti bilan bir marta kirishi kerak. Keyin uni shu ro‘yxatdan topib, «Admin qilish» tugmasini bosing.',
      searchLabel: 'Ismi yoki maktabi bo‘yicha qidirish',
      noneFound: 'Bunday odam topilmadi.',
      mainBadge: 'Bosh admin',
      adminBadge: 'Admin',
      stats: (tests, avg, points) => `${tests} test · o‘rtacha ${avg}% · ${points} ball`,
      makeAdminBtn: 'Admin qilish',
      removeAdminBtn: 'Adminlikdan olish',
      resetBtn: 'Natijalarini nollash',
      emailLabel: 'Google pochtasi',
      emailLoading: 'Yuklanmoqda...',
      noEmail: 'Bu odam saytga hali kirmagan, shuning uchun uni admin qilib bo‘lmaydi.',
      makeTitle: 'Admin qilish',
      makeDesc: 'Admin metodist panelini ochadi, test qo‘shadi va o‘chiradi, barcha odamlarning natijalarini ko‘radi va nollay oladi. Boshqa admin qo‘sha olmaydi. Ismini har kim o‘zi yozadi, shuning uchun pochtasini tekshirib oling.',
      removeTitle: 'Adminlikdan olish',
      removeDesc: 'Bu odam uchun metodist paneli yopiladi. O‘z natijalari saqlanib qoladi, keyin yana admin qilish mumkin.',
      resetTitle: 'Natijalarini nollash',
      resetDesc: 'Barcha test va diagnostika natijalari, o‘tgan topshiriqlari, o‘rtacha bahosi va reyting ballari o‘chiriladi. Topshiriqlar birinchisidan qayta boshlanadi. Ismi, maktabi va fikrlari qoladi.',
      resetConfirm: 'O‘chirilgan natijalarni qaytarib bo‘lmasligini tushundim',
      deleteBtn: 'O‘chirish',
      deleteTitle: 'Akkauntini o‘chirish',
      deleteDesc: 'Ismi, maktabi, pochtasi va barcha natijalari bazadan o‘chiriladi, reytingdan chiqadi. Fikrlari qoladi. Bu odam saytga Google orqali qayta kirsa, yangi bo‘sh akkaunt ochiladi.',
      deleteConfirm: 'O‘chirilgan akkauntni qaytarib bo‘lmasligini tushundim',
      deleteDone: (name) => `${name}: akkaunti o‘chirildi.`,
      working: 'Bajarilmoqda...',
      failed: 'Bajarilmadi. Internetni tekshirib, qayta bosib ko‘ring.',
      made: (name) => `${name} endi admin.`,
      removed: (name) => `${name} adminlikdan olindi.`,
      resetDone: (name) => `${name}: barcha natijalari nollandi.`,
    },
    profileModal: {
      title: 'Profil ma’lumotlari',
      closeAria: 'Yopish',
      desc: 'Reyting va fikr almashish bo‘limida ko‘rinib turishi uchun to‘liq ism-familiyangiz va maktabingizni kiriting.',
      nameLabel: 'Ism-familiya',
      namePlaceholder: 'Masalan: Baxitjan Tolebayev',
      schoolLabel: 'Maktab yoki tuman nomi',
      schoolPlaceholder: 'Masalan: Nukus shahri 12-maktab',
      nameError: 'Ism-familiya kamida 2 ta harfdan iborat bo‘lishi kerak.',
      saveError: 'Saqlashda xatolik yuz berdi.',
      cancelBtn: 'Bekor qilish',
      savingBtn: 'Saqlanmoqda...',
      saveBtn: 'Saqlash',
    },
    errorBoundary: {
      title: 'Tizimda xatolik yuz berdi',
      fallbackMsg: 'Kutilmagan xatolik yuz berdi.',
      dbErrorPrefix: 'Ma’lumotlar bazasi xatoligi',
      reloadBtn: 'Sahifani qayta yuklash',
    },
  },

  ru: {
    meta: {
      title: 'KAAAtest — Платформа аттестации MathKAA',
      loading: 'Загрузка KAAAtest...',
    },
    nav: {
      dashboard: 'Главная',
      tests: 'Тесты аттестации',
      analytics: 'Анализ прогресса',
      leaderboard: 'Рейтинг',
      discussions: 'Обсуждения',
      methodist: 'Панель методиста',
    },
    navSub: {
      dashboard: 'Личный кабинет',
      tests: 'Ежедневные и полные',
      analytics: 'Рост по дням и неделям',
      leaderboard: 'Список участников',
      discussions: 'Вопросы и ответы',
      methodist: 'Создание и контроль тестов',
    },
    topics: {
      algebra: 'Алгебра и уравнения',
      analysis: 'Функции и анализ',
      geometry: 'Планиметрия',
      stereometry: 'Стереометрия',
      trigonometry: 'Тригонометрия',
      methodology: 'Методика и педагогика',
    },
    topicsShort: {
      algebra: 'Алгебра',
      analysis: 'Анализ',
      geometry: 'Планиметрия',
      stereometry: 'Стереометрия',
      trigonometry: 'Тригонометрия',
      methodology: 'Методика',
    },
    discussionTopics: {
      algebra: 'Алгебра и уравнения',
      analysis: 'Функции и анализ',
      geometry: 'Планиметрия',
      stereometry: 'Стереометрия',
      trigonometry: 'Тригонометрия',
      methodology: 'Методика и педагогика',
      general: 'Общие вопросы',
    },
    cadence: {
      all: 'Все',
      daily: 'Ежедневный',
      weekly: 'Еженедельный',
      monthly: 'Соревнование',
      full: 'Полный пробник',
      dailyLong: 'Ежедневный тест',
      weeklyLong: 'Еженедельная оценка',
      monthlyLong: 'Ежемесячное соревнование',
      fullLong: 'Полный тест',
    },
    readiness: {
      readyFull: 'Готов к аттестации (≥70%)',
      readyShort: 'Готов',
      midFull: 'В прогрессе — нужно закрепить',
      midShort: 'В прогрессе',
      lowFull: 'Рекомендуется дополнительная подготовка',
      lowShort: 'Готовится',
    },
    shell: {
      returnToMathKAA: 'Вернуться на главную MathKAA',
      methodistRole: 'Методист по математике',
      teacherRole: 'Учитель математики',
      profileBtn: 'Профиль',
      signOutBtn: 'Выход',
      ecosystemLabel: 'Экосистема MathKAA',
      modeEmbedded: 'Встроенный',
      modeStandalone: 'Автономный режим',
      quickDailyTestBtn: 'Начать дневной тест',
      openMenuAria: 'Открыть меню',
      closeMenuAria: 'Закрыть меню',
      collapseMenuAria: 'Свернуть или развернуть меню',
      slogan: 'Подготовка к аттестации',
      themeLight: 'Светлая тема',
      themeDark: 'Тёмная тема',
      authLoadError: 'Ошибка при загрузке данных профиля.',
      authSignInError: 'Ошибка входа через Google. Попробуйте ещё раз.',
    },
    trailer: {
      openBtn: 'Знакомство с платформой',
      title: 'О платформе KAAAtest',
      closeAria: 'Закрыть видео',
      loadError: 'Видео не загрузилось. Проверьте интернет и откройте ещё раз.',
    },
    welcome: {
      navFeatures: 'Возможности',
      navTopics: 'Разделы',
      navWorkflow: 'Порядок работы',
      navEcosystem: 'Экосистема MathKAA',
      signInGoogle: 'Войти через Google',
      signInShort: 'Войти',
      signingIn: 'Вход...',
      eyebrow: 'Экосистема MathKAA · Центр подготовки учителей математики к аттестации',
      heroTitle: 'KAAAtest — системная платформа подготовки к аттестации по математике',
      heroDesc:
        'Открытая площадка без ограничения по числу участников для всех учителей математики. Ежедневные мини-тесты, еженедельные контрольные, диагностика тем для закрепления и общий рейтинг в одном пространстве.',
      primaryCta: 'Войти в KAAAtest',
      signingInLong: 'Выполняется вход...',
      googleNote: 'Быстрый вход через аккаунт Google',
      statUnlimited: 'Участников без ограничений',
      statTopics: 'Разделов аттестации',
      statThreshold: 'Целевой порог сдачи',
      bannerAlt: 'Растущий график с математическими знаками',
      bannerSubtitle: 'MathKAA · Модуль KAAAtest',
      bannerCaption: 'Устойчивый рост за счёт 10-минутных ежедневных тренировок и еженедельного контроля.',
      modulesTitle: 'Основные модули платформы KAAAtest',
      modulesDesc: 'Единая система для методического сопровождения и самостоятельной подготовки учителей.',
      features: [
        {
          index: '01',
          title: 'Тесты аттестации',
          description:
            'Ежедневные, еженедельные и полные пробные тесты по алгебре, анализу, планиметрии, стереометрии, тригонометрии и методике.',
        },
        {
          index: '02',
          title: 'Дневной и недельный анализ',
          description:
            'Наглядные графики прогресса каждого учителя, приближение к порогу 70% и выявление разделов для закрепления.',
        },
        {
          index: '03',
          title: 'Открытый общий рейтинг',
          description:
            'Без лимита участников — рейтинг учителей по недельной активности, среднему баллу и регулярности тренировок.',
        },
        {
          index: '04',
          title: 'Взаимный обмен опытом',
          description:
            'Совместный разбор сложных задач аттестации, обмен методиками и подтверждённые методистом решения.',
        },
      ],
      topicsTitle: 'Охватываемые разделы аттестации',
      topicDetails: [
        ['01. Алгебра и уравнения', 'Логарифмические, показательные, иррациональные уравнения, прогрессии'],
        ['02. Функции и анализ', 'Пределы, производная, касательная, экстремумы и определённый интеграл'],
        ['03. Планиметрия', 'Треугольники, окружности, трапеции, векторы и площади фигур'],
        ['04. Стереометрия', 'Куб, призма, пирамида, конус, цилиндр и объём шара'],
        ['05. Тригонометрия', 'Тригонометрические тождества, уравнения и обратные функции'],
        ['06. Методика и педагогика', 'Таксономия Блума, грамотность PISA и формативное оценивание'],
      ],
      ecosystemTitle: 'Интеграция с экосистемой MathKAA',
      ecosystemSteps: [
        {
          index: '01',
          title: 'Полноценная работа как отдельной платформы',
          description:
            'Сейчас KAAAtest работает автономно — подключаться могут учителя из любых районов и школ без ограничения количества.',
        },
        {
          index: '02',
          title: 'Готовность к объединению с основной MathKAA',
          description:
            'Модульная архитектура и общие дизайн-токены позволяют в любой момент встроить KAAAtest в MathKAA как раздел /atestaciya.',
        },
        {
          index: '03',
          title: 'Контроль методиста и выгрузка CSV',
          description:
            'Методист публикует собственные тесты, фильтрует статистику по школам и экспортирует отчёты прогресса в CSV.',
        },
      ],
      footerLeft: 'KAAAtest — аттестационный модуль экосистемы MathKAA',
      footerRight: 'Для учителей математики',
      footerCredit: 'Разработчик: Abdikadir',
    },
    contest: {
      title: 'Ежемесячное соревнование по математике',
      desc: 'В конце каждого месяца будет проходить соревнование для учителей математики. Приглашаем к участию всех учителей!',
      dateSoon: 'Дату и время объявим здесь.',
      dateLabel: 'Дата:',
      timeSoon: 'Время объявим здесь.',
      startLabel: 'Начало:',
      timeZone: '(по ташкентскому времени)',
      prepareBtn: 'Готовиться к соревнованию',
    },
    guest: {
      lookAroundBtn: 'Посмотреть без входа',
      name: 'Гость',
      notice: 'Вы смотрите без входа: результаты не сохраняются.',
      noticeDetail: 'Тесты и решения открыты. Если закрыть или обновить страницу, ответы пропадут.',
      notSaved: 'Вы смотрите без входа, поэтому результат не сохранён.',
    },
    telegram: {
      groupTitle: 'Наша группа в Telegram',
      groupSub: 'Общение учителей',
      groupDesc: 'Общайтесь с другими учителями, задавайте вопросы и первыми узнавайте новости.',
      groupBtn: 'Перейти в группу',
      title: 'Напоминания в Telegram',
      desc: 'Если вы не заходите несколько дней, бот пришлёт личное сообщение. Их можно отключить в любой момент.',
      connectBtn: 'Включить напоминания',
      connected: 'Напоминания в Telegram включены. Чтобы отключить, напишите боту /toqtat.',
    },
    trial: {
      title: 'Сайт работает в пробном режиме.',
      report: 'Нашли ошибку? Пишите:',
      groupLink: 'группа в Telegram',
      badge: 'Проба',
      closeAria: 'Закрыть',
    },
    inApp: {
      title: 'Сайт открыт внутри Telegram.',
      detail:
        'Если Google не даёт войти, выберите в меню Telegram (⋮ или ⋯) открытие в браузере или скопируйте ссылку и вставьте её в браузер.',
      copyBtn: 'Скопировать ссылку',
      copied: 'Скопировано',
    },
    dashboard: {
      methodistSub: 'Управление методиста KAAAtest · Экосистема MathKAA',
      teacherSub: 'Личный кабинет учителя KAAAtest',
      hello: 'Здравствуйте',
      methodistDesc: 'Отслеживайте ежедневную активность всех учителей и темы, которые стоит закрепить.',
      teacherDesc: 'Преодолейте порог аттестации 70% с помощью ежедневных мини-тестов и еженедельных проверок.',
      addSchoolLink: 'Указать школу →',
      seedTitle: 'Загрузить стартовые примеры и диагностический тест 1-й недели',
      seedDesc:
        'Для быстрой проверки платформы можно добавить 5 примеров учителей, 1 еженедельный тест и 2 темы обсуждений.',
      seedBtn: 'Добавить примеры данных',
      seedingBtn: 'Загрузка...',
      kpiTeachers: 'Подключено учителей',
      unlimitedTag: 'без лимита',
      readyLabel: 'Готовы (≥70%):',
      kpiAvgCohort: 'Общий средний балл',
      threshold70: 'порог 70%',
      targetReached: 'Целевой показатель достигнут',
      targetRemaining: 'До цели осталось:',
      kpiTodayTests: 'Сдано тестов сегодня',
      todayTag: 'сегодня',
      totalDbResults: 'Всего попыток в базе:',
      kpiWeakestCohort: 'Раздел для закрепления (общий)',
      avgAccuracy: 'Средняя точность:',
      extraLessonRec: 'Рекомендуется доп. занятие',
      kpiMyAvg: 'Средний результат',
      bestScore: 'лучший:',
      kpiMyRank: 'Место в рейтинге',
      weeklyPoints: 'Недельные баллы:',
      kpiTestsDone: 'Пройдено тестов',
      testsUnit: 'тест.',
      streakDays: 'Серия дней:',
      daysUnit: 'дн.',
      kpiWeakTopic: 'Раздел для усиления',
      practiceTopicLink: 'Пройти тест по разделу',
      trendTitle: 'Динамика прогресса за последние 7 дней',
      trendSubMethodist: 'Средний дневной балл всех учителей (%)',
      trendSubTeacher: 'Ваши дневные результаты тестов (%)',
      fullAnalyticsLink: 'Подробный анализ →',
      tooltipAvgScore: 'Средний балл',
      thresholdLine: 'порог 70%',
      noDailyTitle: 'Пока нет дневных результатов',
      noDailyDesc: 'После прохождения первого дневного теста график заполнится автоматически.',
      startFirstTestBtn: 'Начать первый тест',
      attentionTitle: 'Учителя, которым рекомендуется поддержка',
      attentionDesc: 'Участники, которым полезны дополнительные занятия и консультации',
      leaderboardLink: 'Рейтинг →',
      noSchool: 'Школа не указана',
      weakShort: 'Закрепить:',
      allAbove65: 'Все учителя уверенно продвигаются в подготовке',
      noTeachersYet: 'Учителя пока не подключились',
      teachersJoinHint: 'После входа через Google и сдачи тестов учителя появятся здесь.',
      topicMasteryTitle: 'Освоение по разделам',
      topicMasteryDesc: 'Доля правильных ответов в каждом разделе математики',
      recommendedTitle: 'Рекомендуемые тесты аттестации',
      allTestsLink: 'Все тесты',
      questionsUnit: 'вопр.',
      minUnit: 'мин',
      startTestBtn: 'Начать тест',
    },
    tests: {
      title: 'Тесты аттестации',
      subtitle: 'Ежедневные короткие тренировки, еженедельный контроль и пробники по 6 ключевым разделам.',
      filterTopicAria: 'Фильтр по разделу',
      allTopics: 'Все разделы',
      builtInSource: 'Основная база',
      methodistSource: 'Тест методиста',
      mixedTopic: 'Смешанный',
      startBtn: 'Начать',
      emptyFilter: 'По выбранному фильтру тесты не найдены',
      clearFilters: 'Сбросить фильтры',
      exitTest: 'Выйти из теста',
      answeredLabel: 'Отвечено',
      finishTestBtn: 'Завершить тест',
      savingBtn: 'Сохранение...',
      flaggedTitle: 'Отмечено для проверки',
      questionWord: 'Вопрос',
      flaggedBtn: 'Отмечен',
      flagLaterBtn: 'Проверить позже',
      prevBtn: 'Назад',
      nextBtn: 'Следующий вопрос',
      seeResultBtn: 'Посмотреть результат',
      calculatingBtn: 'Подсчёт...',
      reviewCompleted: 'Тест завершён',
      reviewTitle: 'Результат и разбор ошибок',
      retryBtn: 'Пройти снова',
      backToListBtn: 'К списку тестов',
      totalScoreLabel: 'Общий балл',
      correctAnswersLabel: 'Верных ответов',
      wrongPrefix: 'Ошибок:',
      timeSpentLabel: 'Затрачено времени',
      timeLimitPrefix: 'Лимит:',
      ratingPointsLabel: 'Баллы рейтинга',
      ratingAddedDesc: 'Добавлено в недельный рейтинг',
      topicBreakdownTitle: 'Результаты по разделам',
      questionsSolutionsTitle: 'Вопросы и подробные решения',
      correctTag: 'Верный ответ',
      wrongTag: 'Ошибка',
      askInDiscussionBtn: 'Обсудить на форуме',
      solutionPrefix: 'Решение:',
      stepsBtn: 'Решение по шагам',
      nextStepBtn: 'Следующий шаг',
      allStepsBtn: 'Все шаги',
      stepLabel: (n, total) => `Шаг ${n} из ${total}`,
      answerPrefix: 'Ответ:',
      discussionTopicSuffix: 'Разбор вопроса',
      discussionBodyTemplate: (testTitle, prompt, correctOpt) =>
        `Тест: ${testTitle}\n\nВопрос: ${prompt}\n\nВерный ответ: ${correctOpt}\n\nЕсть ли более простой способ решения этой задачи?`,
    },
    diagnostic: {
      title: 'Диагностический тест',
      cardDesc: '50 вопросов из 13 разделов по спецификации 2026 года. В конце тест покажет, с какого раздела удобнее начать подготовку.',
      draftBadge: 'Пробная версия',
      draftNote: 'Это пробная версия теста: методист ещё не утвердил вопросы.',
      freeNote: 'Результат не влияет на рейтинг и средний балл.',
      startBtn: 'Начать тест',
      resumeBtn: 'Продолжить',
      openResultBtn: 'Посмотреть результат',
      retakeBtn: 'Пройти снова',
      lastResult: 'Последний результат:',
      loading: 'Загрузка вопросов...',
      loadError: 'Не удалось загрузить вопросы. Проверьте интернет и попробуйте снова.',
      retryLoadBtn: 'Загрузить снова',
      matchHint: 'Для каждой строки выберите букву подходящего варианта. Один вариант лишний.',
      orderHint: 'Нажимайте шаги в правильном порядке. Повторное нажатие убирает шаг.',
      optionsLabel: 'Варианты',
      confirmTitle: 'Завершить тест?',
      unanswered: (n) => (n > 0 ? `Вопросов без ответа: ${n}.` : 'Вы ответили на все вопросы.'),
      confirmBtn: 'Завершить',
      continueBtn: 'Вернуться к тесту',
      timeUp: '120 минут истекли, тест завершился сам. Данные ответы учтены.',
      startHere: 'Начните с этого раздела',
      startWhy: (n) => `Здесь можно набрать ещё баллов: ${n}.`,
      allCorrect: 'Вы верно ответили на вопросы всех разделов.',
      nextSections: 'Затем:',
      pointsUnit: 'балл.',
      sectionsTitle: 'Результат по разделам',
      practiceBtn: 'Перейти к заданиям',
      saving: 'Сохраняем результат...',
      saved: 'Результат сохранён.',
      saveError: 'Результат пока не сохранён, он остаётся в этом браузере.',
      saveRetryBtn: 'Сохранить снова',
      blankTag: 'Нет ответа',
      yourAnswer: 'Ваш ответ:',
      correctOrder: 'Правильный порядок:',
      sections: {
        numbers: 'Числа',
        expressions: 'Выражения',
        progressions: 'Прогрессии',
        equations: 'Уравнения и неравенства',
        combinatorics: 'Комбинаторика',
        probability: 'Вероятность',
        binomial: 'Бином Ньютона',
        analysis: 'Предел, производная, интеграл',
        planimetry: 'Планиметрия',
        stereometry: 'Стереометрия и векторы',
        standards: 'Профессиональный стандарт',
        pedagogy: 'Общая педагогика',
        method: 'Методика преподавания математики',
      },
    },
    practice: {
      title: 'Задания по шагам',
      cardDesc: 'В каждом разделе 5 заданий от простых к сложным: выполнив одно, вы открываете следующее. Число попыток не ограничено.',
      openBtn: 'Открыть задания',
      subtitle: 'В каждом разделе 5 заданий по 5 вопросов. Первое задание открыто, следующее открывается, если в предыдущем не меньше 4 верных ответов. Число попыток не ограничено.',
      draftNote: 'Это пробная версия: методист ещё не утвердил вопросы.',
      noDiagnostic: 'После диагностического теста разделы встанут в удобном для вас порядке. Но начать можно с любого раздела и без него.',
      diagnosticBtn: 'Перейти к диагностике',
      fromDiagnostic: 'Разделы упорядочены по результату вашей диагностики.',
      task: (n) => `Задание ${n}`,
      questions: (n) => `Вопросов: ${n}`,
      done: 'Выполнено',
      locked: (n) => `Откроется после задания ${n}`,
      sectionProgress: (done, total) => `Выполнено ${done}/${total}`,
      starsCount: (n) => `Собрано звёздочек: ${n}`,
      starsHint: 'За каждое выполненное задание даётся одна звёздочка',
      firstStar: 'Получите первую звёздочку',
      notReady: 'В эти разделы задания ещё не добавлены:',
      loadProgressError: 'Не удалось загрузить сохранённые результаты. Сейчас видны только результаты из этого браузера.',
      needed: (need, total) => `Нужно верных ответов: ${need} из ${total}`,
      finishBtn: 'Проверить',
      passedTitle: (n) => `Задание ${n} выполнено`,
      passedNext: (n) => `Открыто задание ${n}.`,
      passedLast: 'Все задания этого раздела выполнены.',
      againTitle: 'Попробуйте ещё раз',
      againText: (c, need, total) => `Верных ответов: ${c}/${total}. Чтобы открыть следующее, нужно ${need}. Посмотрите решения ниже и пройдите снова.`,
      nextBtn: 'Следующее задание',
      repeatBtn: 'Пройти снова',
      backBtn: 'К списку заданий',
      saveError: 'Результат пока не сохранён в базе, он остаётся в этом браузере.',
    },
    timing: {
      title: 'Анализ времени',
      slowest: (n) => `Больше всего времени ушло на вопросы: ${n}.`,
      allWithin: (norm) => `На каждый вопрос ушло не больше ${norm}.`,
      hint: (norm) => `На аттестации на один вопрос приходится в среднем ${norm}, это показывает отметка на полосе. Нажмите на строку, чтобы перейти к решению.`,
      showAll: (n) => `Время по всем вопросам (${n})`,
      tipTitle: 'Как быстрее',
    },
    adaptive: {
      title: 'Адаптивная тренировка',
      cardDesc: 'Вопросы подстраиваются под ваш уровень: после верного ответа вопрос труднее, после неверного легче.',
      openBtn: 'Открыть тренировку',
      subtitle: (n) => `Выберите раздел: будет ${n} вопросов, первый лёгкий. Чем труднее вопрос, тем больше баллов.`,
      savedHere: 'Лучший результат хранится только в этом браузере.',
      levels: { easy: 'Лёгкий', medium: 'Средний', hard: 'Трудный' },
      points: (n) => (n === 1 ? '1 балл' : n < 5 ? `${n} балла` : `${n} баллов`),
      best: (n, level) => `Лучший результат, баллы: ${n}, уровень: ${level.toLowerCase()}`,
      notTried: 'Ещё не пройдено',
      checkBtn: 'Ответить',
      right: (n) => `Верно! Баллы: +${n}`,
      wrong: 'Ответ неверный',
      nextHarder: 'Следующий вопрос будет труднее.',
      nextEasier: 'Следующий вопрос будет легче.',
      nextSame: 'Следующий вопрос будет того же уровня.',
      pointsLabel: 'Баллы',
      levelLabel: 'Достигнутый уровень',
      pathLabel: 'Уровень вопросов',
      pathHint: 'Чем выше столбик, тем труднее вопрос. Зелёный: верный ответ, красный: неверный.',
      resultTitle: 'Тренировка завершена',
      againBtn: 'Ещё раз',
      backBtn: 'К списку разделов',
    },
    analytics: {
      title: 'Дневной и недельный анализ прогресса',
      subtitle: 'Отслеживание динамики по дням, неделям и разделам математики.',
      selectTeacherAria: 'Выбрать учителя',
      allTeachersOption: 'Все учителя (общая сводка)',
      exportCsvBtn: 'Скачать CSV',
      csvHeaders: ['Дата', 'Учитель', 'Название теста', 'Тип', 'Балл (%)', 'Верно/Всего', 'Время (сек)'],
      kpiCompleted: 'Сдано тестов',
      kpiAvg: 'Средний результат',
      kpiPassed70: 'Попыток выше 70%',
      kpiAvgTime: 'Среднее время теста',
      chartDailyTitle: 'Динамика за последние 10 дней',
      chartWeeklyTitle: 'Прогресс за последние 8 недель',
      chartTopicsTitle: 'Освоение 6 разделов математики (%)',
      chartSubtitle: 'Зелёная пунктирная линия — порог сдачи аттестации 70%',
      tabDaily: 'По дням',
      tabWeekly: 'По неделям',
      tabTopics: 'По разделам',
      tooltipMastery: 'Освоение',
      ledgerTitle: 'Журнал результатов тестов',
      ledgerSub: 'Последние пройденные тесты',
      colDate: 'Дата',
      colTeacher: 'Учитель',
      colTest: 'Тест',
      colType: 'Тип',
      colCorrect: 'Верно',
      colTime: 'Время',
      colResult: 'Результат',
      emptyLedger: 'Пока нет результатов тестов по выбранному фильтру.',
    },
    leaderboard: {
      title: (count) => `Общий рейтинг KAAAtest (${count} участн.)`,
      subtitle: 'Без ограничения по числу участников — недельная активность, средний балл аттестации и регулярность тренировок.',
      cardReady: 'Готовы к аттестации (≥70%)',
      cardMid: 'В прогрессе (50% – 69%)',
      cardLow: 'Готовятся (<50%)',
      teacherUnit: 'учит.',
      sortWeekly: 'Недельные баллы',
      sortAvg: 'Средний балл (%)',
      sortTests: 'Кол-во тестов',
      filterSchoolAria: 'Фильтр по школе',
      allSchools: (count) => `Все школы (${count})`,
      searchPlaceholder: 'Поиск учителя или школы...',
      colRank: 'Место',
      podiumTitle: 'Лучшие результаты',
      place: (n) => `${n}-е место`,
      colTeacher: 'Учитель',
      colWeakest: 'Раздел для закрепления',
      colTests: 'Тесты',
      colAvg: 'Средний',
      colPoints: 'Баллы/нед',
      colStatus: 'Готовность',
      youTag: '(Вы)',
      methodistTag: '· Методист',
      noResults: 'По запросу участники не найдены.',
      showingCount: (shown, total) => `Показано: ${shown} / ${total}`,
      loadMore: (count) => `Показать ещё ${count}`,
    },
    discussions: {
      title: 'Обмен опытом и разбор задач',
      subtitle: 'Решайте сложные задания аттестации вместе и делитесь методическими приёмами.',
      closeComposer: 'Закрыть форму',
      newThreadBtn: 'Создать тему',
      composerTitle: 'Новый вопрос или обсуждение',
      topicTitleLabel: 'Заголовок темы',
      topicTitlePlaceholder: 'Например: Быстрый способ решения квадратных уравнений с параметром',
      categoryLabel: 'Раздел',
      bodyLabel: 'Условие задачи или комментарий',
      bodyPlaceholder: 'Опишите условие задачи, вашу попытку решения или вопрос коллегам...',
      formulaPreview: 'Формулы будут выглядеть так:',
      validationError: 'Заголовок должен содержать минимум 4 символа, текст — минимум 6.',
      cancelBtn: 'Отмена',
      publishingBtn: 'Публикация...',
      publishBtn: 'Опубликовать',
      allFilter: 'Все',
      searchPlaceholder: 'Поиск по темам...',
      pinnedAria: 'Закреплено',
      resolvedAria: 'Решено',
      repliesUnit: 'отв.',
      emptyListTitle: 'Тем пока нет',
      emptyListDesc: 'Задайте первый вопрос или поделитесь методическим советом.',
      unpinBtn: 'Открепить',
      pinBtn: 'Закрепить сверху',
      markResolvedBtn: 'Отметить решённым',
      deleteBtn: 'Удалить',
      resolvedNotice: 'По этой теме найдено решение и обсуждение закрыто как решённое',
      repliesHeading: (count) => `Ответы и комментарии (${count})`,
      verifiedBadge: 'Решение подтверждено методистом',
      unverifyBtn: 'Снять отметку',
      verifyBtn: 'Подтвердить решение',
      noRepliesYet: 'Ответов пока нет. Напишите своё решение или комментарий.',
      replyPlaceholder: 'Напишите ответ или пояснение...',
      sendBtn: 'Отправить',
      selectThreadHint: 'Выберите тему слева или создайте новое обсуждение.',
      nowLabel: 'Сейчас',
    },
    manage: MANAGE_TEXTS.ru,
    methodist: {
      title: 'Панель методиста',
      subtitle: 'Создание ежедневных и еженедельных тестов аттестации и диагностика всех учителей математики.',
      builderTitle: 'Создать новый тест аттестации',
      builderDesc: 'Выберите задачи из готового банка или добавьте собственные авторские вопросы.',
      testTitleLabel: 'Название теста',
      testTitlePlaceholder: 'Например: Контроль 2-й недели: Стереометрия и анализ',
      typeLabel: 'Тип',
      durationLabel: 'Время (мин)',
      descLabel: 'Краткое описание',
      descPlaceholder: 'Какие темы охвачены и какой целевой балл...',
      mainTopicLabel: 'Основной раздел',
      mixedOption: 'Смешанный (все разделы)',
      customQHeading: (count) => `Добавить свой вопрос (по желанию · добавлено: ${count})`,
      qPromptPlaceholder: 'Текст вопроса (например: Найдите корни уравнения 2x² − 8 = 0)',
      optPlaceholders: ['Вариант A', 'Вариант B', 'Вариант C', 'Вариант D'],
      correctLabels: ['Верный ответ: A', 'Верный ответ: B', 'Верный ответ: C', 'Верный ответ: D'],
      explanationPlaceholder: 'Решение (краткое пояснение)',
      addQBtn: 'Добавить вопрос',
      bankHeading: (count) => `Выбор вопросов из банка (${count} выбрано)`,
      bankLoadError: 'Новая часть банка не загрузилась. Проверьте интернет и откройте страницу заново.',
      totalQCount: (count) => `Всего вопросов в тесте: ${count} / 50`,
      errFillQuestion: 'Заполните текст вопроса и все 4 варианта ответа.',
      errTitleLen: 'Название теста должно содержать минимум 3 символа.',
      errNeedQuestion: 'Выберите хотя бы 1 вопрос или добавьте новый.',
      publishedSuccess: 'Новый тест аттестации успешно опубликован и доступен всем учителям.',
      defaultDesc: 'Тест составлен методистом для подготовки к аттестации.',
      defaultExplanation: 'Вопрос добавлен методистом.',
      publishingBtn: 'Публикация...',
      publishTestBtn: 'Опубликовать тест в KAAAtest',
      publishedTestsTitle: (count) => `Тесты, опубликованные методистом (${count})`,
      noPublishedTests: 'Пока нет авторских тестов. Создайте первый еженедельный тест в форме выше.',
      matrixTitle: (count) => `Диагностическая матрица по 6 разделам (${count} учит.)`,
      matrixSub: 'Верные ответы (%)',
      colTeacher: 'Учитель',
      colAvg: 'Средний',
      emptyMatrix: 'Учителя появятся в матрице после подключения к платформе.',
    },
    adminTools: {
      title: 'Пользователи и администраторы',
      desc: 'Обнуление результатов или удаление аккаунта выбранного человека.',
      howToAdd: 'Чтобы добавить администратора, этот человек должен сначала один раз войти на сайт через Google. Затем найдите его в списке и нажмите «Сделать админом».',
      searchLabel: 'Поиск по имени или школе',
      noneFound: 'Никого не найдено.',
      mainBadge: 'Главный админ',
      adminBadge: 'Админ',
      stats: (tests, avg, points) => `Тестов: ${tests} · в среднем ${avg}% · баллов: ${points}`,
      makeAdminBtn: 'Сделать админом',
      removeAdminBtn: 'Снять права админа',
      resetBtn: 'Обнулить результаты',
      emailLabel: 'Почта Google',
      emailLoading: 'Загрузка...',
      noEmail: 'Этот человек ещё не входил на сайт, поэтому сделать его админом нельзя.',
      makeTitle: 'Сделать админом',
      makeDesc: 'Админ открывает панель методиста, добавляет и удаляет тесты, видит и может обнулить результаты всех. Добавлять других админов он не может. Имя каждый пишет сам, поэтому проверьте почту.',
      removeTitle: 'Снять права админа',
      removeDesc: 'Панель методиста для этого человека закроется. Его результаты сохранятся, позже его можно снова сделать админом.',
      resetTitle: 'Обнулить результаты',
      resetDesc: 'Будут удалены все результаты тестов и диагностики, пройденные задания, средняя оценка и баллы рейтинга. Задания начнутся с первого. Имя, школа и сообщения останутся.',
      resetConfirm: 'Я понимаю, что удалённые результаты нельзя вернуть',
      deleteBtn: 'Удалить',
      deleteTitle: 'Удалить аккаунт',
      deleteDesc: 'Имя, школа, почта и все результаты будут удалены из базы, человек исчезнет из рейтинга. Его сообщения останутся. Если он снова войдёт через Google, откроется новый пустой аккаунт.',
      deleteConfirm: 'Я понимаю, что удалённый аккаунт нельзя вернуть',
      deleteDone: (name) => `${name}: аккаунт удалён.`,
      working: 'Выполняется...',
      failed: 'Не получилось. Проверьте интернет и попробуйте ещё раз.',
      made: (name) => `${name}: теперь админ.`,
      removed: (name) => `${name}: права админа сняты.`,
      resetDone: (name) => `${name}: все результаты обнулены.`,
    },
    profileModal: {
      title: 'Данные профиля',
      closeAria: 'Закрыть',
      desc: 'Укажите полные ФИО и школу, чтобы они корректно отображались в рейтинге и обсуждениях.',
      nameLabel: 'ФИО',
      namePlaceholder: 'Например: Бахытжан Толебаев',
      schoolLabel: 'Школа или район',
      schoolPlaceholder: 'Например: г. Нукус, школа №12',
      nameError: 'ФИО должно содержать минимум 2 символа.',
      saveError: 'Ошибка при сохранении профиля.',
      cancelBtn: 'Отмена',
      savingBtn: 'Сохранение...',
      saveBtn: 'Сохранить',
    },
    errorBoundary: {
      title: 'Произошла системная ошибка',
      fallbackMsg: 'Произошла непредвиденная ошибка.',
      dbErrorPrefix: 'Ошибка базы данных',
      reloadBtn: 'Перезагрузить страницу',
    },
  },
};
