import express from "express";
import axios from "axios";

const router = express.Router();

const SUPPORTED_LANGS = new Set(["hi", "pa", "mr", "ta", "te", "bn", "en"]);
const TTS_CACHE = new Map();
const MAX_CACHE_ENTRIES = 150;

/**
 * Split text into <= 180-char chunks at word boundaries for Google TTS limits.
 */
function chunkText(text, maxLen = 180) {
  const words = text.trim().split(/\s+/);
  const chunks = [];
  let current = "";
  for (const word of words) {
    if (!current) {
      current = word.slice(0, maxLen);
    } else if (current.length + 1 + word.length <= maxLen) {
      current += " " + word;
    } else {
      chunks.push(current);
      current = word.slice(0, maxLen);
    }
  }
  if (current) chunks.push(current);
  return chunks.slice(0, 4);
}

router.get("/", async (req, res) => {
  try {
    const rawLang = String(req.query.lang || "hi").split("-")[0].toLowerCase();
    const lang = SUPPORTED_LANGS.has(rawLang) ? rawLang : "hi";
    const text = String(req.query.text || "").trim();

    if (!text) {
      return res.status(400).json({ success: false, message: "text query param is required" });
    }

    const cacheKey = `${lang}:${text.slice(0, 500)}`;
    if (TTS_CACHE.has(cacheKey)) {
      res.set("Content-Type", "audio/mpeg");
      res.set("Cache-Control", "public, max-age=86400");
      return res.send(TTS_CACHE.get(cacheKey));
    }

    const chunks = chunkText(text, 180);
    const buffers = [];
    for (const chunk of chunks) {
      const url = `https://translate.googleapis.com/translate_tts?ie=UTF-8&client=tw-ob&tl=${encodeURIComponent(lang)}&q=${encodeURIComponent(chunk)}`;
      const response = await axios.get(url, {
        responseType: "arraybuffer",
        timeout: 10000,
        headers: {
          "User-Agent": "Mozilla/5.0",
        },
      });
      buffers.push(Buffer.from(response.data));
    }

    const audioBuffer = Buffer.concat(buffers);

    if (TTS_CACHE.size >= MAX_CACHE_ENTRIES) {
      const oldestKey = TTS_CACHE.keys().next().value;
      TTS_CACHE.delete(oldestKey);
    }
    TTS_CACHE.set(cacheKey, audioBuffer);

    res.set("Content-Type", "audio/mpeg");
    res.set("Cache-Control", "public, max-age=86400");
    return res.send(audioBuffer);
  } catch (err) {
    console.error("TTS proxy error:", err.message);
    return res.status(502).json({ success: false, message: "Failed to synthesize speech" });
  }
});

export default router;
