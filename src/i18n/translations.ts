export type Lang = 'en' | 'hi';

export const TRANSLATIONS = {
  en: {
    // Navbar
    navBrandSub: 'Bokaro Parks & Zoo',
    navHome: 'Home',
    navCrowd: 'Live Crowd',
    navScanner: 'Gate Scanner',
    navBookNow: 'Book Now',
    navWaitSuffix: 'm wait',

    // Hero
    heroLivePrefix: 'Live Avg QR Wait:',
    heroLessLine: 'less line',
    heroSearchPlaceholder: 'Search parks, zoo, boat or bull ride...',
    heroTitleLine1: 'Explore Bokaro',
    heroTitleLine2: 'Parks Queue-Free',
    heroSubtitle:
      'Book ₹20 park & ₹30 zoo QR passes with instant ride add-ons, check live crowd levels, and walk straight in.',
    heroExploreBtn: 'Explore Parks & Zoo',
    heroCrowdBtn: 'Check Live Crowd',

    // Bento
    bentoTitle: 'Everything You Need For A Queue-Less Day Out',
    bentoSubtitle:
      'Skip crowded counters. Let timed slots, QR gates, and Bokaro’s greenery do the rest.',
    bentoZooBadge: '₹30 Zoo Entry',
    bentoZooTitle: 'Morning Walks at Bokaro Biological Park',
    bentoZooDesc:
      'No long Sector 4 ticket queue. Scan your QR pass and step straight into Jharkhand’s largest zoo.',
    bentoBoatTitle: 'Lake Boating & Bull Ride',
    bentoBoatDesc: 'Bundle rides right inside your QR pass.',
    bentoRopeTitle: 'Rope Ascending & Forest Trails',
    bentoRopeDesc: 'Timed slots prevent crowded ride decks.',
    bentoBannerTitle: 'Moments worth remembering',
    bentoBannerDesc:
      'Golden sunsets at Garga Dam — spend time with family, not in ticket lines.',
    bentoBannerBtn: 'Book ₹20 Pass',

    // Featured Passes
    featuredEyebrow: 'Featured Passes',
    featuredTitle: 'Parks & zoo open today in Bokaro',
    filterAll: 'All',
    filterZoo: 'Zoo',
    filterParks: 'Parks',
    filterBoat: 'Boat Riding',
    filterBull: 'Bull Ride',
    filterRope: 'Rope Ascending',
    reviews: 'Reviews',
    qrExpressGate: 'QR Express Gate',
    perEntry: '/ Entry',
    bookPass: 'Book Pass',
    waitMin: 'm wait',

    // Destinations
    destTitle: 'Where do you want to explore?',
    destSubtitle:
      'Handpicked Bokaro destinations for wildlife mornings, island boating, and sunset dam picnics.',
    bookedToday: '+ booked today',
    bookAnyCta: 'Book Any Park & Ride Pass',

    // How it works
    howEyebrow: 'Simple & Fast',
    howTitle: 'How Queue-Less Entry Works',
    howCta: 'Book Your Pass',
    howStep1Title: 'Choose Park & Rides',
    howStep1Desc:
      'Pick J.N. Zoo, City Park, Garga Dam or Surya Surovar Park, add Boat, Bull or Rope rides, and choose a quieter slot.',
    howStep2Title: 'Get Instant QR Pass',
    howStep2Desc:
      'Download or print your single QR pass — automatically routed to the least crowded gate right now.',
    howStep3Title: 'Scan & Walk Straight In',
    howStep3Desc:
      'Skip the paper-ticket counter completely and enter through the Express QR lane in under a second.',

    // Footer
    footerTagline: 'Queue-less Parks & Zoo · Bokaro Steel City',
    footerInfo: 'Open daily · Instant QR entry · Parks',
    footerZoo: 'Zoo',

    // Live Crowd / Operations
    crowdEyebrow: 'Updated Live Every Few Seconds',
    crowdTitle: 'Live Crowd & Wait Times',
    crowdSubtitle:
      'See how busy Bokaro’s park and zoo gates are right now before you step out.',
    refresh: 'Refresh',
    bookFastBtn: 'Book Fast QR Pass',
    kpiAvgWait: 'Average QR Wait',
    kpiVsCounter: 'vs.',
    kpiCounterSuffix: 'min at ticket counter',
    kpiTimeSaved: 'Time You Save',
    kpiLess: 'less',
    kpiShorterWait: 'Shorter wait with online QR pass',
    kpiFastest: 'Fastest Entrance Now',
    kpiOnlyWait: 'Only ~',
    kpiVisitors: 'Visitors Today',
    kpiInsideSuffix: 'already inside the park',
    entranceStatusTitle: 'Entrance Status Right Now',
    expressLanes: 'express QR lanes',
    peopleWaiting: 'people waiting',
    crowdLevel: 'Crowd level',
    full: 'full',
    statusFastest: 'Fastest',
    statusOpen: 'Open & Fast',
    statusModerate: 'Moderate Crowd',
    statusBusy: 'Very Busy',
    saveMin: 'Save ~',
    chartWaitTitle: 'Best Time to Visit (Wait Time by Hour)',
    chartWaitSub: 'Compare standing at the ticket counter vs. walking in with a QR pass',
    chartCounterLegend: 'Ticket Counter Line (min)',
    chartQrLegend: 'Online QR Pass (min)',
    chartGateTitle: 'How Busy Is Each Gate?',
    chartGateSub: 'Lower percentage means a faster walk inside',
    ctaSkipTitle: 'Skip the afternoon rush today',
    ctaSkipDesc:
      'Book an off-peak slot online and save both time and up to 15% on entry tickets.',
    ctaReserve: 'Reserve Your Pass',

    // Book Pass
    bookEyebrow: 'Timed Entry + Ride Bundles',
    bookTitle: 'Reserve Your Bokaro Pass',
    step1Park: 'Choose Park or Zoo',
    step2Rides: 'Add Rides & Activities (Optional)',
    perGuestPrice: 'Price per guest',
    perGuestShort: '/ guest',
    step3Slot: 'Select Smart Entry Slot',
    step4Guests: 'Guests & Details',
    adults: 'Adults',
    children: 'Children',
    seniors: 'Seniors',
    fullNamePlaceholder: 'Full Name (e.g., Shreya Sinha)',
    emailPlaceholder: 'Email (for QR delivery)',
    fastLaneTitle: 'Fast-Lane QR Priority',
    fastLaneDesc: 'Guaranteed ~1 min walk-through turnstile access',
    passSummary: 'Pass Summary',
    location: 'Location',
    slot: 'Slot',
    assignedGate: 'Assigned Gate',
    guests: 'Guests',
    counterLineWait: 'Counter line wait',
    qrGateWait: 'QR gate wait',
    saves: 'saves ~',
    entryTickets: 'Entry Tickets',
    offPeakDiscount: 'Off-peak Discount',
    ridesLabel: 'Rides',
    totalPayable: 'Total Payable',
    generatingPass: 'Generating Pass…',
    generateQrBtn: 'Generate QR Pass',
    passReadyTitle: 'Your QR Express Pass is Ready!',
    passReadyDesc: 'Show this QR code at the assigned gate for fast, queue-less entry. Booking ID:',
    includedRides: 'Included Rides',
    downloadQr: 'Download QR PNG',
    printPass: 'Print Pass',
    scanAtGate: 'Scan at Gate',
    bookAnother: 'Book Another',

    // Gate Scanner
    scannerEyebrow: 'Staff Turnstile Console',
    scannerTitle: 'Express Gate QR Scanner',
    chimeOn: 'Chime On',
    muted: 'Muted',
    activeTurnstile: 'Active Turnstile',
    scanPlaceholder: 'Scan QR or type Booking ID (e.g. BK-2043)',
    validating: 'Validating…',
    verifyPass: 'Verify Pass',
    scannerHint:
      'Click any active Bokaro pass on the right for an instant check-in test. Valid passes open the gate in under 1 second.',
    recentScans: 'Recent Turnstile Scans',
    activePasses: 'Active Passes',
    oneClickTest: 'One-click test check-in',
    openSuffix: 'open',
    scan: 'Scan',
    rescan: 'Re-scan',
  },
  hi: {
    // Navbar
    navBrandSub: 'बोकारो पार्क एवं चिड़ियाघर',
    navHome: 'होम',
    navCrowd: 'लाइव भीड़',
    navScanner: 'गेट स्कैनर',
    navBookNow: 'टिकट बुक करें',
    navWaitSuffix: 'मि प्रतीक्षा',

    // Hero
    heroLivePrefix: 'औसत QR प्रतीक्षा:',
    heroLessLine: 'कम लाइन',
    heroSearchPlaceholder: 'पार्क, चिड़ियाघर, बोट या बुल राइड खोजें...',
    heroTitleLine1: 'बोकारो के पार्क घूमें',
    heroTitleLine2: 'बिना किसी लाइन के',
    heroSubtitle:
      '₹20 पार्क और ₹30 चिड़ियाघर का QR पास बुक करें, राइड्स जोड़ें, लाइव भीड़ देखें और सीधे अंदर जाएँ।',
    heroExploreBtn: 'पार्क और चिड़ियाघर देखें',
    heroCrowdBtn: 'लाइव भीड़ देखें',

    // Bento
    bentoTitle: 'बिना लाइन की सैर के लिए सब कुछ एक जगह',
    bentoSubtitle:
      'भीड़-भाड़ वाले काउंटर छोड़ें। टाइम-स्लॉट, QR गेट और बोकारो की हरियाली का आनंद लें।',
    bentoZooBadge: '₹30 चिड़ियाघर प्रवेश',
    bentoZooTitle: 'बोकारो बायोलॉजिकल पार्क में सुबह की सैर',
    bentoZooDesc:
      'सेक्टर 4 की लंबी लाइन से बचें। अपना QR पास स्कैन करें और सीधे झारखंड के सबसे बड़े चिड़ियाघर में प्रवेश करें।',
    bentoBoatTitle: 'लेक बोटिंग और बुल राइड',
    bentoBoatDesc: 'अपने QR पास के साथ ही राइड्स बुक करें।',
    bentoRopeTitle: 'रोप क्लाइम्बिंग और नेचर ट्रेल',
    bentoRopeDesc: 'टाइम-स्लॉट से राइड डेक पर भी भीड़ नहीं रहती।',
    bentoBannerTitle: 'यादगार पल परिवार के साथ',
    bentoBannerDesc:
      'गरगा डैम की सुनहरी शाम — टिकट लाइन में नहीं, परिवार के साथ समय बिताएँ।',
    bentoBannerBtn: '₹20 पास बुक करें',

    // Featured Passes
    featuredEyebrow: 'प्रमुख पास',
    featuredTitle: 'आज बोकारो में खुले पार्क और चिड़ियाघर',
    filterAll: 'सभी',
    filterZoo: 'चिड़ियाघर',
    filterParks: 'पार्क',
    filterBoat: 'बोटिंग',
    filterBull: 'बुल राइड',
    filterRope: 'रोप क्लाइम्बिंग',
    reviews: 'समीक्षाएँ',
    qrExpressGate: 'QR एक्सप्रेस गेट',
    perEntry: '/ प्रवेश',
    bookPass: 'पास बुक करें',
    waitMin: 'मि प्रतीक्षा',

    // Destinations
    destTitle: 'आप आज कहाँ घूमना चाहते हैं?',
    destSubtitle:
      'वन्यजीव सैर, झील में बोटिंग और गरगा डैम पिकनिक के लिए बोकारो के पसंदीदा स्थान।',
    bookedToday: '+ आज बुक हुए',
    bookAnyCta: 'किसी भी पार्क या राइड का पास बुक करें',

    // How it works
    howEyebrow: 'आसान और तेज़',
    howTitle: 'बिना लाइन प्रवेश कैसे काम करता है',
    howCta: 'अपना पास बुक करें',
    howStep1Title: 'पार्क, राइड्स और स्लॉट चुनें',
    howStep1Desc:
      'जे.एन. ज़ू, सिटी पार्क, गरगा डैम या सूर्य सरोवर पार्क चुनें, राइड्स जोड़ें और कम भीड़ वाला स्लॉट चुनें।',
    howStep2Title: 'तुरंत QR पास पाएँ',
    howStep2Desc:
      'अपना सिंगल QR पास डाउनलोड या प्रिंट करें — यह आपको सबसे कम भीड़ वाले गेट पर भेजता है।',
    howStep3Title: 'स्कैन करें और सीधे अंदर जाएँ',
    howStep3Desc:
      'टिकट काउंटर की लाइन पूरी तरह छोड़ें और एक्सप्रेस QR लेन से 1 सेकंड में प्रवेश करें।',

    // Footer
    footerTagline: 'बिना लाइन पार्क एवं चिड़ियाघर · बोकारो स्टील सिटी',
    footerInfo: 'प्रतिदिन खुला · तुरंत QR प्रवेश · पार्क',
    footerZoo: 'चिड़ियाघर',

    // Live Crowd / Operations
    crowdEyebrow: 'हर कुछ सेकंड में लाइव अपडेट',
    crowdTitle: 'लाइव भीड़ और प्रतीक्षा समय',
    crowdSubtitle:
      'घर से निकलने से पहले देखें कि बोकारो के किस पार्क गेट पर कितनी भीड़ है।',
    refresh: 'रिफ्रेश',
    bookFastBtn: 'फ़ास्ट QR पास बुक करें',
    kpiAvgWait: 'औसत QR प्रतीक्षा',
    kpiVsCounter: 'काउंटर पर',
    kpiCounterSuffix: 'मिनट की तुलना में',
    kpiTimeSaved: 'आपका समय बचा',
    kpiLess: 'कम समय',
    kpiShorterWait: 'ऑनलाइन QR पास से तेज़ प्रवेश',
    kpiFastest: 'सबसे तेज़ गेट अभी',
    kpiOnlyWait: 'सिर्फ़ ~',
    kpiVisitors: 'आज के विज़िटर्स',
    kpiInsideSuffix: 'पार्क के अंदर पहुँच चुके हैं',
    entranceStatusTitle: 'सभी गेट की वर्तमान स्थिति',
    expressLanes: 'एक्सप्रेस QR लेन',
    peopleWaiting: 'लोग कतार में',
    crowdLevel: 'भीड़ का स्तर',
    full: 'भरा हुआ',
    statusFastest: 'सबसे तेज़',
    statusOpen: 'खुला व तेज़',
    statusModerate: 'मध्यम भीड़',
    statusBusy: 'ज़्यादा भीड़',
    saveMin: 'बचाएँ ~',
    chartWaitTitle: 'घूमने का सबसे अच्छा समय (प्रति घंटा प्रतीक्षा)',
    chartWaitSub: 'टिकट काउंटर की लाइन बनाम ऑनलाइन QR पास से प्रवेश की तुलना',
    chartCounterLegend: 'काउंटर लाइन (मिनट)',
    chartQrLegend: 'ऑनलाइन QR पास (मिनट)',
    chartGateTitle: 'कौन-सा गेट कितना व्यस्त है?',
    chartGateSub: 'कम प्रतिशत का मतलब जल्दी प्रवेश',
    ctaSkipTitle: 'आज दोपहर की भीड़ से बचें',
    ctaSkipDesc:
      'ऑनलाइन कम-भीड़ वाला स्लॉट बुक करें और समय के साथ 15% तक की छूट पाएँ।',
    ctaReserve: 'अपना पास बुक करें',

    // Book Pass
    bookEyebrow: 'टाइम-स्लॉट + राइड बंडल',
    bookTitle: 'अपना बोकारो पास बुक करें',
    step1Park: 'पार्क या चिड़ियाघर चुनें',
    step2Rides: 'राइड्स और गतिविधियाँ जोड़ें (वैकल्पिक)',
    perGuestPrice: 'प्रति व्यक्ति शुल्क',
    perGuestShort: '/ व्यक्ति',
    step3Slot: 'स्मार्ट प्रवेश स्लॉट चुनें',
    step4Guests: 'सदस्य एवं विवरण',
    adults: 'वयस्क',
    children: 'बच्चे',
    seniors: 'वरिष्ठ नागरिक',
    fullNamePlaceholder: 'पूरा नाम (जैसे: श्रेया सिन्हा)',
    emailPlaceholder: 'ईमेल (QR पास भेजने के लिए)',
    fastLaneTitle: 'फ़ास्ट-लेन QR प्राथमिकता',
    fastLaneDesc: '~1 मिनट में सीधी टर्नस्टाइल एंट्री',
    passSummary: 'पास विवरण',
    location: 'स्थान',
    slot: 'स्लॉट',
    assignedGate: 'निर्धारित गेट',
    guests: 'सदस्य',
    counterLineWait: 'काउंटर प्रतीक्षा',
    qrGateWait: 'QR गेट प्रतीक्षा',
    saves: 'बचत ~',
    entryTickets: 'प्रवेश टिकट',
    offPeakDiscount: 'ऑफ़-पीक छूट',
    ridesLabel: 'राइड्स',
    totalPayable: 'कुल देय राशि',
    generatingPass: 'पास बन रहा है…',
    generateQrBtn: 'QR पास बनाएँ',
    passReadyTitle: 'आपका QR एक्सप्रेस पास तैयार है!',
    passReadyDesc: 'निर्धारित गेट पर यह QR कोड दिखाकर बिना लाइन प्रवेश करें। बुकिंग ID:',
    includedRides: 'शामिल राइड्स',
    downloadQr: 'QR PNG डाउनलोड करें',
    printPass: 'पास प्रिंट करें',
    scanAtGate: 'गेट पर स्कैन करें',
    bookAnother: 'एक और बुक करें',

    // Gate Scanner
    scannerEyebrow: 'स्टाफ़ टर्नस्टाइल कंसोल',
    scannerTitle: 'एक्सप्रेस गेट QR स्कैनर',
    chimeOn: 'ध्वनि चालू',
    muted: 'म्यूट',
    activeTurnstile: 'सक्रिय टर्नस्टाइल',
    scanPlaceholder: 'QR स्कैन करें या बुकिंग ID लिखें (जैसे BK-2043)',
    validating: 'जाँच हो रही है…',
    verifyPass: 'पास सत्यापित करें',
    scannerHint:
      'तुरंत टेस्ट करने के लिए दाईं ओर किसी भी सक्रिय बोकारो पास पर क्लिक करें। वैध पास 1 सेकंड से कम में गेट खोल देते हैं।',
    recentScans: 'हालिया स्कैन रिकॉर्ड',
    activePasses: 'सक्रिय पास',
    oneClickTest: 'एक-क्लिक चेक-इन टेस्ट',
    openSuffix: 'खुले',
    scan: 'स्कैन',
    rescan: 'दोबारा स्कैन',
  },
} as const;

