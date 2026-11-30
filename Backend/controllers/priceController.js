import axios from "axios";
import { fetchLatestPrices } from "../services/mandiService.js";
import { successResponse, errorResponse } from "../utils/response.js";
import { createClient } from "redis";

let redisClient = null;
let isRedisConnected = false;

(async () => {
  // Only attempt Redis if REDIS_URI is explicitly configured
  if (!process.env.REDIS_URI) return;

  try {
    redisClient = createClient({
      url: process.env.REDIS_URI,
      socket: { reconnectStrategy: false }
    });

    redisClient.on("error", () => { isRedisConnected = false; });
    redisClient.on("ready", () => {
      console.log("Redis connected (Caching enabled)");
      isRedisConnected = true;
    });

    await redisClient.connect();
  } catch {
    isRedisConnected = false;
  }
})();

const TARGET_COMMODITIES = [
  "Wheat", "Rice", "Maize", "Bajra", "Gram", "Soybean",
  "Cotton", "Groundnut", "Mustard", "Onion", "Potato", "Tomato"
];

const CACHE_TTL_MS = 3600 * 1000;
let inMemoryCache = { prices: null, timestamp: 0 };

/**
 * Deterministic mock % change when historical series is unavailable.
 */
function computeMockChange(name) {
  return ((name.length * 7) % 11) - 4; // range roughly -4 to +6
}

const FALLBACK_BASE_PRICES = {
  Wheat: { price: 2425, min: 2150, max: 2700 },
  Rice: { price: 3150, min: 2700, max: 3650 },
  Maize: { price: 2150, min: 1900, max: 2400 },
  Bajra: { price: 2350, min: 2100, max: 2600 },
  Gram: { price: 5650, min: 5200, max: 6100 },
  Soybean: { price: 4600, min: 4250, max: 4950 },
  Cotton: { price: 7100, min: 6600, max: 7600 },
  Groundnut: { price: 6200, min: 5700, max: 6750 },
  Mustard: { price: 5650, min: 5300, max: 6050 },
  Onion: { price: 2400, min: 1800, max: 3100 },
  Potato: { price: 1650, min: 1200, max: 2100 },
  Tomato: { price: 2200, min: 1500, max: 3000 },
};

const FALLBACK_PRICES = TARGET_COMMODITIES.map(name => ({
  name,
  price: FALLBACK_BASE_PRICES[name].price,
  change: computeMockChange(name),
  min: FALLBACK_BASE_PRICES[name].min,
  max: FALLBACK_BASE_PRICES[name].max,
}));

export const getPrices = async (req, res) => {
  try {
    const CACHE_KEY = "latest_market_prices";

    // 1. Try to get from Redis Cache
    if (isRedisConnected && redisClient) {
      try {
        const cachedPrices = await redisClient.get(CACHE_KEY);
        if (cachedPrices) {
          console.log("Cache hit for market prices");
          return successResponse(res, { prices: JSON.parse(cachedPrices) }, "Latest prices fetched successfully (Cached)", 200);
        }
      } catch (cacheErr) {
        console.error("Redis get error:", cacheErr);
      }
    }

    // 2. Try in-memory cache when fresh
    if (inMemoryCache.prices && Date.now() - inMemoryCache.timestamp < CACHE_TTL_MS) {
      return successResponse(res, { prices: inMemoryCache.prices }, "Latest prices fetched successfully (Cached)", 200);
    }

    console.log("Cache miss for market prices, fetching from API...");

    let records = [];
    try {
      records = await fetchLatestPrices(2000); // Fetch latest 2000 records
    } catch (apiErr) {
      console.warn("Live price API unavailable, serving fallback prices:", apiErr.message);
      const fallback = inMemoryCache.prices || FALLBACK_PRICES;
      return successResponse(res, { prices: fallback, isFallback: true }, "Latest prices fetched successfully (Fallback)", 200);
    }

    // Aggregate by commodity
    const commodityMap = {};
    
    TARGET_COMMODITIES.forEach(c => {
      commodityMap[c] = { total: 0, count: 0, min: Infinity, max: -Infinity };
    });

    for (const record of records) {
      // Find a matching target commodity (sometimes the API returns strings like 'Tomato' or 'Potato')
      const commName = record.commodity;
      if (!commName) continue;

      const target = TARGET_COMMODITIES.find(c => commName.toLowerCase().includes(c.toLowerCase()));
      
      if (target) {
        const price = Number(record.modal_price);
        if (!isNaN(price) && price > 0) {
          commodityMap[target].total += price;
          commodityMap[target].count += 1;
          if (price < commodityMap[target].min) commodityMap[target].min = price;
          if (price > commodityMap[target].max) commodityMap[target].max = price;
        }
      }
    }

    const prices = TARGET_COMMODITIES.map(c => {
      const data = commodityMap[c];
      const avgPrice = data.count > 0 ? Math.round(data.total / data.count) : 0;

      return {
        name: c,
        price: avgPrice,
        change: computeMockChange(c),
        min: data.min !== Infinity ? data.min : 0,
        max: data.max !== -Infinity ? data.max : 0,
      };
    }).filter(c => c.price > 0);

    if (prices.length === 0) {
      const fallback = inMemoryCache.prices || FALLBACK_PRICES;
      return successResponse(res, { prices: fallback, isFallback: true }, "Latest prices fetched successfully (Fallback)", 200);
    }

    inMemoryCache = { prices, timestamp: Date.now() };

    // 3. Save to Cache
    if (isRedisConnected && redisClient) {
      try {
        // Cache for 1 hour (3600 seconds)
        await redisClient.setEx(CACHE_KEY, 3600, JSON.stringify(prices));
        console.log("Prices cached successfully");
      } catch (cacheErr) {
        console.error("Redis set error:", cacheErr);
      }
    }

    return successResponse(res, { prices }, "Latest prices fetched successfully", 200);
  } catch (err) {
    console.error("Price fetch error:", err);
    return errorResponse(res, "Failed to fetch prices", err.message, 500);
  }
};
