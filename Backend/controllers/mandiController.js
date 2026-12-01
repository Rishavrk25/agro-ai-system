import { fetchMandiPrices } from "../services/mandiService.js";
import { calculateDPS } from "../services/dpsService.js";
import { predictPrice, predictDemand } from "../services/predictionService.js";
import { getWeatherRisk } from "../services/weatherService.js";
import { getCoordinates } from "../utils/geocode.js";
import { haversineDistance } from "../utils/distance.js";
import Mandi from "../models/Mandi.js";
import Recommendation from "../models/Recommendation.js";
import { calculateTransportCost } from "../utils/transportCost.js";
import { successResponse, errorResponse } from "../utils/response.js";

const DEFAULT_RADIUS_KM = 200;

const TRANSPORT_MAPPING = { own: 100, rental: 80, limited: 40, none: 0 };
const STORAGE_MAPPING = { available: 100, limited: 50, none: 0 };
const QUALITY_MAPPING = { A: 100, B: 80, C: 50, D: 20 };

/**
 * Convert a numeric value or categorical label (e.g. "B", "rental") to a number.
 */
function toMappedNumber(value, mapping, fallback) {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value === "string" && value.trim() !== "") {
    if (Object.prototype.hasOwnProperty.call(mapping, value)) {
      return mapping[value];
    }
    const parsed = Number(value);
    if (Number.isFinite(parsed)) return parsed;
  }
  return fallback;
}

// Geocode a mandi — uses cached coordinates from MongoDB if available,
// otherwise geocodes via OpenCage and saves to cache.
const getMandiCoordinates = async (mandiName, district, state) => {
  // Strip suffixes like "APMC", "Yard", "Mandi" that confuse geocoders
  const cleanName = mandiName
    .replace(/\s+(APMC|apmc|Yard|yard|Mandi|mandi)\s*$/g, "")
    .trim();

  // Check cache first (use original name as key)
  const cached = await Mandi.findOne({ name: mandiName, state });
  if (cached) {
    return { latitude: cached.latitude, longitude: cached.longitude };
  }

  // Geocode using clean name for better accuracy
  const coords = await getCoordinates(cleanName, district, state);
  if (!coords) return null;

  // Save to cache (upsert to handle race conditions)
  try {
    await Mandi.findOneAndUpdate(
      { name: mandiName, state },
      {
        name: mandiName,
        district,
        state,
        latitude: coords.latitude,
        longitude: coords.longitude,
        lastUpdated: new Date(),
      },
      { upsert: true, new: true },
      // Upsert = Update + Insert
      // It means:
      // If data exists → update it
      // If data does NOT exist → insert it
    );
  } catch (err) {
    // Duplicate key is fine — another request might have cached it
    if (err.code !== 11000) console.error("Mandi cache error:", err.message);
  }

  return coords;
};