export type TranslationKey = keyof typeof TRANSLATIONS.en;

export const ZONE_NAMES_HI: Record<string, string> = {
  'jn-zoo': 'जवाहरलाल नेहरू बायोलॉजिकल पार्क (ज़ू)',
  'city-park': 'सिटी पार्क',
  'garga-dam': 'गरगा डैम इको पार्क',
  'sec11-park': 'सूर्य सरोवर पार्क',
};

export const RIDE_NAMES_HI: Record<string, string> = {
  'boat-riding': 'बोटिंग',
  'bull-ride': 'बुल राइड',
  'rope-ascending': 'रोप क्लाइम्बिंग',
  'toy-train': 'मोगली एक्सप्रेस',
};

export const BADGE_HI: Record<string, string> = {
  'Flagship Zoo': 'प्रमुख चिड़ियाघर',
  'Most Popular': 'सबसे लोकप्रिय',
  'Sunset Escape': 'सनसेट पॉइंट',
  'Tiranga Park': 'तिरंगा पार्क',
};

export const GATE_NAMES_HI: Record<string, string> = {
  'sector4-main': 'सेक्टर 4 ज़ू गेट',
  'citypark-north': 'सिटी पार्क गेट',
  'garga-south': 'गरगा डैम गेट',
  'east-qr-express': 'ईस्ट QR एक्सप्रेस',
};
