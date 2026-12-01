import { createContext, useContext, useState, useCallback, useEffect, useRef } from "react";
import { selectBestVoice, pickSpeakableText } from "@/utils/voiceHelpers";

export const LANGUAGES = [
  { code: "hi", native: "हिन्दी", english: "Hindi", label: "हिन्दी (Hindi)", speechLang: "hi-IN" },
  { code: "pa", native: "ਪੰਜਾਬੀ", english: "Punjabi", label: "ਪੰਜਾਬੀ (Punjabi)", speechLang: "pa-IN" },
  { code: "mr", native: "मराठी", english: "Marathi", label: "मराठी (Marathi)", speechLang: "mr-IN" },
  { code: "ta", native: "தமிழ்", english: "Tamil", label: "தமிழ் (Tamil)", speechLang: "ta-IN" },
  { code: "te", native: "తెలుగు", english: "Telugu", label: "తెలుగు (Telugu)", speechLang: "te-IN" },
  { code: "bn", native: "বাংলা", english: "Bengali", label: "বাংলা (Bengali)", speechLang: "bn-IN" },
];

const TRANSLATIONS = {
  hi: {
    brandSub: "एग्रोमंडी",
    navHome: "होम",
    navFindMandi: "मंडी खोजें",
    navPrices: "बाज़ार भाव",
    navWeather: "मौसम",
    helpline: "हेल्पलाइन",
    heroTitle: "अपनी फसल का सबसे अच्छा दाम पाएं",
    heroSubtitle: "Get the Best Price for Your Crops",
    ctaFindMandi: "सबसे अच्छी मंडी खोजें",
    ctaPrices: "आज के भाव देखें",
    speakAsk: "बोलकर पूछें",
    speakShort: "बोलें",
    statMandis: "मंडियां",
    statIncome: "ज़्यादा कमाई",
    statWeather: "मौसम जानकारी",
    statFree: "मुफ़्त सेवा",
    findMandiBanner: "सबसे अच्छी मंडी खोजें",
    stepLocation: "1. आपका स्थान",
    autoDetect: "मेरी जगह अपने आप चुनें",
    villagePlaceholder: "गाँव / शहर",
    districtPlaceholder: "ज़िला",
    statePlaceholder: "राज्य चुनें",
    stepCrop: "2. फसल चुनें",
    quintal: "क्विंटल",
    freshness: "ताज़गी",
    stepTransport: "3. गाड़ी और दूरी",
    transportAvail: "गाड़ी उपलब्ध",
    storageAvail: "स्टोरेज उपलब्ध",
    distanceRange: "दूरी का दायरा",
    submitFindMandi: "सबसे अच्छी मंडी दिखाएं",
    needHelpTitle: "सहायता चाहिए?",
    freeHelplineSub: "मुफ़्त सहायता - 24/7",
    pricesBanner: "आज के बाज़ार भाव",
    refresh: "ताज़ा करें",
    searchCropPlaceholder: "फसल का नाम बोलें या खोजें / Search Crop Name...",
    topGainers: "आज दाम बढ़े",
    topLosers: "आज दाम घटे",
    allPrices: "सभी फसलों के भाव",
    weatherBanner: "मौसम की जानकारी",
    getWeather: "मौसम देखें",
    humidity: "नमी",
    rain: "बारिश",
    wind: "हवा",
    uvIndex: "धूप",
    forecast7Days: "7 दिनों का मौसम",
    today: "आज",
    tomorrow: "कल",
    farmingAdvisory: "खेती की सलाह",
    irrigationTitle: "सिंचाई सलाह",
    irrigationMsg: "सिंचाई के लिए सही समय",
    protectionTitle: "फसल सुरक्षा",
    protectionMsg: "कीटों और रोगों से सुरक्षा",
    harvestTitle: "कटाई का समय",
    harvestMsg: "कटाई के लिए उत्तम मौसम",
  },
  pa: {
    brandSub: "ਐਗਰੋਮੰਡੀ",
    navHome: "ਹੋਮ",
    navFindMandi: "ਮੰਡੀ ਲੱਭੋ",
    navPrices: "ਬਾਜ਼ਾਰ ਭਾਅ",
    navWeather: "ਮੌਸਮ",
    helpline: "ਹੈਲਪਲਾਈਨ",
    heroTitle: "ਆਪਣੀ ਫ਼ਸਲ ਦਾ ਸਭ ਤੋਂ ਵਧੀਆ ਭਾਅ ਪਾਓ",
    heroSubtitle: "Get the Best Price for Your Crops",
    ctaFindMandi: "ਸਭ ਤੋਂ ਵਧੀਆ ਮੰਡੀ ਲੱਭੋ",
    ctaPrices: "ਅੱਜ ਦੇ ਭਾਅ ਦੇਖੋ",
    speakAsk: "ਬੋਲ ਕੇ ਪੁੱਛੋ",
    speakShort: "ਬੋਲੋ",
    statMandis: "ਮੰਡੀਆਂ",
    statIncome: "ਵੱਧ ਕਮਾਈ",
    statWeather: "ਮੌਸਮ ਜਾਣਕਾਰੀ",
    statFree: "ਮੁਫ਼ਤ ਸੇਵਾ",
    findMandiBanner: "ਸਭ ਤੋਂ ਵਧੀਆ ਮੰਡੀ ਲੱਭੋ",
    stepLocation: "1. ਤੁਹਾਡਾ ਟਿਕਾਣਾ",
    autoDetect: "ਮੇਰੀ ਥਾਂ ਆਪਣੇ ਆਪ ਚੁਣੋ",
    villagePlaceholder: "ਪਿੰਡ / ਸ਼ਹਿਰ",
    districtPlaceholder: "ਜ਼ਿਲ੍ਹਾ",
    statePlaceholder: "ਰਾਜ ਚੁਣੋ",
    stepCrop: "2. ਫ਼ਸਲ ਚੁਣੋ",
    quintal: "ਕੁਇੰਟਲ",
    freshness: "ਤਾਜ਼ਗੀ",
    stepTransport: "3. ਗੱਡੀ ਅਤੇ ਦੂਰੀ",
    transportAvail: "ਗੱਡੀ ਉਪਲਬਧ",
    storageAvail: "ਸਟੋਰੇਜ ਉਪਲਬਧ",
    distanceRange: "ਦੂਰੀ ਦਾ ਘੇਰਾ",
    submitFindMandi: "ਸਭ ਤੋਂ ਵਧੀਆ ਮੰਡੀਆਂ ਦਿਖਾਓ",
    needHelpTitle: "ਮਦਦ ਚਾਹੀਦੀ ਹੈ?",
    freeHelplineSub: "ਮੁਫ਼ਤ ਸਹਾਇਤਾ - 24/7",
    pricesBanner: "ਅੱਜ ਦੇ ਬਾਜ਼ਾਰ ਭਾਅ",
    refresh: "ਤਾਜ਼ਾ ਕਰੋ",
    searchCropPlaceholder: "ਫ਼ਸਲ ਦਾ ਨਾਮ ਬੋਲੋ ਜਾਂ ਲੱਭੋ / Search Crop Name...",
    topGainers: "ਅੱਜ ਭਾਅ ਵਧੇ",
    topLosers: "ਅੱਜ ਭਾਅ ਘਟੇ",
    allPrices: "ਸਾਰੀਆਂ ਫ਼ਸਲਾਂ ਦੇ ਭਾਅ",
    weatherBanner: "ਮੌਸਮ ਦੀ ਜਾਣਕਾਰੀ",
    getWeather: "ਮੌਸਮ ਦੇਖੋ",
    humidity: "ਨਮੀ",
    rain: "ਮੀਂਹ",
    wind: "ਹਵਾ",
    uvIndex: "ਧੁੱਪ",
    forecast7Days: "7 ਦਿਨਾਂ ਦਾ ਮੌਸਮ",
    today: "ਅੱਜ",
    tomorrow: "ਕੱਲ੍ਹ",
    farmingAdvisory: "ਖੇਤੀ ਦੀ ਸਲਾਹ",
    irrigationTitle: "ਸਿੰਚਾਈ ਸਲਾਹ",
    irrigationMsg: "ਸਿੰਚਾਈ ਲਈ ਸਹੀ ਸਮਾਂ",
    protectionTitle: "ਫ਼ਸਲ ਸੁਰੱਖਿਆ",
    protectionMsg: "ਕੀੜਿਆਂ ਅਤੇ ਰੋਗਾਂ ਤੋਂ ਬਚਾਅ",
    harvestTitle: "ਵਾਢੀ ਦਾ ਸਮਾਂ",
    harvestMsg: "ਵਾਢੀ ਲਈ ਵਧੀਆ ਮੌਸਮ",
  },
  mr: {
    brandSub: "ॲग्रोमंडी",
    navHome: "होम",
    navFindMandi: "मंडी शोधा",
    navPrices: "बाजार भाव",
    navWeather: "हवामान",
    helpline: "हेल्पलाइन",
    heroTitle: "तुमच्या पिकाला सर्वोत्तम भाव मिळवा",
    heroSubtitle: "Get the Best Price for Your Crops",
    ctaFindMandi: "सर्वोत्तम मंडी शोधा",
    ctaPrices: "आजचे भाव पहा",
    speakAsk: "बोलून विचारा",
    speakShort: "बोला",
    statMandis: "मंड्या",
    statIncome: "जास्त उत्पन्न",
    statWeather: "हवामान माहिती",
    statFree: "मोफत सेवा",
    findMandiBanner: "सर्वोत्तम मंडी शोधा",
    stepLocation: "1. तुमचे ठिकाण",
    autoDetect: "माझे ठिकाण आपोआप शोधा",
    villagePlaceholder: "गाव / शहर",
    districtPlaceholder: "जिल्हा",
    statePlaceholder: "राज्य निवडा",
    stepCrop: "2. पीक निवडा",
    quintal: "क्विंटल",
    freshness: "ताजेपणा",
    stepTransport: "3. वाहन आणि अंतर",
    transportAvail: "वाहन उपलब्ध",
    storageAvail: "स्टोरेज उपलब्ध",
    distanceRange: "अंतराची मर्यादा",
    submitFindMandi: "सर्वोत्तम मंडी दाखवा",
    needHelpTitle: "मदत हवी आहे?",
    freeHelplineSub: "मोफत मदत - 24/7",
    pricesBanner: "आजचे बाजार भाव",
    refresh: "ताजे करा",
    searchCropPlaceholder: "पिकाचे नाव बोला किंवा शोधा / Search Crop Name...",
    topGainers: "आज भाव वाढले",
    topLosers: "आज भाव घसरले",
    allPrices: "सर्व पिकांचे भाव",
    weatherBanner: "हवामानाची माहिती",
    getWeather: "हवामान पहा",
    humidity: "आर्द्रता",
    rain: "पाऊस",
    wind: "वारा",
    uvIndex: "ऊन्ह",
    forecast7Days: "7 दिवसांचा अंदाज",
    today: "आज",
    tomorrow: "उद्या",
    farmingAdvisory: "शेती सल्ला",
    irrigationTitle: "सिंचन सल्ला",
    irrigationMsg: "सिंचनासाठी योग्य वेळ",
    protectionTitle: "पीक संरक्षण",
    protectionMsg: "कीड व रोगांपासून संरक्षण",
    harvestTitle: "कापणीची वेळ",
    harvestMsg: "कापणीसाठी उत्तम हवामान",
  },
  ta: {
    brandSub: "அக்ரோமண்டி",
    navHome: "முகப்பு",
    navFindMandi: "மண்டி தேடு",
    navPrices: "சந்தை விலை",
    navWeather: "வானிலை",
    helpline: "உதவி எண்",
    heroTitle: "உங்கள் பயிருக்கு சிறந்த விலையைப் பெறுங்கள்",
    heroSubtitle: "Get the Best Price for Your Crops",
    ctaFindMandi: "சிறந்த மண்டியைத் தேடு",
    ctaPrices: "இன்றைய விலை பார்க்க",
    speakAsk: "பேசி கேளுங்கள்",
    speakShort: "பேசு",
    statMandis: "மண்டிகள்",
    statIncome: "அதிக வருமானம்",
    statWeather: "வானிலை தகவல்",
    statFree: "இலவச சேவை",
    findMandiBanner: "சிறந்த மண்டியைத் தேடுங்கள்",
    stepLocation: "1. உங்கள் இடம்",
    autoDetect: "என் இடத்தை தானாகக் கண்டறி",
    villagePlaceholder: "கிராமம் / நகரம்",
    districtPlaceholder: "மாவட்டம்",
    statePlaceholder: "மாநிலம் தேர்வு",
    stepCrop: "2. பயிர் தேர்வு",
    quintal: "குவிண்டால்",
    freshness: "தரம்",
    stepTransport: "3. வாகனம் மற்றும் தூரம்",
    transportAvail: "வாகனம் உள்ளது",
    storageAvail: "சேமிப்பு உள்ளது",
    distanceRange: "தூர எல்லை",
    submitFindMandi: "சிறந்த மண்டிகளைக் காட்டு",
    needHelpTitle: "உதவி தேவையா?",
    freeHelplineSub: "இலவச உதவி - 24/7",
    pricesBanner: "இன்றைய சந்தை விலைகள்",
    refresh: "புதுப்பிக்க",
    searchCropPlaceholder: "பயிர் பெயரைப் பேசவும் / தேடவும் / Search Crop...",
    topGainers: "விலை உயர்ந்தவை",
    topLosers: "விலை குறைந்தவை",
    allPrices: "அனைத்து பயிர் விலைகள்",
    weatherBanner: "வானிலை முன்னறிவிப்பு",
    getWeather: "வானிலை பார்",
    humidity: "ஈரப்பதம்",
    rain: "மழை",
    wind: "காற்று",
    uvIndex: "வெயில்",
    forecast7Days: "7 நாள் வானிலை",
    today: "இன்று",
    tomorrow: "நாளை",
    farmingAdvisory: "விவசாய ஆலோசனை",
    irrigationTitle: "நீர்ப்பாசன ஆலோசனை",
    irrigationMsg: "நீர்ப்பாசனத்திற்கு ஏற்ற நேரம்",
    protectionTitle: "பயிர் பாதுகாப்பு",
    protectionMsg: "பூச்சி மற்றும் நோயிலிருந்து பாதுகாப்பு",
    harvestTitle: "அறுவடை நேரம்",
    harvestMsg: "அறுவடைக்கு ஏற்ற வானிலை",
  },
  te: {
    brandSub: "ఆగ్రోమండి",
    navHome: "హోమ్",
    navFindMandi: "మండి వెతకండి",
    navPrices: "మార్కెట్ ధరలు",
    navWeather: "వాతావరణం",
    helpline: "హెల్ప్‌లైన్",
    heroTitle: "మీ పంటకు ఉత్తమ ధరను పొందండి",
    heroSubtitle: "Get the Best Price for Your Crops",
    ctaFindMandi: "ఉత్తమ మండిని వెతకండి",
    ctaPrices: "నేటి ధరలు చూడండి",
    speakAsk: "మాట్లాడి అడగండి",
    speakShort: "మాట్లాడు",
    statMandis: "మండీలు",
    statIncome: "ఎక్కువ ఆదాయం",
    statWeather: "వాతావరణ సమాచారం",
    statFree: "ఉచిత సేవ",
    findMandiBanner: "ఉత్తమ మండిని వెతకండి",
    stepLocation: "1. మీ ప్రదేశం",
    autoDetect: "నా స్థలాన్ని ఆటోమేటిక్‌గా గుర్తించు",
    villagePlaceholder: "గ్రామం / పట్టణం",
    districtPlaceholder: "జిల్లా",
    statePlaceholder: "రాష్ట్రం ఎంచుకోండి",
    stepCrop: "2. పంట ఎంచుకోండి",
    quintal: "క్వింటాల్",
    freshness: "నాణ్యత",
    stepTransport: "3. వాహనం మరియు దూరం",
    transportAvail: "వాహనం ఉంది",
    storageAvail: "నిల్వ ఉంది",
    distanceRange: "దూర పరిమితి",
    submitFindMandi: "ఉత్తమ మండీలు చూపించు",
    needHelpTitle: "సహాయం కావాలా?",
    freeHelplineSub: "ఉచిత సహాయం - 24/7",
    pricesBanner: "నేటి మార్కెట్ ధరలు",
    refresh: "రిఫ్రెష్",
    searchCropPlaceholder: "పంట పేరు చెప్పండి లేదా వెతకండి / Search Crop...",
    topGainers: "ధర పెరిగినవి",
    topLosers: "ధర తగ్గినవి",
    allPrices: "అన్ని పంటల ధరలు",
    weatherBanner: "వాతావరణ సమాచారం",
    getWeather: "వాతావరణం చూడు",
    humidity: "తేమ",
    rain: "వర్షం",
    wind: "గాలి",
    uvIndex: "ఎండ",
    forecast7Days: "7 రోజుల వాతావరణం",
    today: "ఈరోజు",
    tomorrow: "రేపు",
    farmingAdvisory: "వ్యవసాయ సలహా",
    irrigationTitle: "నీటిపారుదల సలహా",
    irrigationMsg: "నీరు పెట్టడానికి సరైన సమయం",
    protectionTitle: "పంట రక్షణ",
    protectionMsg: "తెగుళ్లు మరియు వ్యాధుల నుండి రక్షణ",
    harvestTitle: "కోత సమయం",
    harvestMsg: "కోతకు అనుకూలమైన వాతావరణం",
  },
  bn: {
    brandSub: "অ্যাগ্রোমন্ডি",
    navHome: "হোম",
    navFindMandi: "মন্ডি খুঁজুন",
    navPrices: "বাজার দর",
    navWeather: "আবহাওয়া",
    helpline: "হেল্পলাইন",
    heroTitle: "আপনার ফসলের সেরা দাম পান",
    heroSubtitle: "Get the Best Price for Your Crops",
    ctaFindMandi: "সেরা মন্ডি খুঁজুন",
    ctaPrices: "আজকের দাম দেখুন",
    speakAsk: "বলে জিজ্ঞাসা করুন",
    speakShort: "বলুন",
    statMandis: "মন্ডি",
    statIncome: "বেশি আয়",
    statWeather: "আবহাওয়া তথ্য",
    statFree: "বিনামূল্যে সেবা",
    findMandiBanner: "সেরা মন্ডি খুঁজুন",
    stepLocation: "1. আপনার অবস্থান",
    autoDetect: "আমার অবস্থান স্বয়ংক্রিয়ভাবে খুঁজুন",
    villagePlaceholder: "গ্রাম / শহর",
    districtPlaceholder: "জেলা",
    statePlaceholder: "রাজ্য বেছে নিন",
    stepCrop: "2. ফসল বেছে নিন",
    quintal: "কুইন্টাল",
    freshness: "তাজা ভাব",
    stepTransport: "3. গাড়ি ও দূরত্ব",
    transportAvail: "গাড়ি উপলব্ধ",
    storageAvail: "স্টোরেজ উপলব্ধ",
    distanceRange: "দূরত্বের সীমা",
    submitFindMandi: "সেরা মন্ডি দেখান",
    needHelpTitle: "সাহায্য চাই?",
    freeHelplineSub: "বিনামূল্যে সহায়তা - 24/7",
    pricesBanner: "আজকের বাজার দর",
    refresh: "রিফ্রেশ",
    searchCropPlaceholder: "ফসলের নাম বলুন বা খুঁজুন / Search Crop Name...",
    topGainers: "আজ দাম বেড়েছে",
    topLosers: "আজ দাম কমেছে",
    allPrices: "সব ফসলের দাম",
    weatherBanner: "আবহাওয়ার পূর্বাভাস",
    getWeather: "আবহাওয়া দেখুন",
    humidity: "আর্দ্রতা",
    rain: "বৃষ্টি",
    wind: "বাতাস",
    uvIndex: "রোদ",
    forecast7Days: "৭ দিনের আবহাওয়া",
    today: "আজ",
    tomorrow: "আগামীকাল",
    farmingAdvisory: "চাষের পরামর্শ",
    irrigationTitle: "সেচ পরামর্শ",
    irrigationMsg: "সেচের জন্য উপযুক্ত সময়",
    protectionTitle: "ফসল সুরক্ষা",
    protectionMsg: "পোকামাকড় ও রোগ থেকে সুরক্ষা",
    harvestTitle: "ফসল কাটার সময়",
    harvestMsg: "ফসল কাটার জন্য ভালো আবহাওয়া",
  },
};

