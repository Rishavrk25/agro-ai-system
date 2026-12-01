import { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import axios from "axios";
import { MapPin, Navigation, Loader2 } from "lucide-react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { useLanguage } from "@/context/LanguageContext";
import { extractSpokenCity, formatWeatherSpeech } from "@/utils/voiceHelpers";
import {
  WeatherIllustration,
  DropletMetricIcon,
  WindMetricIcon,
  RainMetricIcon,
  UvSunMetricIcon,
  WateringCanIcon,
  AlertShieldIcon,
  HarvestWheatIcon,
} from "@/components/CropIcons";
import {
  AudioSpeakerButton,
  InlineSpeakPill,
} from "@/components/VoiceButtons";

const defaultCurrentWeather = {
  location: "New Delhi",
  temperature: 32,
  condition: "Partly Cloudy",
  conditionHi: "हल्के बादल",
  iconCondition: "cloudy",
  humidity: 65,
  windSpeed: 12,
  rainfall: 0,
  uvIndex: 7,
};

const defaultForecast = [
  { day: "Today", dayHi: "आज", high: 32, low: 24, condition: "cloudy", rain: 10 },
  { day: "Tomorrow", dayHi: "कल", high: 31, low: 23, condition: "cloudy", rain: 20 },
  { day: "Wed", dayHi: "बुध", high: 29, low: 22, condition: "rainy", rain: 60 },
  { day: "Thu", dayHi: "गुरु", high: 30, low: 23, condition: "rainy", rain: 40 },
  { day: "Fri", dayHi: "शुक्र", high: 33, low: 24, condition: "sunny", rain: 0 },
  { day: "Sat", dayHi: "शनि", high: 34, low: 25, condition: "sunny", rain: 0 },
  { day: "Sun", dayHi: "रवि", high: 33, low: 24, condition: "sunny", rain: 0 },
];

const WEEKDAY_HINDI = {
  Sun: "रवि",
  Mon: "सोम",
  Tue: "मंगल",
  Wed: "बुध",
  Thu: "गुरु",
  Fri: "शुक्र",
  Sat: "शनि",
};

function mapWeatherCondition(id) {
  if (id >= 200 && id < 600) return "rainy";
  if (id === 800) return "sunny";
  return "cloudy";
}

function getConditionHindi(cond) {
  if (cond === "rainy") return "बारिश की संभावना";
  if (cond === "sunny") return "साफ़ धूप";
  return "हल्के बादल";
}

function formatDayLabels(dateString) {
  const date = new Date(dateString);
  const today = new Date();
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  if (date.toDateString() === today.toDateString()) {
    return { day: "Today", dayHi: "आज" };
  }
  if (date.toDateString() === tomorrow.toDateString()) {
    return { day: "Tomorrow", dayHi: "कल" };
  }
  const shortDay = date.toLocaleDateString("en-US", { weekday: "short" });
  return { day: shortDay, dayHi: WEEKDAY_HINDI[shortDay] || shortDay };
}

export default function Weather() {
  const { t, lang } = useLanguage();
  const [searchParams] = useSearchParams();
  const initialCity = searchParams.get("city");
  const [location, setLocation] = useState(initialCity || "New Delhi");
  const [currentWeather, setCurrentWeather] = useState(defaultCurrentWeather);
  const [forecast, setForecast] = useState(defaultForecast);
  const [selectedDayIdx, setSelectedDayIdx] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchWeather = async (city, lat = null, lon = null) => {
    if (!city && (!lat || !lon)) return;
    setLoading(true);
    setError(null);
    try {
      let url = `${import.meta.env.VITE_API_URL}/weather?`;
      if (lat && lon) {
        url += `lat=${lat}&lon=${lon}`;
      } else {
        url += `city=${encodeURIComponent(city)}`;
      }
      const res = await axios.get(url);
      if (res.data.success) {
        const current = res.data.current;
        const forecastData = res.data.forecast.list;
        const iconCond = mapWeatherCondition(current.weather[0].id);

        setLocation(current.name);
        setCurrentWeather({
          location: current.name,
          temperature: Math.round(current.main.temp),
          condition: current.weather[0].description
            .split(" ")
            .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
            .join(" "),
          conditionHi: getConditionHindi(iconCond),
          iconCondition: iconCond,
          humidity: current.main.humidity,
          windSpeed: Math.round(current.wind.speed * 3.6),
          rainfall: current.rain && current.rain["1h"] ? current.rain["1h"] : 0,
          uvIndex: iconCond === "sunny" ? 7 : 5,
        });

        const dailyForecasts = {};
        forecastData.forEach((item) => {
          const date = item.dt_txt.split(" ")[0];
          if (!dailyForecasts[date] || item.dt_txt.includes("12:00:00")) {
            dailyForecasts[date] = item;
          }
        });

        const next7Days = Object.values(dailyForecasts)
          .slice(0, 7)
          .map((item) => {
            const labels = formatDayLabels(item.dt_txt);
            return {
              ...labels,
              high: Math.round(item.main.temp_max),
              low: Math.round(item.main.temp_min),
              condition: mapWeatherCondition(item.weather[0].id),
              rain: item.pop ? Math.round(item.pop * 100) : 0,
            };
          });

        if (next7Days.length > 0) {
          setForecast(next7Days);
          setSelectedDayIdx(0);
        }
      }
    } catch (err) {
      console.error(err);
      setError("Failed to fetch weather data. Please try another city.");
    } finally {
      setLoading(false);
    }
  };

  const handleDetectLocation = () => {
    if (!("geolocation" in navigator)) {
      setError("Geolocation is not supported by your browser.");
      return;
    }
    setLoading(true);
    setError(null);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        fetchWeather(null, position.coords.latitude, position.coords.longitude);
      },
      () => {
        setError("Location access denied or unavailable.");
        setLoading(false);
      }
    );
  };

  useEffect(() => {
    if (initialCity) {
      fetchWeather(initialCity);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialCity]);

  const handleVoiceCity = (transcript) => {
    const city = extractSpokenCity(transcript) || transcript.trim();
    if (city) {
      setLocation(city);
      fetchWeather(city);
    }
  };

  const advisories = [
    {
      title: `${t.irrigationTitle} / Irrigation Advisory`,
      msg: `${t.irrigationMsg} / Good time to irrigate.`,
      enSpeech: "Irrigation Advisory. Good time to irrigate.",
      bg: "#e6f3fc",
      border: "#b8dcf5",
      icon: <WateringCanIcon size={46} />,
    },
    {
      title: `${t.protectionTitle} / Crop Protection`,
      msg: `${t.protectionMsg} / Protect crops against pests.`,
      enSpeech: "Crop Protection. Protect crops against pests.",
      bg: "#fef2d2",
      border: "#f3d58b",
      icon: <AlertShieldIcon size={46} />,
    },
    {
      title: `${t.harvestTitle} / Harvest Window`,
      msg: `${t.harvestMsg} / Good harvest window.`,
      enSpeech: "Harvest Window. Good harvest window.",
      bg: "#e2f5e6",
      border: "#a6dbb2",
      icon: <HarvestWheatIcon size={46} />,
    },
  ];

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
              justifyContent: "center",
              gap: "12px",
              flexWrap: "wrap",
            }}
          >
            <h1
              style={{
                fontSize: "clamp(1.25rem, 2.5vw, 1.8rem)",
                fontWeight: 800,
                color: "#ffffff",
                margin: 0,
                textAlign: "center",
              }}
            >
              {t.weatherBanner} / Weather Forecast
            </h1>
            <AudioSpeakerButton
              variant="yellow"
              size={34}
              text={formatWeatherSpeech(currentWeather.location, currentWeather.temperature, currentWeather.humidity, lang)}
              englishText={`${currentWeather.location}: ${currentWeather.temperature} degrees, ${currentWeather.condition}`}
            />
          </div>
        </section>

        <section style={{ padding: "22px 0 64px", background: "#f7f4eb" }}>
          <div className="container" style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
            {/* Search Location Row */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                fetchWeather(location);
              }}
              style={{ display: "flex", alignItems: "center", gap: "12px", flexWrap: "wrap" }}
            >
              <div style={{ position: "relative", flex: 1, minWidth: "240px" }}>
                <MapPin
                  style={{
                    position: "absolute",
                    left: "16px",
                    top: "50%",
                    transform: "translateY(-50%)",
                    width: "18px",
                    height: "18px",
                    color: "#4b5563",
                  }}
                />
                <input
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="नई दिल्ली / New Delhi"
                  style={{
                    width: "100%",
                    height: "48px",
                    paddingLeft: "44px",
                    paddingRight: "48px",
                    borderRadius: "999px",
                    border: "1.5px solid #dfd9cb",
                    background: "#ffffff",
                    fontSize: "15.5px",
                    fontWeight: 600,
                    color: "#111827",
                    outline: "none",
                  }}
                />
                <button
                  type="button"
                  onClick={handleDetectLocation}
                  title="Detect My Location"
                  aria-label="Detect My Location"
                  style={{
                    position: "absolute",
                    right: "8px",
                    top: "50%",
                    transform: "translateY(-50%)",
                    width: "34px",
                    height: "34px",
                    borderRadius: "999px",
                    border: "1px solid #d1fae5",
                    background: "#f0fdf4",
                    color: "#165e26",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    cursor: "pointer",
                  }}
                >
                  <Navigation size={15} />
                </button>
              </div>

              <InlineSpeakPill
                onInterim={(val) => setLocation(extractSpokenCity(val) || val)}
                onTranscript={handleVoiceCity}
              />

              <button
                type="submit"
                disabled={loading}
                style={{
                  height: "48px",
                  padding: "0 22px",
                  borderRadius: "12px",
                  border: "none",
                  background: "linear-gradient(180deg, #217833 0%, #155523 100%)",
                  color: "#ffffff",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  lineHeight: 1.15,
                  cursor: "pointer",
                  boxShadow: "0 4px 12px rgba(21, 85, 35, 0.28)",
                }}
              >
                {loading ? (
                  <Loader2 size={18} style={{ animation: "spin 1s linear infinite" }} />
                ) : (
                  <>
                    <span style={{ fontSize: "13.5px", fontWeight: 700 }}>{t.getWeather}</span>
                    <span style={{ fontSize: "11px", opacity: 0.9 }}>Get Weather</span>
                  </>
                )}
              </button>
            </form>

            {error && (
              <div
                style={{
                  padding: "10px 16px",
                  borderRadius: "12px",
                  background: "#fee2e2",
                  border: "1px solid #fca5a5",
                  color: "#991b1b",
                  fontSize: "13.5px",
                  fontWeight: 600,
                }}
              >
                {error}
              </div>
            )}

            {/* Main Current Weather Green Card */}
            <div
              style={{
                background: "linear-gradient(135deg, #288038 0%, #1f6b2d 100%)",
                borderRadius: "20px",
                padding: "24px 28px",
                color: "#ffffff",
                boxShadow: "0 8px 24px rgba(25, 95, 39, 0.25)",
                display: "grid",
                gap: "24px",
                alignItems: "center",
              }}
              className="grid-cols-1 md:grid-cols-[1.15fr_1fr]"
            >
              {/* Left: Icon + Temp + Condition + Location */}
              <div style={{ display: "flex", alignItems: "center", gap: "20px", flexWrap: "wrap" }}>
                <WeatherIllustration condition={currentWeather.iconCondition} size={86} />
                <div>
                  <div style={{ display: "flex", alignItems: "center", gap: "18px", flexWrap: "wrap" }}>
                    <span style={{ fontSize: "clamp(2.6rem, 5vw, 3.6rem)", fontWeight: 900, lineHeight: 1 }}>
                      {currentWeather.temperature}°C
                    </span>
                    <div>
                      <div style={{ fontSize: "20px", fontWeight: 800, lineHeight: 1.2 }}>
                        {currentWeather.conditionHi}
                      </div>
                      <div style={{ fontSize: "16px", fontWeight: 500, opacity: 0.92 }}>
                        {currentWeather.condition}
                      </div>
                    </div>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: "10px", marginTop: "8px" }}>
                    <span style={{ fontSize: "15.5px", fontWeight: 600 }}>
                      {currentWeather.location}
                    </span>
                    <AudioSpeakerButton
                      variant="yellow"
                      size={28}
                      text={formatWeatherSpeech(currentWeather.location, currentWeather.temperature, currentWeather.humidity, lang)}
                      englishText={`${currentWeather.location}: ${currentWeather.temperature} degrees Celsius, ${currentWeather.condition}, Humidity ${currentWeather.humidity} percent`}
                    />
                  </div>
                </div>
              </div>

              {/* Right: 2x2 Metrics */}
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(2, minmax(140px, 1fr))",
                  gap: "16px",
                }}
              >
                {[
                  {
                    icon: <DropletMetricIcon size={28} />,
                    value: `${currentWeather.humidity}%`,
                    label: `${t.humidity} / Humidity`,
                  },
                  {
                    icon: <RainMetricIcon size={28} />,
                    value: `${currentWeather.rainfall} mm`,
                    label: `${t.rain} / Rain`,
                  },
                  {
                    icon: <WindMetricIcon size={28} />,
                    value: `${currentWeather.windSpeed} km/h`,
                    label: `${t.wind} / Wind`,
                  },
                  {
                    icon: <UvSunMetricIcon size={28} />,
                    value: `${currentWeather.uvIndex}`,
                    label: `${t.uvIndex} / UV Index`,
                  },
                ].map((m, idx) => (
                  <div key={idx} style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                    <div
                      style={{
                        width: "44px",
                        height: "44px",
                        borderRadius: "10px",
                        background: "#ffffff",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        flexShrink: 0,
                      }}
                    >
                      {m.icon}
                    </div>
                    <div>
                      <div style={{ fontSize: "19px", fontWeight: 800, lineHeight: 1.1 }}>{m.value}</div>
                      <div style={{ fontSize: "12px", opacity: 0.9 }}>{m.label}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* 7-Day Forecast Section */}
            <div>
              <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "12px" }}>
                <h2 style={{ fontSize: "19px", fontWeight: 800, color: "#111827", margin: 0 }}>
                  {t.forecast7Days} / 7-Day Forecast
                </h2>
                <AudioSpeakerButton
                  size={28}
                  text={forecast.map((d) => `${d.day}: high ${d.high} degrees, rain ${d.rain} percent`).join(". ")}
                />
              </div>

              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(125px, 1fr))",
                  gap: "12px",
                }}
              >
                {forecast.map((d, idx) => {
                  const active = idx === selectedDayIdx;
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setSelectedDayIdx(idx)}
                      style={{
                        background: active
                          ? "linear-gradient(180deg, #278038 0%, #175c25 100%)"
                          : "#ffffff",
                        color: active ? "#ffffff" : "#111827",
                        border: active ? "1.5px solid #175c25" : "1px solid #e5e0d4",
                        borderRadius: "16px",
                        padding: "14px 10px",
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "center",
                        gap: "6px",
                        cursor: "pointer",
                        boxShadow: active
                          ? "0 6px 18px rgba(23, 92, 37, 0.25)"
                          : "0 2px 8px rgba(0, 0, 0, 0.03)",
                      }}
                    >
                      <div style={{ fontSize: "14px", fontWeight: 700 }}>
                        {d.dayHi} / {d.day}
                      </div>
                      <WeatherIllustration condition={d.condition} size={46} />
                      <div style={{ fontSize: "15px", fontWeight: 800 }}>
                        {d.high}°C / {d.low}°C
                      </div>
                      <div style={{ fontSize: "13px", fontWeight: 600, opacity: active ? 0.95 : 0.75 }}>
                        {d.rain}%
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Farming Advisory Section */}
            <div>
              <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "12px" }}>
                <h2 style={{ fontSize: "19px", fontWeight: 800, color: "#111827", margin: 0 }}>
                  {t.farmingAdvisory} / Farming Advisory
                </h2>
                <AudioSpeakerButton
                  size={28}
                  text={advisories.map((a) => `${a.title}: ${a.msg}`).join(". ")}
                  englishText={advisories.map((a) => a.enSpeech).join(" ")}
                />
              </div>

              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
                  gap: "14px",
                }}
              >
                {advisories.map((adv, idx) => (
                  <div
                    key={idx}
                    style={{
                      background: adv.bg,
                      border: `1.5px solid ${adv.border}`,
                      borderRadius: "16px",
                      padding: "16px 18px",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      gap: "12px",
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                      <div style={{ flexShrink: 0 }}>{adv.icon}</div>
                      <div>
                        <div style={{ fontSize: "15px", fontWeight: 800, color: "#111827", lineHeight: 1.25 }}>
                          {adv.title}
                        </div>
                        <div style={{ fontSize: "13px", fontWeight: 500, color: "#374151", marginTop: "4px", lineHeight: 1.35 }}>
                          {adv.msg}
                        </div>
                      </div>
                    </div>
                    <AudioSpeakerButton
                      size={30}
                      text={`${adv.title}. ${adv.msg}`}
                      englishText={adv.enSpeech}
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
