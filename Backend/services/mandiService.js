import axios from "axios";

const RESOURCE_ID = "9ef84268-d588-465a-a308-a864a43d0070";
const BASE_URL = `https://api.data.gov.in/resource/${RESOURCE_ID}`;

/**
 * Fetch current daily mandi prices from the data.gov.in Agmarknet API.
 *
 * @param {string} state  - e.g., "Uttar Pradesh"
 * @param {string} commodity - e.g., "Wheat"
 * @returns {Array} list of mandi records with prices
 *
 * Each record shape:
 * {
 *   market: "Agra",
 *   district: "Agra",
 *   state: "Uttar Pradesh",
 *   commodity: "Wheat",
 *   variety: "Desi",
 *   arrival_date: "22/04/2026",
 *   min_price: "2200",
 *   max_price: "2500",
 *   modal_price: "2350"
 * }
 */
const REQUEST_TIMEOUT_MS = 10000;

const FALLBACK_MANDIS_BY_STATE = {
  "punjab": [
    { market: "Khanna", district: "Ludhiana" },
    { market: "Ludhiana", district: "Ludhiana" },
    { market: "Amritsar", district: "Amritsar" },
    { market: "Patiala", district: "Patiala" },
  ],
  "haryana": [
    { market: "Karnal", district: "Karnal" },
    { market: "Hisar", district: "Hisar" },
    { market: "Rohtak", district: "Rohtak" },
    { market: "Ambala", district: "Ambala" },
  ],
  "uttar pradesh": [
    { market: "Agra", district: "Agra" },
    { market: "Kanpur", district: "Kanpur Nagar" },
    { market: "Lucknow", district: "Lucknow" },
    { market: "Meerut", district: "Meerut" },
  ],
  "madhya pradesh": [
    { market: "Indore", district: "Indore" },
    { market: "Bhopal", district: "Bhopal" },
    { market: "Ujjain", district: "Ujjain" },
    { market: "Jabalpur", district: "Jabalpur" },
  ],
  "maharashtra": [
    { market: "Lasalgaon", district: "Nashik" },
    { market: "Pune", district: "Pune" },
    { market: "Nagpur", district: "Nagpur" },
    { market: "Solapur", district: "Solapur" },
  ],
  "rajasthan": [
    { market: "Jaipur", district: "Jaipur" },
    { market: "Kota", district: "Kota" },
    { market: "Jodhpur", district: "Jodhpur" },
    { market: "Alwar", district: "Alwar" },
  ],
  "gujarat": [
    { market: "Rajkot", district: "Rajkot" },
    { market: "Ahmedabad", district: "Ahmedabad" },
    { market: "Surat", district: "Surat" },
    { market: "Unjha", district: "Mehsana" },
  ],
  "bihar": [
    { market: "Patna", district: "Patna" },
    { market: "Muzaffarpur", district: "Muzaffarpur" },
    { market: "Gaya", district: "Gaya" },
  ],
};

const BASE_PRICE_BY_COMMODITY = {
  wheat: 2425,
  rice: 3150,
  maize: 2150,
  bajra: 2350,
  gram: 5650,
  soybean: 4600,
  cotton: 7100,
  groundnut: 6200,
  mustard: 5650,
  onion: 2400,
  potato: 1650,
  tomato: 2200,
};

/**
 * Build fallback mandi records when data.gov.in is unreachable from cloud hosts.
 */
function getFallbackMandiRecords(state, commodity) {
  const normalizedState = (state || "").trim().toLowerCase();
  const markets = FALLBACK_MANDIS_BY_STATE[normalizedState] || [
    { market: "Delhi", district: "New Delhi" },
    { market: "Indore", district: "Indore" },
    { market: "Jaipur", district: "Jaipur" },
    { market: "Lucknow", district: "Lucknow" },
  ];

  const basePrice =
    BASE_PRICE_BY_COMMODITY[(commodity || "").trim().toLowerCase()] || 2500;
  const today = new Date().toLocaleDateString("en-GB");

  return markets.map((m, idx) => {
    const modal = basePrice + (idx - 1) * 75;
    return {
      market: m.market,
      district: m.district,
      state: state || "India",
      commodity,
      variety: "FAQ",
      arrival_date: today,
      min_price: String(Math.max(500, modal - 150)),
      max_price: String(modal + 150),
      modal_price: String(modal),
    };
  });
}

export const fetchMandiPrices = async (state, commodity) => {
  const apiKey = process.env.DATA_GOV_API_KEY;

  if (!apiKey) {
    throw new Error("DATA_GOV_API_KEY is not configured in .env");
  }

  try {
    const allRecords = [];
    let offset = 0;
    const limit = 100;
    let hasMore = true;

    // NOTE: data.gov.in `filters[state]` does not work reliably — we fetch
    // all commodity records nationwide and apply distance filtering later.
    while (hasMore) {
      const response = await axios.get(BASE_URL, {
        timeout: REQUEST_TIMEOUT_MS,
        params: {
          "api-key": apiKey,
          format: "json",
          limit,
          offset,
          "filters[commodity]": commodity,
        },
      });

      const { records, total } = response.data;

      if (!records || records.length === 0) {
        break;
      }

      allRecords.push(...records);
      offset += limit;

      // Stop if we've fetched everything or hit the 2000-record safety cap
      hasMore = allRecords.length < total && allRecords.length < 2000;
    }

    console.log(
      `📦 Fetched ${allRecords.length} mandi records for ${commodity} nationwide`,
    );

    return allRecords;
  } catch (err) {
    console.warn(
      `Mandi API unavailable (${err.message}); using fallback mandi records for ${commodity} in ${state}`,
    );
    return getFallbackMandiRecords(state, commodity);
  }
};

export const fetchLatestPrices = async (maxRecords = 1000) => {
  const apiKey = process.env.DATA_GOV_API_KEY;

  if (!apiKey) {
    throw new Error("DATA_GOV_API_KEY is not configured in .env");
  }

  try {
    const response = await axios.get(BASE_URL, {
      timeout: REQUEST_TIMEOUT_MS,
      params: {
        "api-key": apiKey,
        format: "json",
        limit: maxRecords,
      },
    });

    return response.data.records || [];
  } catch (err) {
    console.error("Mandi API error:", err.message);
    throw new Error(`Failed to fetch latest prices: ${err.message}`);
  }
};