export const recommendMandi = async (req, res) => {
  try {
    const {
      village,
      district,
      state,
      commodity,
      cropQuality,
      transportAvailability,
      storageAvailability,
      quantity = 10,
    } = req.body;

    const maxRadius = parseInt(req.query.maxRadius) || DEFAULT_RADIUS_KM;

    // ── Step 1: Geocode farmer's location ──────────────────────────
    const farmerCoords = await getCoordinates(village, district, state);
    if (!farmerCoords) {
      return errorResponse(
        res,
        "Could not locate farmer's village",
        "Geocoding failed",
        400,
      );
    }

    // ── Step 2: Fetch mandi prices from data.gov.in ────────────────
    const mandiRecords = await fetchMandiPrices(state, commodity);
    if (!mandiRecords || mandiRecords.length === 0) {
      return errorResponse(
        res,
        "No mandi data found",
        `No mandis found for ${commodity} in ${state}`,
        404,
      );
    }
    // console.log(mandiRecords);

    // ── Step 3: Deduplicate mandis (API may return multiple entries per market) ─
    const uniqueMandis = new Map();
    for (const record of mandiRecords) {
      const key = record.market;
      if (
        !uniqueMandis.has(key) ||
        Number(record.modal_price) > Number(uniqueMandis.get(key).modal_price)
      ) {
        uniqueMandis.set(key, record);
      }
    }
    // console.log(uniqueMandis);

    // ── Step 4: Geocode each mandi + filter by distance ────────────
    const geocodeAndFilter = async (radiusKm) => {
      const geocodePromises = Array.from(uniqueMandis.values()).map(
        async (record) => {
          const coords = await getMandiCoordinates(
            record.market,
            record.district,
            record.state,
          );
          if (!coords) return null;

          const distanceKm = haversineDistance(
            farmerCoords.latitude,
            farmerCoords.longitude,
            coords.latitude,
            coords.longitude,
          );

          if (distanceKm > radiusKm) return null;

          return {
            ...record,
            latitude: coords.latitude,
            longitude: coords.longitude,
            distanceKm: Math.round(distanceKm * 10) / 10,
          };
        },
      );
      return (await Promise.all(geocodePromises)).filter(Boolean);
    };

    // Try the requested radius, then progressively expand if no results
    let geocodedMandis = await geocodeAndFilter(maxRadius);
    let effectiveRadius = maxRadius;

    if (geocodedMandis.length === 0 && maxRadius < 300) {
      console.log(`⚠️  No mandis within ${maxRadius}km, expanding to 300km...`);
      geocodedMandis = await geocodeAndFilter(300);
      effectiveRadius = 300;
    }
    if (geocodedMandis.length === 0 && effectiveRadius < 600) {
      console.log(`⚠️  No mandis within 300km, expanding to 600km...`);
      geocodedMandis = await geocodeAndFilter(600);
      effectiveRadius = 600;
    }
    if (geocodedMandis.length === 0) {
      // Last resort: pick the 5 closest mandis regardless of distance
      console.log(`⚠️  No mandis within 600km, using 5 closest nationwide...`);
      geocodedMandis = await geocodeAndFilter(Infinity);
      geocodedMandis = geocodedMandis
        .sort((a, b) => a.distanceKm - b.distanceKm)
        .slice(0, 5);
      effectiveRadius = null; // signals "nationwide"
    }

    if (geocodedMandis.length === 0) {
      return errorResponse(
        res,
        "No mandi data available for this commodity",
        `No mandis found for ${commodity} in the API data`,
        404,
      );
    }

    // ── Step 5: Get weather risk once (same origin for all) ────────
    const weatherRisk = await getWeatherRisk(
      farmerCoords.latitude,
      farmerCoords.longitude,
    );
    // console.log(weatherRisk);

    // ── Mappings for DPS and Transport Calculations ──────────────
    const numTransportAvailability = toMappedNumber(transportAvailability, TRANSPORT_MAPPING, 50);
    const numStorageAvailability = toMappedNumber(storageAvailability, STORAGE_MAPPING, 50);
    const numCropQuality = toMappedNumber(cropQuality, QUALITY_MAPPING, 50);

    // ── Step 6: Calculate DPS + net profit for each mandi ──────────
    const evaluationPromises = geocodedMandis.map(async (mandi) => {
      const modalPrice = Number(mandi.modal_price);
      const transportCost = calculateTransportCost(
        mandi.distanceKm,
        numTransportAvailability,
      );

      // Map mandi data → DPS input format
      const dpsInput = {
        cropQuality: numCropQuality,
        demand: Math.min(modalPrice / 25, 100), // Normalize price → demand proxy (0-100)
        price: modalPrice,
        weatherRisk,
        distance: mandi.distanceKm,
        transportAvailability: numTransportAvailability,
        storageAvailability: numStorageAvailability,
      };

      // Future scenario: predicted price & demand
      const futureInput = {
        ...dpsInput,
        price: predictPrice(dpsInput),
        demand: predictDemand(dpsInput),
      };

      // DPS now vs later
      const [dpsNow, dpsLater] = await Promise.all([
        calculateDPS(dpsInput),
        calculateDPS(futureInput),
      ]);

      const bestDPS = Math.max(dpsNow, dpsLater);
      const decision = dpsNow > dpsLater ? "Transport Now" : "Delay Shipment";
      const netProfit = modalPrice * quantity - transportCost;

      const predictedPrice = futureInput.price;
      const predictedDemand = futureInput.demand;

      return {
        mandiName: mandi.market,
        district: mandi.district,
        distanceKm: mandi.distanceKm,
        modalPrice,
        minPrice: Number(mandi.min_price),
        maxPrice: Number(mandi.max_price),
        transportCost,
        netProfit,
        dpsNow: Math.round(dpsNow * 100) / 100,
        dpsLater: Math.round(dpsLater * 100) / 100,
        bestDPS: Math.round(bestDPS * 100) / 100,
        decision,
        predictedPrice: Math.round(predictedPrice * 100) / 100,
        predictedDemand: Math.round(predictedDemand * 100) / 100,
      };
    });

    const evaluatedMandis = await Promise.all(evaluationPromises);

    // ── Step 7: Rank by DPS score (descending) ─────────────────────
    evaluatedMandis.sort((a, b) => b.bestDPS - a.bestDPS);

    // Assign ranks
    const rankedMandis = evaluatedMandis.map((mandi, index) => ({
      rank: index + 1,
      ...mandi,
    }));

    // ── Step 8: Return response ────────────────────────────────────
    return successResponse(
      res,
      {
        farmerLocation: {
          village,
          district,
          state,
          latitude: farmerCoords.latitude,
          longitude: farmerCoords.longitude,
        },
        commodity,
        searchRadiusKm: effectiveRadius ?? "nationwide",
        radiusExpanded: effectiveRadius !== maxRadius,
        totalMandisFound: rankedMandis.length,
        recommendation: rankedMandis[0],
        allMandis: rankedMandis,
      },
      "Mandi recommendations generated successfully",
      200,
    );
  } catch (err) {
    console.error("Mandi recommendation error:", err);
    return errorResponse(
      res,
      "Failed to generate mandi recommendations",
      err.message,
      500,
    );
  }
};

