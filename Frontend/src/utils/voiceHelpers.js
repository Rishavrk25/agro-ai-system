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

