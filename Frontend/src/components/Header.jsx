import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  Home as HomeIcon,
  MapPin,
  TrendingUp,
  CloudSun,
  Phone,
  Volume2,
  Menu,
  X,
} from "lucide-react";
import { AgroMandiLogoIcon } from "@/components/CropIcons";
import { LANGUAGES, useLanguage } from "@/context/LanguageContext";

export function Header() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();
  const { lang, setLang, t, speakText } = useLanguage();

  const navLinks = [
    { to: "/", native: t.navHome, english: "Home", icon: HomeIcon },
    { to: "/find-mandi", native: t.navFindMandi, english: "Find Mandi", icon: MapPin },
    { to: "/prices", native: t.navPrices, english: "Market Prices", icon: TrendingUp },
    { to: "/weather", native: t.navWeather, english: "Weather", icon: CloudSun },
  ];

  const isActive = (path) => {
    if (path === "/") return location.pathname === "/";
    return location.pathname.startsWith(path);
  };

  const handleHeaderSpeak = () => {
    const path = location.pathname;
    if (path.startsWith("/find-mandi")) {
      speakText(`${t.findMandiBanner}. ${t.stepLocation}, ${t.stepCrop}, ${t.stepTransport}`, {
        englishFallback: "Find Best Mandi. Step 1: Your location. Step 2: Select crop. Step 3: Transport and distance.",
      });
    } else if (path.startsWith("/prices")) {
      speakText(`${t.pricesBanner}. ${t.topGainers}, ${t.topLosers}, ${t.allPrices}`, {
        englishFallback: "Today's Market Prices. View top gainers, top losers, and all commodity prices.",
      });
    } else if (path.startsWith("/weather")) {
      speakText(`${t.weatherBanner}. ${t.forecast7Days}, ${t.farmingAdvisory}`, {
        englishFallback: "Weather Forecast. View current weather, 7-day forecast, and farming advisory.",
      });
    } else {
      speakText(`${t.heroTitle}. ${t.ctaFindMandi}, ${t.ctaPrices}`, {
        englishFallback: `${t.heroSubtitle}. Choose Find Best Mandi or View Market Prices.`,
      });
    }
  };

  return (
    <header
      style={{
        position: "sticky",
        top: 0,
        zIndex: 50,
        width: "100%",
        background: "#ffffff",
        borderBottom: "1px solid #e5e0d4",
        boxShadow: "0 2px 10px rgba(0, 0, 0, 0.04)",
      }}
    >
      <style>{`
        .agro-desktop-nav { display: none !important; }
        .agro-mobile-btn { display: flex !important; }
        @media (min-width: 960px) {
          .agro-desktop-nav { display: flex !important; }
          .agro-mobile-btn { display: none !important; }
        }
      `}</style>

      <div
        className="container"
        style={{
          display: "flex",
          height: "74px",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "12px",
        }}
      >
        {/* Logo */}
        <Link
          to="/"
          style={{
            display: "flex",
            alignItems: "center",
            gap: "10px",
            textDecoration: "none",
            flexShrink: 0,
          }}
        >
          <div
            style={{
              width: "44px",
              height: "44px",
              borderRadius: "10px",
              background: "linear-gradient(180deg, #1f7330 0%, #155523 100%)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              boxShadow: "0 3px 10px rgba(21, 85, 35, 0.25)",
            }}
          >
            <AgroMandiLogoIcon size={28} />
          </div>
          <div style={{ display: "flex", flexDirection: "column", lineHeight: 1.15 }}>
            <span
              style={{
                fontSize: "19px",
                fontWeight: 800,
                color: "#1b652a",
                letterSpacing: "-0.02em",
              }}
            >
              AgroMandi
            </span>
            <span
              style={{
                fontSize: "12px",
                fontWeight: 600,
                color: "#374151",
                fontFamily: "'Noto Sans Devanagari', sans-serif",
              }}
            >
              {t.brandSub}
            </span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav
          className="agro-desktop-nav"
          style={{ alignItems: "center", gap: "8px" }}
        >
          {navLinks.map((link) => {
            const Icon = link.icon;
            const active = isActive(link.to);
            return (
              <Link
                key={link.to}
                to={link.to}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "8px",
                  padding: active ? "8px 16px" : "8px 12px",
                  borderRadius: "12px",
                  textDecoration: "none",
                  background: active
                    ? "linear-gradient(180deg, #217833 0%, #165924 100%)"
                    : "transparent",
                  color: active ? "#ffffff" : "#1f2937",
                  boxShadow: active ? "0 4px 12px rgba(22, 89, 36, 0.35)" : "none",
                  transition: "all 0.18s ease",
                }}
              >
                <Icon
                  style={{
                    width: "18px",
                    height: "18px",
                    color: active ? "#ffffff" : "#111827",
                    flexShrink: 0,
                  }}
                />
                <div style={{ display: "flex", flexDirection: "column", lineHeight: 1.15 }}>
                  <span style={{ fontSize: "13.5px", fontWeight: 700, whiteSpace: "nowrap" }}>
                    {link.native}
                  </span>
                  <span
                    style={{
                      fontSize: "11px",
                      fontWeight: 500,
                      color: active ? "rgba(255,255,255,0.88)" : "#4b5563",
                      whiteSpace: "nowrap",
                    }}
                  >
                    {link.english}
                  </span>
                </div>
              </Link>
            );
          })}
        </nav>

        {/* Right Controls */}
        <div
          className="agro-desktop-nav"
          style={{ alignItems: "center", gap: "14px", flexShrink: 0 }}
        >
          <select
            aria-label="Select Language"
            value={lang}
            onChange={(e) => setLang(e.target.value)}
            style={{
              height: "38px",
              padding: "0 12px",
              borderRadius: "10px",
              border: "1px solid #d6d1c4",
              background: "#ffffff",
              fontSize: "13px",
              fontWeight: 600,
              color: "#1f2937",
              cursor: "pointer",
              outline: "none",
            }}
          >
            {LANGUAGES.map((l) => (
              <option key={l.code} value={l.code}>
                {l.label}
              </option>
            ))}
          </select>

          <a
            href="tel:1800000000"
            style={{
              display: "flex",
              alignItems: "center",
              gap: "8px",
              textDecoration: "none",
              color: "#111827",
            }}
          >
            <Phone style={{ width: "18px", height: "18px", color: "#111827" }} />
            <div style={{ display: "flex", flexDirection: "column", lineHeight: 1.15 }}>
              <span style={{ fontSize: "11px", fontWeight: 600, color: "#4b5563" }}>
                {t.helpline}
              </span>
              <span style={{ fontSize: "13.5px", fontWeight: 800, color: "#111827" }}>
                1800-XXX-XXXX
              </span>
            </div>
          </a>

          <button
            type="button"
            onClick={handleHeaderSpeak}
            aria-label="Read page aloud"
            title="Read aloud"
            style={{
              width: "42px",
              height: "42px",
              borderRadius: "10px",
              border: "1px solid #eab308",
              background: "#facc15",
              color: "#111827",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              cursor: "pointer",
              boxShadow: "0 3px 8px rgba(234, 179, 8, 0.28)",
            }}
          >
            <Volume2 style={{ width: "20px", height: "20px" }} />
          </button>
        </div>

        {/* Mobile Controls */}
        <div className="agro-mobile-btn" style={{ alignItems: "center", gap: "8px" }}>
          <button
            type="button"
            onClick={handleHeaderSpeak}
            aria-label="Read aloud"
            style={{
              width: "38px",
              height: "38px",
              borderRadius: "10px",
              border: "1px solid #eab308",
              background: "#facc15",
              color: "#111827",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              cursor: "pointer",
            }}
          >
            <Volume2 style={{ width: "18px", height: "18px" }} />
          </button>
          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-label="Toggle Menu"
            style={{
              width: "38px",
              height: "38px",
              borderRadius: "10px",
              border: "1px solid #d6d1c4",
              background: "#faf7ef",
              color: "#111827",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              cursor: "pointer",
            }}
          >
            {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div
          style={{
            background: "#ffffff",
            borderTop: "1px solid #e5e0d4",
            padding: "14px 16px 18px",
            display: "flex",
            flexDirection: "column",
            gap: "8px",
          }}
        >
          {navLinks.map((link) => {
            const Icon = link.icon;
            const active = isActive(link.to);
            return (
              <Link
                key={link.to}
                to={link.to}
                onClick={() => setMobileMenuOpen(false)}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "10px",
                  padding: "10px 14px",
                  borderRadius: "10px",
                  textDecoration: "none",
                  background: active ? "#1b652a" : "#faf7ef",
                  color: active ? "#ffffff" : "#1f2937",
                  fontWeight: 700,
                }}
              >
                <Icon size={18} />
                <span>{link.native}</span>
                <span style={{ fontSize: "12px", opacity: 0.8 }}>({link.english})</span>
              </Link>
            );
          })}
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "10px", marginTop: "6px" }}>
            <select
              value={lang}
              onChange={(e) => setLang(e.target.value)}
              style={{
                flex: 1,
                height: "40px",
                padding: "0 12px",
                borderRadius: "10px",
                border: "1px solid #d6d1c4",
                background: "#ffffff",
                fontWeight: 600,
              }}
            >
              {LANGUAGES.map((l) => (
                <option key={l.code} value={l.code}>
                  {l.label}
                </option>
              ))}
            </select>
            <div style={{ fontSize: "12px", fontWeight: 700, color: "#111827" }}>
              📞 1800-XXX-XXXX
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