const LanguageContext = createContext(null);

export function LanguageProvider({ children }) {
  const [lang, setLang] = useState(() => {
    try {
      return localStorage.getItem("agroLang") || "hi";
    } catch {
      return "hi";
    }
  });
  const [voiceToast, setVoiceToast] = useState(null);
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [liveTranscript, setLiveTranscript] = useState("");
  const [voices, setVoices] = useState([]);

  const recognitionRef = useRef(null);
  const utteranceRef = useRef(null);
  const audioRef = useRef(null);
  const toastTimerRef = useRef(null);
  const speakTimerRef = useRef(null);
  const keepAliveRef = useRef(null);

  useEffect(() => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    const loadVoices = () => {
      const list = window.speechSynthesis.getVoices();
      if (list && list.length > 0) setVoices(list);
    };
    loadVoices();
    window.speechSynthesis.addEventListener?.("voiceschanged", loadVoices);
    return () => {
      window.speechSynthesis.removeEventListener?.("voiceschanged", loadVoices);
    };
  }, []);

  const changeLang = useCallback((code) => {
    setLang(code);
    try {
      localStorage.setItem("agroLang", code);
    } catch {
      // ignore storage errors
    }
  }, []);

  const currentLang = LANGUAGES.find((l) => l.code === lang) || LANGUAGES[0];
  const t = TRANSLATIONS[lang] || TRANSLATIONS.hi;

  const showToast = useCallback((msg, durationMs = 3500) => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setVoiceToast(msg);
    if (durationMs > 0) {
      toastTimerRef.current = setTimeout(() => setVoiceToast(null), durationMs);
    }
  }, []);

  const stopSpeaking = useCallback(() => {
    if (speakTimerRef.current) clearTimeout(speakTimerRef.current);
    if (keepAliveRef.current) clearInterval(keepAliveRef.current);
    if (audioRef.current) {
      try {
        audioRef.current.pause();
        audioRef.current.src = "";
      } catch {
        // ignore audio stop errors
      }
      audioRef.current = null;
    }
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // ignore cancel errors
      }
    }
    utteranceRef.current = null;
    setIsSpeaking(false);
  }, []);

  const stopListening = useCallback(() => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        try {
          recognitionRef.current.abort();
        } catch {
          // ignore
        }
      }
      recognitionRef.current = null;
    }
    setIsListening(false);
    setLiveTranscript("");
  }, []);

  useEffect(() => {
    return () => {
      stopSpeaking();
      stopListening();
    };
  }, [stopSpeaking, stopListening]);

  const speakViaBrowser = useCallback(
    (text, englishFallback, targetVoice, isRegional) => {
      if (typeof window === "undefined" || !("speechSynthesis" in window)) {
        showToast("Audio playback is not supported in this browser.");
        setIsSpeaking(false);
        return;
      }
      try {
        const synth = window.speechSynthesis;
        const speakable = pickSpeakableText(text, englishFallback, isRegional);
        if (!speakable) {
          setIsSpeaking(false);
          return;
        }
        const utterance = new SpeechSynthesisUtterance(speakable);
        utterance.lang = targetVoice?.lang || (isRegional ? currentLang.speechLang : "en-IN");
        if (targetVoice) utterance.voice = targetVoice;
        utterance.rate = 0.95;

        utterance.onstart = () => {
          setIsSpeaking(true);
          keepAliveRef.current = setInterval(() => {
            if (synth.paused) synth.resume();
          }, 8000);
        };
        utterance.onend = () => {
          if (keepAliveRef.current) clearInterval(keepAliveRef.current);
          utteranceRef.current = null;
          setIsSpeaking(false);
        };
        utterance.onerror = (ev) => {
          if (keepAliveRef.current) clearInterval(keepAliveRef.current);
          utteranceRef.current = null;
          setIsSpeaking(false);
          if (ev?.error !== "interrupted" && ev?.error !== "canceled") {
            showToast("Could not play audio on this device.");
          }
        };

        utteranceRef.current = utterance;
        synth.resume();
        synth.speak(utterance);
      } catch {
        setIsSpeaking(false);
        showToast("Could not play audio.");
      }
    },
    [currentLang.speechLang, showToast]
  );

  const speakText = useCallback(
    (text, options = {}) => {
      if (typeof window === "undefined") return false;
      const cleanText = String(text || "").trim();
      if (!cleanText) return false;

      const englishFallback = options.englishFallback || "";
      stopSpeaking();
      if (isListening) stopListening();

      const synthVoices =
        "speechSynthesis" in window
          ? voices.length > 0
            ? voices
            : window.speechSynthesis.getVoices()
          : [];
      const { voice, isRegional } = selectBestVoice(synthVoices, currentLang.speechLang);

      // Use native OS voice if an authentic regional voice for the selected language exists
      if (isRegional && voice && "speechSynthesis" in window) {
        speakTimerRef.current = setTimeout(() => {
          speakViaBrowser(cleanText, englishFallback, voice, true);
        }, 60);
        return true;
      }

      // Otherwise use backend regional TTS MP3 stream so Hindi, Punjabi, Marathi, Tamil, Telugu, Bengali work everywhere
      const apiBase = import.meta.env.VITE_API_URL;
      if (apiBase && typeof Audio !== "undefined") {
        try {
          const ttsUrl = `${apiBase}/tts?lang=${encodeURIComponent(currentLang.code)}&text=${encodeURIComponent(cleanText)}`;
          const audio = new Audio(ttsUrl);
          audioRef.current = audio;
          setIsSpeaking(true);

          audio.onended = () => {
            if (audioRef.current === audio) audioRef.current = null;
            setIsSpeaking(false);
          };
          audio.onerror = () => {
            if (audioRef.current === audio) audioRef.current = null;
            speakViaBrowser(cleanText, englishFallback, voice, false);
          };

          const playPromise = audio.play();
          if (playPromise && typeof playPromise.catch === "function") {
            playPromise.catch(() => {
              if (audioRef.current === audio) audioRef.current = null;
              speakViaBrowser(cleanText, englishFallback, voice, false);
            });
          }
          return true;
        } catch {
          // Fall through to browser speechSynthesis fallback
        }
      }

      speakTimerRef.current = setTimeout(() => {
        speakViaBrowser(cleanText, englishFallback, voice, isRegional);
      }, 60);
      return true;
    },
    [currentLang.code, currentLang.speechLang, isListening, speakViaBrowser, stopListening, stopSpeaking, voices]
  );

  const startVoiceInput = useCallback(
    (onResult, options = {}) => {
      if (typeof window === "undefined") return false;

      if (isListening) {
        stopListening();
        return true;
      }

      if (!window.isSecureContext) {
        showToast("Voice typing requires HTTPS or localhost.");
        return false;
      }

      const SpeechRecognition =
        window.SpeechRecognition || window.webkitSpeechRecognition;
      if (!SpeechRecognition) {
        showToast("Voice typing requires Chrome, Edge, or Safari.");
        return false;
      }

      stopSpeaking();

      try {
        const recognition = new SpeechRecognition();
        recognition.lang = options.lang || currentLang.speechLang;
        recognition.interimResults = true;
        recognition.maxAlternatives = 1;
        recognition.continuous = false;

        let gotFinal = false;

        recognition.onstart = () => {
          setIsListening(true);
          setLiveTranscript("");
          setVoiceToast(null);
        };

        recognition.onresult = (event) => {
          let interim = "";
          let finalText = "";
          for (let i = event.resultIndex; i < event.results.length; i += 1) {
            const chunk = event.results[i][0]?.transcript || "";
            if (event.results[i].isFinal) {
              finalText += chunk;
            } else {
              interim += chunk;
            }
          }
          const preview = (finalText || interim).trim();
          if (preview) {
            setLiveTranscript(preview);
            if (options.onInterim && !finalText) {
              options.onInterim(preview);
            }
          }
          if (finalText.trim()) {
            gotFinal = true;
            setIsListening(false);
            setLiveTranscript("");
            recognitionRef.current = null;
            onResult(finalText.trim());
          }
        };

        recognition.onerror = (event) => {
          setIsListening(false);
          setLiveTranscript("");
          recognitionRef.current = null;
          const code = event?.error;
          if (code === "aborted") return;
          if (code === "not-allowed" || code === "service-not-allowed") {
            showToast("Microphone blocked. Allow mic permission in browser.", 4500);
          } else if (code === "audio-capture") {
            showToast("No microphone found on this device.", 4500);
          } else if (code === "no-speech") {
            showToast("No speech heard. Please try speaking again.", 3500);
          } else if (code === "network") {
            showToast("Speech service needs an active internet connection.", 4500);
          } else {
            showToast("Could not hear clearly. Please try again.");
          }
        };

        recognition.onend = () => {
          if (!gotFinal) {
            setIsListening(false);
            setLiveTranscript("");
            recognitionRef.current = null;
          }
        };

        recognitionRef.current = recognition;
        recognition.start();
        return true;
      } catch {
        setIsListening(false);
        showToast("Could not start microphone.");
        return false;
      }
    },
    [currentLang.speechLang, isListening, showToast, stopListening, stopSpeaking]
  );

  return (
    <LanguageContext.Provider
      value={{
        lang,
        currentLang,
        setLang: changeLang,
        t,
        speakText,
        stopSpeaking,
        isSpeaking,
        startVoiceInput,
        stopListening,
        isListening,
        liveTranscript,
        voiceToast,
      }}
    >
      {children}

      {/* Active Listening / Speaking / Toast Status Pill */}
      {(isListening || isSpeaking || voiceToast) && (
        <div
          style={{
            position: "fixed",
            bottom: "108px",
            right: "20px",
            zIndex: 90,
            background: isListening ? "#ea580c" : "#14532d",
            color: "#ffffff",
            padding: "10px 16px",
            borderRadius: "999px",
            fontSize: "13px",
            fontWeight: 700,
            boxShadow: "0 10px 28px rgba(0,0,0,0.24)",
            display: "flex",
            alignItems: "center",
            gap: "10px",
            maxWidth: "300px",
          }}
        >
          <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
            {isListening
              ? liveTranscript
                ? `🎙️ "${liveTranscript}"`
                : "🎙️ Listening... Speak now"
              : isSpeaking
              ? "🔊 Speaking..."
              : voiceToast}
          </span>
          {(isListening || isSpeaking) && (
            <button
              type="button"
              onClick={isListening ? stopListening : stopSpeaking}
              aria-label="Stop"
              style={{
                border: "none",
                background: "rgba(255,255,255,0.22)",
                color: "#ffffff",
                borderRadius: "999px",
                width: "22px",
                height: "22px",
                fontSize: "12px",
                fontWeight: 800,
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                flexShrink: 0,
              }}
            >
              ✕
            </button>
          )}
        </div>
      )}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error("useLanguage must be used within LanguageProvider");
  }
  return ctx;
}
