export const CROP_NAMES_BY_LANG = {
  Wheat: { hi: "गेहूँ", pa: "ਕਣਕ", mr: "गहू", ta: "கோதுமை", te: "గోధుమలు", bn: "গম" },
  Rice: { hi: "धान", pa: "ਚੌਲ", mr: "तांदूळ", ta: "நெல்", te: "వరి", bn: "ধান" },
  Maize: { hi: "मक्का", pa: "ਮੱਕੀ", mr: "मका", ta: "மக்காச்சோளம்", te: "మొక్కజొన్న", bn: "ভুট্টা" },
  Bajra: { hi: "बाजरा", pa: "ਬਾਜਰਾ", mr: "बाजरी", ta: "கம்பு", te: "సజ్జలు", bn: "বাজরা" },
  Gram: { hi: "चना", pa: "ਛੋਲੇ", mr: "हरभरा", ta: "கொண்டைக்கடலை", te: "శనగలు", bn: "ছোলা" },
  Soybean: { hi: "सोयाबीन", pa: "ਸੋਇਆਬੀਨ", mr: "सोयाबीन", ta: "சோயாபீன்ஸ்", te: "సోయాబీన్", bn: "সয়াবিন" },
  Cotton: { hi: "कपास", pa: "ਕਪਾਹ", mr: "कापूस", ta: "பருத்தி", te: "పత్తి", bn: "তুলা" },
  Groundnut: { hi: "मूंगफली", pa: "ਮੂੰਗਫਲੀ", mr: "भुईमूग", ta: "நிலக்கடலை", te: "వేరుశనగ", bn: "চিনাবাদাম" },
  Mustard: { hi: "सरसों", pa: "ਸਰ੍ਹੋਂ", mr: "मोहरी", ta: "கடுகு", te: "ఆవాలు", bn: "সরিষা" },
  Onion: { hi: "प्याज", pa: "ਪਿਆਜ਼", mr: "कांदा", ta: "வெங்காயம்", te: "ఉల్లిపాయ", bn: "পেঁয়াজ" },
  Potato: { hi: "आलू", pa: "ਆਲੂ", mr: "बटाटा", ta: "உருளைக்கிழங்கு", te: "బంగాళాదుంప", bn: "আলু" },
  Tomato: { hi: "टमाटर", pa: "ਟਮਾਟਰ", mr: "टोमॅटो", ta: "தக்காளி", te: "టమోటా", bn: "টমেটো" },
};

export function getLocalizedCropName(name, lang = "hi") {
  if (!name) return "";
  const key = Object.keys(CROP_NAMES_BY_LANG).find(
    (k) => k.toLowerCase() === name.trim().toLowerCase()
  );
  return key ? CROP_NAMES_BY_LANG[key][lang] || name : name;
}

