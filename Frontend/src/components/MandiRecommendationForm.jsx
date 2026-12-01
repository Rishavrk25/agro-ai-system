import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import {
  MapPin,
  Loader2,
  Check,
  Minus,
  Plus,
  ArrowRight,
} from "lucide-react";
import { INDIAN_STATES, COMMODITIES } from "@/utils/constants";
import { useLanguage } from "@/context/LanguageContext";
import { getLocalizedCropName } from "@/utils/voiceHelpers";
import {
  CropIllustration,
  LeafFreshIcon,
  TruckCartoonIcon,
  SnowflakeCartoonIcon,
} from "@/components/CropIcons";
import { AudioSpeakerButton, InputMicButton } from "@/components/VoiceButtons";

const QUICK_CROPS = [
  { value: "Wheat", label: "गेहूँ", en: "Wheat" },
  { value: "Rice", label: "धान", en: "Rice" },
  { value: "Potato", label: "आलू", en: "Potato" },
  { value: "Tomato", label: "टमाटर", en: "Tomato" },
  { value: "Onion", label: "प्याज", en: "Onion" },
  { value: "Cotton", label: "कपास", en: "Cotton" },
];

const QUALITY_CARDS = [
  { value: "A", label: "Good", tone: "good", activeBg: "#dcfce7", activeBorder: "#16a34a" },
  { value: "B", label: "Medium", tone: "medium", activeBg: "#fef9c3", activeBorder: "#ca8a04" },
  { value: "C", label: "Poor", tone: "poor", activeBg: "#fee2e2", activeBorder: "#dc2626" },
];

