import { Link, useNavigate } from "react-router-dom";
import { Store, TrendingUp } from "lucide-react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { useLanguage } from "@/context/LanguageContext";
import { parseHomeVoiceIntent } from "@/utils/voiceHelpers";
import {
  MandiShopIcon,
  ProfitChartIcon,
  WeatherCloudSunIcon,
  ShieldCheckIcon,
} from "@/components/CropIcons";
import { HeroSpeakCircle } from "@/components/VoiceButtons";

export default function Home() {
  const { t, startVoiceInput, speakText } = useLanguage();
  const navigate = useNavigate();

  const handleHeroVoice = () => {
    const started = startVoiceInput((transcript) => {
      const { path } = parseHomeVoiceIntent(transcript);
      navigate(path);
    });
    if (!started) {
      speakText(`${t.heroTitle}. ${t.ctaFindMandi}, ${t.ctaPrices}`, {
        englishFallback: `${t.heroSubtitle}. Tap Find Best Mandi or View Market Prices.`,
      });
    }
  };

  const stats = [
    {
      value: "500+",
      native: t.statMandis,
      english: "(Mandis Covered)",
      icon: <MandiShopIcon size={64} />,
      to: "/find-mandi",
    },
    {
      value: "+15%",
      native: t.statIncome,
      english: "(Higher Income)",
      icon: <ProfitChartIcon size={64} />,
      to: "/find-mandi",
    },
    {
      value: "24/7",
      native: t.statWeather,
      english: "(Weather Updates)",
      icon: <WeatherCloudSunIcon size={64} />,
      to: "/weather",
    },
    {
      value: "100%",
      native: t.statFree,
      english: "(Free to Use)",
      icon: <ShieldCheckIcon size={64} />,
      to: "/prices",
    },
  ];

  return (
    <div style={{ display: "flex", minHeight: "100vh", flexDirection: "column", background: "#f7f4eb" }}>
      <Header />

      <main style={{ flex: 1 }}>
        {/* Real Farm Photo Hero Banner */}
        <section
          style={{
            padding: "58px 0 66px",
            position: "relative",
            overflow: "hidden",
            backgroundColor: "#14532d",
          }}
        >
          <img
            src="/hero-farmer.jpg"
            alt="Indian farmer in wheat field"
            style={{
              position: "absolute",
              inset: 0,
              width: "100%",
              height: "100%",
              objectFit: "cover",
              objectPosition: "center 30%",
              pointerEvents: "none",
            }}
          />
          <div
            style={{
              position: "absolute",
              inset: 0,
              background:
                "linear-gradient(110deg, rgba(16, 68, 27, 0.88) 0%, rgba(20, 83, 45, 0.78) 55%, rgba(15, 58, 24, 0.88) 100%)",
              pointerEvents: "none",
            }}
          />
          <div
            className="container"
            style={{
              position: "relative",
              zIndex: 1,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <div style={{ textAlign: "center", maxWidth: "760px", width: "100%" }}>
              <h1
                style={{
                  fontSize: "clamp(1.85rem, 4.2vw, 3.1rem)",
                  fontWeight: 800,
                  color: "#ffffff",
                  lineHeight: 1.2,
                  marginBottom: "12px",
                  letterSpacing: "-0.01em",
                  fontFamily: "'Noto Sans Devanagari', 'Inter', sans-serif",
                }}
              >
                {t.heroTitle}
              </h1>
              <p
                style={{
                  fontSize: "clamp(1rem, 2vw, 1.35rem)",
                  color: "rgba(255, 255, 255, 0.9)",
                  fontWeight: 500,
                  marginBottom: "34px",
                }}
              >
                {t.heroSubtitle}
              </p>

              {/* CTA Buttons */}
              <div
                style={{
                  display: "flex",
                  flexWrap: "wrap",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: "18px",
                }}
              >
                <Link
                  to="/find-mandi"
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "12px",
                    padding: "14px 28px",
                    borderRadius: "12px",
                    background: "linear-gradient(180deg, #eab308 0%, #d49816 100%)",
                    color: "#111827",
                    textDecoration: "none",
                    boxShadow: "0 6px 20px rgba(0, 0, 0, 0.25)",
                    transition: "transform 0.15s ease",
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = "translateY(-2px)";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = "translateY(0)";
                  }}
                >
                  <Store style={{ width: "26px", height: "26px", color: "#111827" }} />
                  <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", lineHeight: 1.2 }}>
                    <span style={{ fontSize: "16px", fontWeight: 800 }}>{t.ctaFindMandi}</span>
                    <span style={{ fontSize: "13px", fontWeight: 600 }}>Find Best Mandi</span>
                  </div>
                </Link>

                <Link
                  to="/prices"
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "12px",
                    padding: "14px 28px",
                    borderRadius: "12px",
                    background: "#ffffff",
                    color: "#111827",
                    textDecoration: "none",
                    boxShadow: "0 6px 20px rgba(0, 0, 0, 0.2)",
                    transition: "transform 0.15s ease",
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = "translateY(-2px)";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = "translateY(0)";
                  }}
                >
                  <TrendingUp style={{ width: "26px", height: "26px", color: "#111827" }} />
                  <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", lineHeight: 1.2 }}>
                    <span style={{ fontSize: "16px", fontWeight: 800 }}>{t.ctaPrices}</span>
                    <span style={{ fontSize: "13px", fontWeight: 600, color: "#374151" }}>View Market Prices</span>
                  </div>
                </Link>
              </div>
            </div>

            {/* Hero Speak Circle: centered below CTAs on mobile, right-aligned on desktop */}
            <div className="flex justify-center mt-6 md:hidden">
              <HeroSpeakCircle onClick={handleHeroVoice} size={92} />
            </div>
            <div
              style={{
                position: "absolute",
                right: "32px",
                top: "50%",
                transform: "translateY(-50%)",
              }}
              className="hidden md:block"
            >
              <HeroSpeakCircle onClick={handleHeroVoice} size={106} />
            </div>
          </div>
        </section>

        {/* 4 Illustrated Stat Cards */}
        <section style={{ padding: "36px 0 64px", background: "#f7f4eb" }}>
          <div className="container">
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(230px, 1fr))",
                gap: "20px",
              }}
            >
              {stats.map((item, idx) => (
                <Link
                  key={idx}
                  to={item.to}
                  style={{
                    background: "#ffffff",
                    borderRadius: "18px",
                    padding: "24px 22px",
                    border: "1px solid #e6e1d4",
                    boxShadow: "0 4px 14px rgba(0, 0, 0, 0.04)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: "12px",
                    textDecoration: "none",
                    transition: "transform 0.18s ease, box-shadow 0.18s ease",
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = "translateY(-3px)";
                    e.currentTarget.style.boxShadow = "0 10px 24px rgba(22, 94, 38, 0.1)";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = "translateY(0)";
                    e.currentTarget.style.boxShadow = "0 4px 14px rgba(0, 0, 0, 0.04)";
                  }}
                >
                  <div>
                    <div
                      style={{
                        fontSize: "34px",
                        fontWeight: 900,
                        color: "#111827",
                        lineHeight: 1.05,
                        marginBottom: "8px",
                        letterSpacing: "-0.02em",
                      }}
                    >
                      {item.value}
                    </div>
                    <div
                      style={{
                        fontSize: "17px",
                        fontWeight: 800,
                        color: "#111827",
                        lineHeight: 1.25,
                      }}
                    >
                      {item.native}
                    </div>
                    <div style={{ fontSize: "13px", fontWeight: 500, color: "#4b5563" }}>
                      {item.english}
                    </div>
                  </div>
                  <div style={{ flexShrink: 0 }}>{item.icon}</div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