const SPEECH_PHRASES = {
  hi: {
    rupeesPerQuintal: "रुपये प्रति क्विंटल",
    rupees: "रुपये",
    degreesHumidity: (loc, temp, hum) => `${loc}: तापमान ${temp} डिग्री सेल्सियस, नमी ${hum} प्रतिशत`,
    mandiCard: (mandi, dist, profit, price, delay) =>
      `${mandi} मंडी, ${dist} किलोमीटर दूर। शुद्ध लाभ ${profit} रुपये। आज का भाव ${price} रुपये प्रति क्विंटल। सलाह: ${delay ? "1 सप्ताह रुकें" : "अभी बेचें"}।`,
    resultsSummary: (count, crop, mandi, dist, profit) =>
      `${crop} के लिए ${count} मंडियां मिलीं। सबसे अच्छी मंडी ${mandi}, ${dist} किलोमीटर दूर, शुद्ध लाभ ${profit} रुपये।`,
    confirmSummary: (mandi, dist, village, crop, qty, profit) =>
      `${mandi} मंडी, ${village} से ${dist} किलोमीटर दूर। फसल ${crop}, ${qty} क्विंटल। अनुमानित शुद्ध लाभ ${profit} रुपये।`,
  },
  pa: {
    rupeesPerQuintal: "ਰੁਪਏ ਪ੍ਰਤੀ ਕੁਇੰਟਲ",
    rupees: "ਰੁਪਏ",
    degreesHumidity: (loc, temp, hum) => `${loc}: ਤਾਪਮਾਨ ${temp} ਡਿਗਰੀ ਸੈਲਸੀਅਸ, ਨਮੀ ${hum} ਪ੍ਰਤੀਸ਼ਤ`,
    mandiCard: (mandi, dist, profit, price, delay) =>
      `${mandi} ਮੰਡੀ, ${dist} ਕਿਲੋਮੀਟਰ ਦੂਰ। ਸ਼ੁੱਧ ਮੁਨਾਫ਼ਾ ${profit} ਰੁਪਏ। ਅੱਜ ਦਾ ਭਾਅ ${price} ਰੁਪਏ ਪ੍ਰਤੀ ਕੁਇੰਟਲ। ਸਲਾਹ: ${delay ? "1 ਹਫ਼ਤਾ ਰੁਕੋ" : "ਹੁਣੇ ਵੇਚੋ"}।`,
    resultsSummary: (count, crop, mandi, dist, profit) =>
      `${crop} ਲਈ ${count} ਮੰਡੀਆਂ ਮਿਲੀਆਂ। ਸਭ ਤੋਂ ਵਧੀਆ ਮੰਡੀ ${mandi}, ${dist} ਕਿਲੋਮੀਟਰ ਦੂਰ, ਸ਼ੁੱਧ ਮੁਨਾਫ਼ਾ ${profit} ਰੁਪਏ।`,
    confirmSummary: (mandi, dist, village, crop, qty, profit) =>
      `${mandi} ਮੰਡੀ, ${village} ਤੋਂ ${dist} ਕਿਲੋਮੀਟਰ ਦੂਰ। ਫ਼ਸਲ ${crop}, ${qty} ਕੁਇੰਟਲ। ਅਨੁਮਾਨਿਤ ਮੁਨਾਫ਼ਾ ${profit} ਰੁਪਏ।`,
  },
  mr: {
    rupeesPerQuintal: "रुपये प्रति क्विंटल",
    rupees: "रुपये",
    degreesHumidity: (loc, temp, hum) => `${loc}: तापमान ${temp} अंश सेल्सिअस, आर्द्रता ${hum} टक्के`,
    mandiCard: (mandi, dist, profit, price, delay) =>
      `${mandi} मंडी, ${dist} किलोमीटर दूर. निव्वळ नफा ${profit} रुपये. आजचा भाव ${price} रुपये प्रति क्विंटल. सल्ला: ${delay ? "1 आठवडा थांबा" : "आताच विका"}.`,
    resultsSummary: (count, crop, mandi, dist, profit) =>
      `${crop} साठी ${count} मंड्या सापडल्या. सर्वोत्तम मंडी ${mandi}, ${dist} किलोमीटर दूर, निव्वळ नफा ${profit} रुपये.`,
    confirmSummary: (mandi, dist, village, crop, qty, profit) =>
      `${mandi} मंडी, ${village} पासून ${dist} किलोमीटर दूर. पीक ${crop}, ${qty} क्विंटल. अंदाजे नफा ${profit} रुपये.`,
  },
  ta: {
    rupeesPerQuintal: "ரூபாய் ஒரு குவிண்டால்",
    rupees: "ரூபாய்",
    degreesHumidity: (loc, temp, hum) => `${loc}: வெப்பநிலை ${temp} டிகிரி செல்சியஸ், ஈரப்பதம் ${hum} சதவீதம்`,
    mandiCard: (mandi, dist, profit, price, delay) =>
      `${mandi} மண்டி, ${dist} கிலோமீட்டர் தொலைவில். நிகர லாபம் ${profit} ரூபாய். இன்றைய விலை ${price} ரூபாய் ஒரு குவிண்டால். பரிந்துரை: ${delay ? "1 வாரம் காத்திருக்கவும்" : "இப்போது விற்கவும்"}.`,
    resultsSummary: (count, crop, mandi, dist, profit) =>
      `${crop} பயிருக்கு ${count} மண்டிகள் கிடைத்தன. சிறந்த மண்டி ${mandi}, ${dist} கிலோமீட்டர் தொலைவில், நிகர லாபம் ${profit} ரூபாய்.`,
    confirmSummary: (mandi, dist, village, crop, qty, profit) =>
      `${mandi} மண்டி, ${village} ஊரிலிருந்து ${dist} கிலோமீட்டர் தொலைவில். பயிர் ${crop}, ${qty} குவிண்டால். எதிர்பார்க்கப்படும் லாபம் ${profit} ரூபாய்.`,
  },
  te: {
    rupeesPerQuintal: "రూపాయలు క్వింటాల్‌కు",
    rupees: "రూపాయలు",
    degreesHumidity: (loc, temp, hum) => `${loc}: ఉష్ణోగ్రత ${temp} డిగ్రీల సెల్సియస్, తేమ ${hum} శాతం`,
    mandiCard: (mandi, dist, profit, price, delay) =>
      `${mandi} మండి, ${dist} కిలోమీటర్ల దూరంలో ఉంది. నికర లాభం ${profit} రూపాయలు. నేటి ధర ${price} రూపాయలు క్వింటాల్‌కు. సలహా: ${delay ? "1 వారం వేచి ఉండండి" : "ఇప్పుడే అమ్మండి"}.`,
    resultsSummary: (count, crop, mandi, dist, profit) =>
      `${crop} కోసం ${count} మండీలు దొరికాయి. ఉత్తమ మండి ${mandi}, ${dist} కిలోమీటర్ల దూరంలో, నికర లాభం ${profit} రూపాయలు.`,
    confirmSummary: (mandi, dist, village, crop, qty, profit) =>
      `${mandi} మండి, ${village} నుండి ${dist} కిలోమీటర్ల దూరంలో. పంట ${crop}, ${qty} క్వింటాళ్లు. అంచనా లాభం ${profit} రూపాయలు.`,
  },
  bn: {
    rupeesPerQuintal: "টাকা প্রতি কুইন্টাল",
    rupees: "টাকা",
    degreesHumidity: (loc, temp, hum) => `${loc}: তাপমাত্রা ${temp} ডিগ্রি সেলসিয়াস, আর্দ্রতা ${hum} শতাংশ`,
    mandiCard: (mandi, dist, profit, price, delay) =>
      `${mandi} মন্ডি, ${dist} কিলোমিটার দূরে। নিট লাভ ${profit} টাকা। আজকের দাম ${price} টাকা প্রতি কুইন্টাল। পরামর্শ: ${delay ? "১ সপ্তাহ অপেক্ষা করুন" : "এখনই বিক্রি করুন"}।`,
    resultsSummary: (count, crop, mandi, dist, profit) =>
      `${crop}-এর জন্য ${count}টি মন্ডি পাওয়া গেছে। সেরা মন্ডি ${mandi}, ${dist} কিলোমিটার দূরে, নিট লাভ ${profit} টাকা।`,
    confirmSummary: (mandi, dist, village, crop, qty, profit) =>
      `${mandi} মন্ডি, ${village} থেকে ${dist} কিলোমিটার দূরে। ফসল ${crop}, ${qty} কুইন্টাল। আনুমানিক লাভ ${profit} টাকা।`,
  },
};