export function MandiRecommendationForm({ externalCropHint, voicePatch }) {
  const navigate = useNavigate();
  const { t, lang } = useLanguage();
  const [isLoading, setIsLoading] = useState(false);
  const [isDetecting, setIsDetecting] = useState(false);
  const [formData, setFormData] = useState({
    village: "",
    district: "",
    state: "",
    commodity: externalCropHint || "Tomato",
    cropQuality: "A",
    transportAvailability: "rental",
    storageAvailability: "available",
    quantity: 10,
    maxRadius: 100,
  });

  useEffect(() => {
    if (!voicePatch) return;
    setFormData((prev) => ({
      ...prev,
      ...(voicePatch.commodity ? { commodity: voicePatch.commodity } : {}),
      ...(voicePatch.quantity ? { quantity: voicePatch.quantity } : {}),
    }));
  }, [voicePatch]);

  const updateField = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleDetectLocation = () => {
    if (!("geolocation" in navigator)) {
      alert("Geolocation is not supported by your browser.");
      return;
    }
    setIsDetecting(true);
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const lat = position.coords.latitude;
        const lon = position.coords.longitude;
        try {
          const res = await axios.get(
            `${import.meta.env.VITE_API_URL}/location/reverse?lat=${lat}&lon=${lon}`
          );
          if (res.data.success) {
            const { village, district, state } = res.data.data;
            setFormData((prev) => ({
              ...prev,
              village: village || prev.village,
              district: district || prev.district,
              state: state || prev.state,
            }));
          }
        } catch (error) {
          console.error("Failed to reverse geocode:", error);
          alert("Could not automatically determine exact village/district.");
        } finally {
          setIsDetecting(false);
        }
      },
      (err) => {
        console.error(err);
        alert("Location access denied or unavailable.");
        setIsDetecting(false);
      }
    );
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setIsLoading(true);
    sessionStorage.setItem("mandiFormData", JSON.stringify(formData));
    navigate("/find-mandi/results");
  };

  const cycleTransport = () => {
    const order = ["rental", "own", "none"];
    const next = order[(order.indexOf(formData.transportAvailability) + 1) % order.length];
    updateField("transportAvailability", next);
  };

  const toggleStorage = () => {
    updateField(
      "storageAvailability",
      formData.storageAvailability === "available" ? "none" : "available"
    );
  };

  const isFormValid =
    formData.village.trim() &&
    formData.district.trim() &&
    formData.state &&
    formData.commodity;

  const cardStyle = {
    background: "#ffffff",
    borderRadius: "16px",
    border: "1px solid #e5e0d4",
    boxShadow: "0 2px 10px rgba(0, 0, 0, 0.04)",
    padding: "18px 20px",
  };

  const creamInputStyle = {
    height: "44px",
    borderRadius: "12px",
    border: "1px solid #e5decb",
    background: "#faf5ea",
    padding: "0 14px",
    fontSize: "14px",
    fontWeight: 600,
    color: "#1f2937",
    outline: "none",
    width: "100%",
  };

  const transportLabelMap = {
    rental: "Rental",
    own: "Own",
    limited: "Limited",
    none: "No",
  };

  return (
    <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
      {/* 1. Location Card */}
      <div style={cardStyle}>
        <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "14px" }}>
          <h2 style={{ fontSize: "17px", fontWeight: 800, color: "#111827", margin: 0 }}>
            {t.stepLocation}
          </h2>
          <AudioSpeakerButton
            text={`${t.stepLocation}. ${t.autoDetect}`}
            englishText="Step 1: Your Location. Tap Auto-Detect Location or enter village, district, and state."
            size={28}
          />
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(175px, 1fr))",
            gap: "12px",
            alignItems: "center",
          }}
        >
          <button
            type="button"
            onClick={handleDetectLocation}
            disabled={isDetecting}
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "8px",
              padding: "8px 14px",
              minHeight: "46px",
              borderRadius: "12px",
              border: "none",
              background: "linear-gradient(180deg, #257a36 0%, #195f27 100%)",
              color: "#ffffff",
              cursor: isDetecting ? "not-allowed" : "pointer",
              boxShadow: "0 3px 10px rgba(25, 95, 39, 0.28)",
              textAlign: "left",
            }}
          >
            {isDetecting ? (
              <Loader2 style={{ width: "18px", height: "18px", animation: "spin 1s linear infinite", flexShrink: 0 }} />
            ) : (
              <MapPin style={{ width: "18px", height: "18px", flexShrink: 0 }} />
            )}
            <div style={{ display: "flex", flexDirection: "column", lineHeight: 1.15 }}>
              <span style={{ fontSize: "12.5px", fontWeight: 700 }}>
                {isDetecting ? "खोज रहे हैं..." : t.autoDetect}
              </span>
              <span style={{ fontSize: "10.5px", opacity: 0.88 }}>Auto-Detect Location</span>
            </div>
          </button>

          <div style={{ position: "relative" }}>
            <MapPin
              style={{
                position: "absolute",
                left: "12px",
                top: "50%",
                transform: "translateY(-50%)",
                width: "16px",
                height: "16px",
                color: "#4b5563",
                pointerEvents: "none",
              }}
            />
            <input
              type="text"
              required
              placeholder={t.villagePlaceholder}
              value={formData.village}
              onChange={(e) => updateField("village", e.target.value)}
              style={{ ...creamInputStyle, paddingLeft: "36px", paddingRight: "42px" }}
            />
            <div style={{ position: "absolute", right: "8px", top: "50%", transform: "translateY(-50%)" }}>
              <InputMicButton
                label="Speak village name"
                onInterim={(val) => updateField("village", val)}
                onTranscript={(val) => updateField("village", val)}
              />
            </div>
          </div>

          <div style={{ position: "relative" }}>
            <input
              type="text"
              required
              placeholder={t.districtPlaceholder}
              value={formData.district}
              onChange={(e) => updateField("district", e.target.value)}
              style={{ ...creamInputStyle, paddingRight: "42px" }}
            />
            <div style={{ position: "absolute", right: "8px", top: "50%", transform: "translateY(-50%)" }}>
              <InputMicButton
                label="Speak district name"
                onInterim={(val) => updateField("district", val)}
                onTranscript={(val) => updateField("district", val)}
              />
            </div>
          </div>

          <select
            required
            value={formData.state}
            onChange={(e) => updateField("state", e.target.value)}
            style={{ ...creamInputStyle, cursor: "pointer" }}
          >
            <option value="">{t.statePlaceholder}</option>
            {INDIAN_STATES.map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* 2. Crop Selection + Quantity + Freshness Card */}
      <div style={cardStyle}>
        <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "14px" }}>
          <h2 style={{ fontSize: "17px", fontWeight: 800, color: "#111827", margin: 0 }}>
            {t.stepCrop}
          </h2>
          <AudioSpeakerButton
            text={`${t.stepCrop}. ${getLocalizedCropName(formData.commodity, lang)}, ${formData.quantity} ${t.quintal}`}
            englishText={`Step 2: Select Crop. Currently selected ${formData.commodity}, ${formData.quantity} quintals.`}
            size={28}
          />
        </div>

        <div
          style={{
            display: "grid",
            gap: "18px",
          }}
          className="grid-cols-1 lg:grid-cols-[1.55fr_1fr]"
        >
          {/* Left: Visual Crop Tile Grid + Other Crop Dropdown */}
          <div>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fill, minmax(92px, 1fr))",
                gap: "10px",
              }}
            >
              {QUICK_CROPS.map((crop) => {
                const selected = formData.commodity === crop.value;
                return (
                  <button
                    key={crop.value}
                    type="button"
                    onClick={() => updateField("commodity", crop.value)}
                    style={{
                      position: "relative",
                      background: selected ? "#f0fdf4" : "#ffffff",
                      border: selected ? "2.5px solid #165e26" : "1.5px solid #e5e0d4",
                      borderRadius: "14px",
                      padding: "10px 6px 8px",
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: "4px",
                      cursor: "pointer",
                      boxShadow: selected ? "0 4px 12px rgba(22, 94, 38, 0.14)" : "none",
                      transition: "all 0.15s ease",
                    }}
                  >
                    {selected && (
                      <span
                        style={{
                          position: "absolute",
                          top: "-7px",
                          right: "-7px",
                          width: "22px",
                          height: "22px",
                          borderRadius: "999px",
                          background: "#165e26",
                          color: "#ffffff",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          border: "2px solid #ffffff",
                        }}
                      >
                        <Check size={12} strokeWidth={3} />
                      </span>
                    )}
                    <CropIllustration name={crop.value} size={56} rounded="10px" />
                    <span style={{ fontSize: "13px", fontWeight: 700, color: "#111827" }}>
                      {crop.label}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Other crops select */}
            <div style={{ marginTop: "10px", display: "flex", alignItems: "center", gap: "10px" }}>
              <select
                aria-label="Other crop"
                value={formData.commodity}
                onChange={(e) => updateField("commodity", e.target.value)}
                style={{
                  ...creamInputStyle,
                  height: "38px",
                  maxWidth: "260px",
                  fontSize: "13px",
                  cursor: "pointer",
                }}
              >
                {COMMODITIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
              <span style={{ fontSize: "12px", color: "#6b7280", fontWeight: 500 }}>
                Selected: <strong>{formData.commodity}</strong>
              </span>
            </div>
          </div>

          {/* Right: Quantity Stepper & Freshness Cards */}
          <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", gap: "14px" }}>
            {/* Quantity Stepper */}
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: "10px",
              }}
            >
              <button
                type="button"
                aria-label="Decrease quantity"
                onClick={() => updateField("quantity", Math.max(1, formData.quantity - 1))}
                style={{
                  width: "38px",
                  height: "38px",
                  borderRadius: "10px",
                  border: "1px solid #e5decb",
                  background: "#faf5ea",
                  color: "#111827",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  cursor: "pointer",
                }}
              >
                <Minus size={18} strokeWidth={2.5} />
              </button>

              <div style={{ display: "flex", alignItems: "baseline", gap: "6px" }}>
                <input
                  type="number"
                  min={1}
                  max={500}
                  value={formData.quantity}
                  onChange={(e) => {
                    const val = parseInt(e.target.value, 10);
                    updateField("quantity", Number.isFinite(val) && val > 0 ? Math.min(500, val) : 1);
                  }}
                  style={{
                    width: "60px",
                    textAlign: "center",
                    fontSize: "24px",
                    fontWeight: 900,
                    color: "#111827",
                    border: "none",
                    background: "transparent",
                    outline: "none",
                  }}
                />
                <span style={{ fontSize: "17px", fontWeight: 800, color: "#111827" }}>
                  {t.quintal}
                </span>
              </div>

              <button
                type="button"
                aria-label="Increase quantity"
                onClick={() => updateField("quantity", Math.min(500, formData.quantity + 1))}
                style={{
                  width: "38px",
                  height: "38px",
                  borderRadius: "10px",
                  border: "1px solid #e5decb",
                  background: "#faf5ea",
                  color: "#111827",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  cursor: "pointer",
                }}
              >
                <Plus size={18} strokeWidth={2.5} />
              </button>
            </div>

            {/* Freshness / Quality Leaf Selector */}
            <div>
              <div style={{ fontSize: "13.5px", fontWeight: 700, color: "#1f2937", marginBottom: "8px" }}>
                {t.freshness}
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "8px" }}>
                {QUALITY_CARDS.map((q) => {
                  const active = formData.cropQuality === q.value;
                  return (
                    <button
                      key={q.value}
                      type="button"
                      onClick={() => updateField("cropQuality", q.value)}
                      style={{
                        background: active ? q.activeBg : "#ffffff",
                        border: active ? `2px solid ${q.activeBorder}` : "1.5px solid #e5e0d4",
                        borderRadius: "12px",
                        padding: "8px 4px",
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "center",
                        gap: "2px",
                        cursor: "pointer",
                      }}
                    >
                      <LeafFreshIcon tone={q.tone} size={30} />
                      <span style={{ fontSize: "12px", fontWeight: 700, color: "#111827" }}>
                        {q.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 3. Transport, Storage & Distance Card */}
      <div style={cardStyle}>
        <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "14px" }}>
          <h2 style={{ fontSize: "17px", fontWeight: 800, color: "#111827", margin: 0 }}>
            {t.stepTransport}
          </h2>
          <AudioSpeakerButton
            text={`${t.stepTransport}. ${t.distanceRange} ${formData.maxRadius} km`}
            englishText={`Step 3: Transport and Distance. Search radius ${formData.maxRadius} kilometers.`}
            size={28}
          />
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
            gap: "12px",
            alignItems: "center",
          }}
        >
          {/* Transport toggle card */}
          <button
            type="button"
            onClick={cycleTransport}
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: "10px",
              padding: "10px 14px",
              borderRadius: "12px",
              border:
                formData.transportAvailability !== "none"
                  ? "2px solid #165e26"
                  : "1.5px solid #e5e0d4",
              background: formData.transportAvailability !== "none" ? "#f4fbf5" : "#faf7ef",
              cursor: "pointer",
              textAlign: "left",
            }}
          >
            <div>
              <div style={{ fontSize: "14px", fontWeight: 700, color: "#111827", lineHeight: 1.25 }}>
                {t.transportAvail}
              </div>
              <div style={{ fontSize: "11.5px", fontWeight: 600, color: "#165e26", marginTop: "2px" }}>
                {transportLabelMap[formData.transportAvailability] || "Rental"}
              </div>
            </div>
            <TruckCartoonIcon size={42} />
          </button>

          {/* Storage toggle card */}
          <button
            type="button"
            onClick={toggleStorage}
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: "10px",
              padding: "10px 14px",
              borderRadius: "12px",
              border:
                formData.storageAvailability === "available"
                  ? "2px solid #165e26"
                  : "1.5px solid #e5e0d4",
              background: formData.storageAvailability === "available" ? "#f4fbf5" : "#faf7ef",
              cursor: "pointer",
              textAlign: "left",
            }}
          >
            <div>
              <div style={{ fontSize: "14px", fontWeight: 700, color: "#111827", lineHeight: 1.25 }}>
                {t.storageAvail}
              </div>
              <div style={{ fontSize: "11.5px", fontWeight: 600, color: "#2563eb", marginTop: "2px" }}>
                {formData.storageAvailability === "available" ? "Available" : "None"}
              </div>
            </div>
            <SnowflakeCartoonIcon size={38} />
          </button>

          {/* Distance Range Slider */}
          <div style={{ padding: "4px 6px" }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "8px" }}>
              <span style={{ fontSize: "14px", fontWeight: 700, color: "#111827" }}>
                {t.distanceRange}
              </span>
              <span style={{ fontSize: "15px", fontWeight: 800, color: "#111827" }}>
                {formData.maxRadius} km
              </span>
            </div>
            <input
              type="range"
              min={25}
              max={300}
              step={25}
              value={formData.maxRadius}
              onChange={(e) => updateField("maxRadius", Number(e.target.value))}
              style={{
                width: "100%",
                accentColor: "#1b652a",
                cursor: "pointer",
                height: "6px",
              }}
            />
          </div>
        </div>
      </div>

      {/* Full-Width Submit CTA */}
      <button
        type="submit"
        disabled={isLoading || !isFormValid}
        style={{
          width: "100%",
          padding: "16px 24px",
          borderRadius: "14px",
          border: "none",
          background: isFormValid
            ? "linear-gradient(180deg, #217833 0%, #155523 100%)"
            : "#cbd5e1",
          color: isFormValid ? "#ffffff" : "#475569",
          fontSize: "17px",
          fontWeight: 800,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: "10px",
          cursor: isFormValid ? "pointer" : "not-allowed",
          boxShadow: isFormValid ? "0 6px 18px rgba(21, 85, 35, 0.3)" : "none",
        }}
      >
        {isLoading ? (
          <>
            <Loader2 style={{ width: "20px", height: "20px", animation: "spin 1s linear infinite" }} />
            Searching Best Mandis...
          </>
        ) : (
          <>
            <span>{t.submitFindMandi} / Find Best Mandis</span>
            <ArrowRight style={{ width: "20px", height: "20px" }} />
          </>
        )}
      </button>
      {!isFormValid && (
        <p style={{ textAlign: "center", fontSize: "13px", color: "#6b7280", margin: 0 }}>
          Please enter your Village, District, and State (or tap Auto-Detect Location) to search.
        </p>
      )}
    </form>
  );
}

export default MandiRecommendationForm;
