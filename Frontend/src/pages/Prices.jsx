import { useState, useEffect } from "react";
import axios from "axios";
import { Search, RefreshCw, Activity } from "lucide-react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { useLanguage } from "@/context/LanguageContext";
import { CropIllustration } from "@/components/CropIcons";
import {
  AudioSpeakerButton,
  InlineSpeakPill,
  FloatingSpeakFAB,
} from "@/components/VoiceButtons";

const COMMODITY_META = [
  { name: "Wheat", hindi: "गेहूँ", aliases: ["wheat", "gehu", "गेहूं", "गेहूँ"] },
  { name: "Rice", hindi: "धान", aliases: ["rice", "paddy", "dhan", "धान", "चावल"] },
  { name: "Maize", hindi: "मक्का", aliases: ["maize", "makka", "मक्का"] },
  { name: "Bajra", hindi: "बाजरा", aliases: ["bajra", "बाजरा"] },
  { name: "Gram", hindi: "चना", aliases: ["gram", "chana", "चना"] },
  { name: "Soybean", hindi: "सोयाबीन", aliases: ["soybean", "soyabean", "सोयाबीन"] },
  { name: "Cotton", hindi: "कपास", aliases: ["cotton", "kapas", "कपास"] },
  { name: "Groundnut", hindi: "मूंगफली", aliases: ["groundnut", "peanut", "मूंगफली"] },
  { name: "Mustard", hindi: "सरसों", aliases: ["mustard", "sarson", "सरसों"] },
  { name: "Onion", hindi: "प्याज", aliases: ["onion", "pyaz", "प्याज"] },
  { name: "Potato", hindi: "आलू", aliases: ["potato", "aloo", "आलू"] },
  { name: "Tomato", hindi: "टमाटर", aliases: ["tomato", "tamatar", "टमाटर"] },
];