export function formatPriceSpeech(name, price, lang = "hi") {
  const cropName = getLocalizedCropName(name, lang);
  const p = SPEECH_PHRASES[lang] || SPEECH_PHRASES.hi;
  return `${cropName}, ${price} ${p.rupeesPerQuintal}`;
}

export function formatWeatherSpeech(loc, temp, hum, lang = "hi") {
  const p = SPEECH_PHRASES[lang] || SPEECH_PHRASES.hi;
  return p.degreesHumidity(loc, temp, hum);
}

export function formatMandiCardSpeech(mandi, lang = "hi") {
  const p = SPEECH_PHRASES[lang] || SPEECH_PHRASES.hi;
  return p.mandiCard(
    mandi.mandiName,
    mandi.distanceKm,
    mandi.netProfit,
    mandi.modalPrice,
    mandi.decision === "Delay Shipment"
  );
}

export function formatResultsSummarySpeech(count, commodity, topMandi, lang = "hi") {
  const cropName = getLocalizedCropName(commodity, lang);
  const p = SPEECH_PHRASES[lang] || SPEECH_PHRASES.hi;
  if (!topMandi) return `${cropName}: ${count}`;
  return p.resultsSummary(count, cropName, topMandi.mandiName, topMandi.distanceKm, topMandi.netProfit);
}