// ── Confirm a mandi selection — saves the recommendation to DB ──────
export const confirmMandi = async (req, res) => {
  try {
    const body = req.body || {};

    // Support both structured payload and legacy flat payload
    const farmerLocation = body.farmerLocation || (
      body.village && body.district && body.state
        ? {
            village: body.village,
            district: body.district,
            state: body.state,
            latitude: Number(body.latitude ?? 0),
            longitude: Number(body.longitude ?? 0),
          }
        : null
    );

    const rawMandi = body.selectedMandi || (
      body.mandiName
        ? {
            mandiName: body.mandiName,
            district: body.mandiDistrict || body.district || "",
            distanceKm: Number(body.distanceKm ?? 0),
            modalPrice: Number(body.modalPrice ?? 0),
            transportCost: Number(body.transportCost ?? 0),
            netProfit: Number(body.netProfit ?? 0),
            bestDPS: Number(body.bestDPS ?? 0),
            decision: body.decision || "Transport Now",
            rank: Number(body.rank ?? 1),
          }
        : null
    );

    const commodity = body.commodity;

    // Basic validation
    if (!farmerLocation || !commodity || !rawMandi || !rawMandi.mandiName) {
      return errorResponse(
        res,
        "Missing required fields",
        "farmerLocation, commodity, and selectedMandi are required",
        400,
      );
    }

    const normalizedLocation = {
      village: farmerLocation.village,
      district: farmerLocation.district,
      state: farmerLocation.state,
      latitude: Number(farmerLocation.latitude ?? 0),
      longitude: Number(farmerLocation.longitude ?? 0),
    };

    const normalizedMandi = {
      ...rawMandi,
      district: rawMandi.district || normalizedLocation.district,
      distanceKm: Number(rawMandi.distanceKm ?? 0),
      modalPrice: Number(rawMandi.modalPrice ?? 0),
      transportCost: Number(rawMandi.transportCost ?? 0),
      netProfit: Number(rawMandi.netProfit ?? 0),
      bestDPS: Number(rawMandi.bestDPS ?? 0),
      decision: rawMandi.decision || "Transport Now",
      rank: Number(rawMandi.rank ?? 1),
    };

    const recommendation = await Recommendation.create({
      farmerLocation: normalizedLocation,
      commodity,
      quantity: Number(body.quantity ?? 0),
      cropQuality: toMappedNumber(body.cropQuality, QUALITY_MAPPING, 50),
      selectedMandi: normalizedMandi,
      weatherRisk: body.weatherRisk != null && Number.isFinite(Number(body.weatherRisk)) ? Number(body.weatherRisk) : undefined,
      transportAvailability: body.transportAvailability != null ? toMappedNumber(body.transportAvailability, TRANSPORT_MAPPING, 50) : undefined,
      storageAvailability: body.storageAvailability != null ? toMappedNumber(body.storageAvailability, STORAGE_MAPPING, 50) : undefined,
      totalMandisEvaluated: body.totalMandisEvaluated,
    });

    return successResponse(
      res,
      { recommendation },
      "Mandi selection confirmed and saved",
      201,
    );
  } catch (err) {
    console.error("Confirm mandi error:", err);
    return errorResponse(
      res,
      "Failed to confirm mandi selection",
      err.message,
      500,
    );
  }
};