export default function Prices() {
  const { t, speakText } = useLanguage();
  const [searchTerm, setSearchTerm] = useState("");
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [pricesData, setPricesData] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchPrices = async () => {
    setIsRefreshing(true);
    try {
      const res = await axios.get(`${import.meta.env.VITE_API_URL}/prices`);
      if (res.data.success) {
        const fetchedPrices = res.data.data.prices || [];
        const merged = fetchedPrices.map((fp) => {
          const info = COMMODITY_META.find((i) => i.name === fp.name);
          return {
            ...fp,
            hindi: info?.hindi || fp.name,
            aliases: info?.aliases || [fp.name.toLowerCase()],
          };
        });
        setPricesData(merged);
      }
    } catch (error) {
      console.error("Failed to fetch prices:", error);
    } finally {
      setIsRefreshing(false);
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPrices();
  }, []);

  const handleVoiceSearch = (transcript) => {
    const clean = transcript.trim();
    const lower = clean.toLowerCase();
    const matched = COMMODITY_META.find((c) =>
      c.aliases.some((alias) => lower.includes(alias))
    );
    setSearchTerm(matched ? matched.name : clean);
  };

  const filtered = pricesData.filter((c) => {
    const q = searchTerm.toLowerCase();
    return (
      c.name.toLowerCase().includes(q) ||
      c.hindi.includes(searchTerm) ||
      (c.aliases && c.aliases.some((a) => a.includes(q)))
    );
  });

  const topGainers = [...pricesData]
    .filter((c) => c.change > 0)
    .sort((a, b) => b.change - a.change)
    .slice(0, 3);

  const topLosers = [...pricesData]
    .filter((c) => c.change < 0)
    .sort((a, b) => a.change - b.change)
    .slice(0, 3);

  return (
    <div style={{ display: "flex", minHeight: "100vh", flexDirection: "column", background: "#f7f4eb" }}>
      <Header />

      <main style={{ flex: 1 }}>
        {/* Slim Dark-Green Grid Banner */}
        <section className="agro-grid-banner" style={{ padding: "18px 0" }}>
          <div
            className="container"
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: "12px",
              flexWrap: "wrap",
            }}
          >
            <div style={{ width: "120px" }} className="hidden md:block" />

            <div style={{ display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap", justifyContent: "center" }}>
              <h1
                style={{
                  fontSize: "clamp(1.25rem, 2.5vw, 1.8rem)",
                  fontWeight: 800,
                  color: "#ffffff",
                  margin: 0,
                  textAlign: "center",
                }}
              >
                {t.pricesBanner} / Today&apos;s Market Prices
              </h1>
              <span
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "5px",
                  padding: "4px 10px",
                  borderRadius: "999px",
                  background: "#22c55e",
                  color: "#ffffff",
                  fontSize: "12px",
                  fontWeight: 800,
                  letterSpacing: "0.04em",
                }}
              >
                <Activity size={13} />
                LIVE
              </span>
              <AudioSpeakerButton
                variant="yellow"
                size={34}
                text={`${t.pricesBanner}. ${pricesData.length} crops available.`}
              />
            </div>

            <button
              type="button"
              onClick={fetchPrices}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "8px",
                padding: "9px 16px",
                borderRadius: "10px",
                border: "none",
                background: "#ffffff",
                color: "#111827",
                fontSize: "13.5px",
                fontWeight: 700,
                cursor: "pointer",
                boxShadow: "0 2px 8px rgba(0,0,0,0.15)",
              }}
            >
              <span>{t.refresh} / Refresh</span>
              <RefreshCw
                size={15}
                style={{ animation: isRefreshing ? "spin 1s linear infinite" : "none" }}
              />
            </button>
          </div>
        </section>

        <section style={{ padding: "24px 0 64px", background: "#f7f4eb" }}>
          <div className="container" style={{ display: "flex", flexDirection: "column", gap: "22px" }}>
            {/* Search + Speak Row */}
            <div style={{ display: "flex", alignItems: "center", gap: "12px", flexWrap: "wrap" }}>
              <div style={{ position: "relative", flex: 1, minWidth: "240px" }}>
                <Search
                  style={{
                    position: "absolute",
                    left: "18px",
                    top: "50%",
                    transform: "translateY(-50%)",
                    width: "19px",
                    height: "19px",
                    color: "#6b7280",
                  }}
                />
                <input
                  type="text"
                  placeholder={t.searchCropPlaceholder}
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  style={{
                    width: "100%",
                    height: "52px",
                    paddingLeft: "48px",
                    paddingRight: "18px",
                    borderRadius: "999px",
                    border: "1.5px solid #dfd9cb",
                    background: "#ffffff",
                    fontSize: "15px",
                    fontWeight: 500,
                    color: "#111827",
                    outline: "none",
                    boxShadow: "0 2px 8px rgba(0,0,0,0.03)",
                  }}
                />
              </div>

              <InlineSpeakPill onTranscript={handleVoiceSearch} />
            </div>

            {/* Top Gainers / Top Losers Banners */}
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
                gap: "18px",
              }}
            >
              {/* Top Gainers */}
              <div
                style={{
                  background: "#def4e3",
                  border: "1.5px solid #96d6a6",
                  borderRadius: "16px",
                  padding: "18px 20px",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "8px",
                    fontSize: "17px",
                    fontWeight: 800,
                    color: "#14532d",
                    marginBottom: "14px",
                  }}
                >
                  <span>↑</span>
                  <span>{t.topGainers} / Top Gainers</span>
                </div>

                <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                  {topGainers.map((c) => (
                    <div
                      key={c.name}
                      style={{
                        display: "grid",
                        gridTemplateColumns: "32px 1.2fr 1fr auto",
                        alignItems: "center",
                        gap: "10px",
                      }}
                    >
                      <CropIllustration name={c.name} size={32} rounded="999px" />
                      <span style={{ fontSize: "15px", fontWeight: 700, color: "#111827" }}>
                        {c.hindi} ({c.name})
                      </span>
                      <span style={{ fontSize: "15px", fontWeight: 800, color: "#111827" }}>
                        • ₹{c.price.toLocaleString()} / {t.quintal}
                      </span>
                      <span style={{ fontSize: "14px", fontWeight: 800, color: "#15803d" }}>
                        ▲ +{c.change}%
                      </span>
                    </div>
                  ))}
                  {!loading && topGainers.length === 0 && (
                    <p style={{ fontSize: "14px", color: "#166534", margin: 0 }}>
                      No rising commodities right now.
                    </p>
                  )}
                </div>
              </div>

              {/* Top Losers */}
              <div
                style={{
                  background: "#fde8e8",
                  border: "1.5px solid #f2b4b4",
                  borderRadius: "16px",
                  padding: "18px 20px",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "8px",
                    fontSize: "17px",
                    fontWeight: 800,
                    color: "#991b1b",
                    marginBottom: "14px",
                  }}
                >
                  <span>↓</span>
                  <span>{t.topLosers} / Top Losers</span>
                </div>

                <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                  {topLosers.map((c) => (
                    <div
                      key={c.name}
                      style={{
                        display: "grid",
                        gridTemplateColumns: "32px 1.2fr 1fr auto",
                        alignItems: "center",
                        gap: "10px",
                      }}
                    >
                      <CropIllustration name={c.name} size={32} rounded="999px" />
                      <span style={{ fontSize: "15px", fontWeight: 700, color: "#111827" }}>
                        {c.hindi} ({c.name})
                      </span>
                      <span style={{ fontSize: "15px", fontWeight: 800, color: "#111827" }}>
                        • ₹{c.price.toLocaleString()} / {t.quintal}
                      </span>
                      <span style={{ fontSize: "14px", fontWeight: 800, color: "#b91c1c" }}>
                        ▼ {c.change}%
                      </span>
                    </div>
                  ))}
                  {!loading && topLosers.length === 0 && (
                    <p style={{ fontSize: "14px", color: "#991b1b", margin: 0 }}>
                      No falling commodities right now.
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* All Commodity Prices Section Header */}
            <div style={{ display: "flex", alignItems: "center", gap: "10px", marginTop: "4px" }}>
              <h2 style={{ fontSize: "20px", fontWeight: 800, color: "#111827", margin: 0 }}>
                {t.allPrices} / All Commodity Prices
              </h2>
              <AudioSpeakerButton
                size={30}
                text={`${t.allPrices}. ${filtered.slice(0, 4).map((c) => `${c.name} ${c.price} rupees`).join(", ")}`}
              />
            </div>

            {/* 4-Column Crop Cards Grid */}
            {loading ? (
              <div style={{ padding: "48px", textAlign: "center", color: "#4b5563", fontWeight: 600 }}>
                Loading market prices...
              </div>
            ) : (
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))",
                  gap: "18px",
                }}
              >
                {filtered.map((c) => {
                  const isUp = c.change > 0;
                  const isDown = c.change < 0;
                  return (
                    <div
                      key={c.name}
                      style={{
                        background: "#ffffff",
                        borderRadius: "18px",
                        border: "1px solid #e5e0d4",
                        boxShadow: "0 3px 12px rgba(0,0,0,0.04)",
                        padding: "20px 16px",
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "center",
                        textAlign: "center",
                        gap: "8px",
                        transition: "transform 0.16s ease, box-shadow 0.16s ease",
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.transform = "translateY(-3px)";
                        e.currentTarget.style.boxShadow = "0 8px 22px rgba(22, 94, 38, 0.09)";
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.transform = "translateY(0)";
                        e.currentTarget.style.boxShadow = "0 3px 12px rgba(0,0,0,0.04)";
                      }}
                    >
                      <CropIllustration name={c.name} size={92} rounded="14px" />

                      <div style={{ fontSize: "17px", fontWeight: 800, color: "#111827", marginTop: "4px" }}>
                        {c.hindi} <span style={{ fontWeight: 600, color: "#374151" }}>({c.name})</span>
                      </div>

                      <div style={{ fontSize: "19px", fontWeight: 900, color: "#111827" }}>
                        ₹{c.price.toLocaleString()} <span style={{ fontSize: "14px", fontWeight: 700 }}>/ {t.quintal}</span>
                      </div>

                      <span
                        style={{
                          padding: "3px 10px",
                          borderRadius: "8px",
                          fontSize: "13px",
                          fontWeight: 800,
                          background: isUp ? "#dcfce7" : isDown ? "#fee2e2" : "#f3f4f6",
                          color: isUp ? "#15803d" : isDown ? "#b91c1c" : "#4b5563",
                        }}
                      >
                        {isUp ? `▲ +${c.change}%` : isDown ? `▼ ${c.change}%` : "0%"}
                      </span>

                      <div style={{ marginTop: "4px" }}>
                        <AudioSpeakerButton
                          size={32}
                          text={`${c.hindi} ${c.name}, ${c.price} rupees per quintal`}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {!loading && filtered.length === 0 && (
              <div
                style={{
                  background: "#ffffff",
                  borderRadius: "16px",
                  border: "1px solid #e5e0d4",
                  padding: "40px",
                  textAlign: "center",
                  color: "#6b7280",
                  fontWeight: 600,
                }}
              >
                No crops matched &ldquo;{searchTerm}&rdquo;.
              </div>
            )}
          </div>
        </section>
      </main>

      <FloatingSpeakFAB
        onTranscript={handleVoiceSearch}
        onFallbackAction={() => speakText(t.pricesBanner)}
      />
      <Footer />
    </div>
  );
}