export function formatConfirmSpeech(selectedMandi, formData, lang = "hi") {
  const cropName = getLocalizedCropName(formData.commodity, lang);
  const p = SPEECH_PHRASES[lang] || SPEECH_PHRASES.hi;
  return p.confirmSummary(
    selectedMandi.mandiName,
    selectedMandi.distanceKm,
    formData.village,
    cropName,
    formData.quantity,
    selectedMandi.netProfit
  );
}

export const COMMODITY_VOICE_META = [
  { name: "Wheat", hindi: "गेहूँ", aliases: ["wheat", "gehu", "gehun", "गेहूं", "गेहूँ", "ਕਣਕ", "गहू"] },
  { name: "Rice", hindi: "धान", aliases: ["rice", "paddy", "dhan", "chawal", "धान", "चावल", "ਚੌਲ", "तांदूळ"] },
  { name: "Maize", hindi: "मक्का", aliases: ["maize", "corn", "makka", "makki", "मक्का", "मक्की", "ਮੱਕੀ"] },
  { name: "Bajra", hindi: "बाजरा", aliases: ["bajra", "millet", "बाजरा", "बाज़रा", "ਬਾਜਰਾ"] },
  { name: "Gram", hindi: "चना", aliases: ["gram", "chana", "chickpea", "चना", "छोले", "ਛੋਲੇ"] },
  { name: "Soybean", hindi: "सोयाबीन", aliases: ["soybean", "soyabean", "soya", "सोयाबीन", "सोया"] },
  { name: "Cotton", hindi: "कपास", aliases: ["cotton", "kapas", "narma", "कपास", "नरमा", "ਕਪਾਹ"] },
  { name: "Groundnut", hindi: "मूंगफली", aliases: ["groundnut", "peanut", "moongfali", "mungfali", "मूंगफली", "मूँगफली"] },
  { name: "Mustard", hindi: "सरसों", aliases: ["mustard", "sarson", "sarso", "सरसों", "सरसो", "ਸਰ੍ਹੋਂ"] },
  { name: "Onion", hindi: "प्याज", aliases: ["onion", "pyaz", "pyaj", "kanda", "प्याज", "प्याज़", "कांदा", "ਪਿਆਜ਼"] },
  { name: "Potato", hindi: "आलू", aliases: ["potato", "aloo", "alu", "आलू", "आलु", "ਆਲੂ"] },
  { name: "Tomato", hindi: "टमाटर", aliases: ["tomato", "tamatar", "टमाटर", "ਟਮਾਟਰ"] },
];

const HINDI_CITY_MAP = {
  "नई दिल्ली": "New Delhi",
  "दिल्ली": "Delhi",
  "मुंबई": "Mumbai",
  "बम्बई": "Mumbai",
  "कोलकाता": "Kolkata",
  "चेन्नई": "Chennai",
  "बेंगलुरु": "Bengaluru",
  "बैंगलोर": "Bangalore",
  "हैदराबाद": "Hyderabad",
  "पुणे": "Pune",
  "अहमदाबाद": "Ahmedabad",
  "जयपुर": "Jaipur",
  "लखनऊ": "Lucknow",
  "कानपुर": "Kanpur",
  "वाराणसी": "Varanasi",
  "बनारस": "Varanasi",
  "पटना": "Patna",
  "भोपाल": "Bhopal",
  "इंदौर": "Indore",
  "चंडीगढ़": "Chandigarh",
  "अमृतसर": "Amritsar",
  "लुधियाना": "Ludhiana",
  "जालंधर": "Jalandhar",
  "फगवाड़ा": "Phagwara",
  "नागपुर": "Nagpur",
  "सूरत": "Surat",
  "राजकोट": "Rajkot",
  "आगरा": "Agra",
  "मेरठ": "Meerut",
  "हिसार": "Hisar",
  "करनाल": "Karnal",
  "कोटा": "Kota",
  "जोधपुर": "Jodhpur",
};

/**
 * Match a spoken phrase to one of our supported crops.
 */
export function matchSpokenCrop(transcript) {
  const raw = (transcript || "").trim();
  const lower = raw.toLowerCase();
  if (!lower) return null;
  const hit = COMMODITY_VOICE_META.find((crop) =>
    crop.aliases.some((alias) => lower.includes(alias))
  );
  return hit ? hit.name : null;
}

/**
 * Extract clean city name from spoken weather queries like "Delhi ka mausam" or "नई दिल्ली मौसम".
 */
export function extractSpokenCity(transcript) {
  let cleaned = (transcript || "")
    .replace(/\b(weather|forecast|temperature|mausam|for|in|of|ka|ki|ke|today)\b/gi, " ")
    .replace(/(मौसम|तापमान|जानकारी|का|की|के|में|आज)/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  if (!cleaned) return "";
  if (HINDI_CITY_MAP[cleaned]) {
    return HINDI_CITY_MAP[cleaned];
  }
  for (const [hiName, enName] of Object.entries(HINDI_CITY_MAP)) {
    if (cleaned.includes(hiName)) {
      return enName;
    }
  }
  return cleaned;
}

/**
 * Extract numeric quantity (e.g. "25 quintal" or "25 क्विंटल") if spoken.
 */
export function extractSpokenQuantity(transcript) {
  const match = (transcript || "").match(/\b(\d{1,3})\b/);
  if (!match) return null;
  const val = parseInt(match[1], 10);
  return val >= 1 && val <= 500 ? val : null;
}

/**
 * Parse a general home-page voice command into route + parameters.
 */
export function parseHomeVoiceIntent(transcript) {
  const q = (transcript || "").toLowerCase();
  const crop = matchSpokenCrop(transcript);

  if (
    q.includes("price") ||
    q.includes("bhav") ||
    q.includes("rate") ||
    q.includes("daam") ||
    q.includes("भाव") ||
    q.includes("दाम") ||
    q.includes("ਭਾਅ") ||
    q.includes("விலை") ||
    q.includes("ధర") ||
    q.includes("দাম")
  ) {
    return { path: crop ? `/prices?q=${encodeURIComponent(crop)}` : "/prices" };
  }

  if (
    q.includes("weather") ||
    q.includes("mausam") ||
    q.includes("rain") ||
    q.includes("मौसम") ||
    q.includes("बारिश") ||
    q.includes("ਮੌਸਮ") ||
    q.includes("हवामान") ||
    q.includes("வானிலை") ||
    q.includes("వాతావరణం") ||
    q.includes("আবহাওয়া")
  ) {
    const city = extractSpokenCity(transcript);
    return { path: city ? `/weather?city=${encodeURIComponent(city)}` : "/weather" };
  }

  return {
    path: crop ? `/find-mandi?crop=${encodeURIComponent(crop)}` : "/find-mandi",
  };
}

/**
 * Pick the best available SpeechSynthesisVoice for a target BCP-47 locale.
 */
export function selectBestVoice(voices, targetLocale) {
  if (!Array.isArray(voices) || voices.length === 0) {
    return { voice: null, isRegional: false };
  }
  const norm = (s) => (s || "").toLowerCase().replace("_", "-");
  const target = norm(targetLocale);
  const baseLang = target.split("-")[0];

  const exact = voices.find((v) => norm(v.lang) === target);
  if (exact) return { voice: exact, isRegional: true };

  const prefix = voices.find((v) => norm(v.lang).startsWith(`${baseLang}-`) || norm(v.lang) === baseLang);
  if (prefix) return { voice: prefix, isRegional: true };

  const enIn = voices.find((v) => norm(v.lang) === "en-in");
  if (enIn) return { voice: enIn, isRegional: false };

  const anyEn = voices.find((v) => norm(v.lang).startsWith("en"));
  if (anyEn) return { voice: anyEn, isRegional: false };

  return { voice: voices.find((v) => v.default) || voices[0], isRegional: false };
}

/**
 * Choose regional text when a regional voice exists; otherwise use English fallback
 * (or strip non-Latin script if no English fallback was provided) so English-only
 * OS voices never stay silent on Unicode-only text.
 */
export function pickSpeakableText(text, englishFallback, isRegional) {
  if (isRegional) return text;
  if (englishFallback) return englishFallback;
  const asciiPart = (text || "")
    .replace(/[^\x20-\x7E]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  return asciiPart || text;
}

