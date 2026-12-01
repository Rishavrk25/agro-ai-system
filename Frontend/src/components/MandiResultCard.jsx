import { MapPin, TrendingUp, Clock, ArrowRight, Trophy, CheckCircle } from "lucide-react";
import { AudioSpeakerButton } from "@/components/VoiceButtons";
import { useLanguage } from "@/context/LanguageContext";
import { formatMandiCardSpeech } from "@/utils/voiceHelpers";

export function MandiResultCard({ mandi, isSelected, onSelect }) {
  const { lang } = useLanguage();
  const isTopRecommendation = mandi.rank === 1;
  const isDelayRecommended = mandi.decision === "Delay Shipment";

  const speechSummary = formatMandiCardSpeech(mandi, lang);
  const englishSummary = `${mandi.mandiName} mandi, ${mandi.distanceKm} kilometers away. Estimated net profit ${mandi.netProfit} rupees. Current price ${mandi.modalPrice} rupees per quintal. Recommendation: ${isDelayRecommended ? "Wait 1 Week" : "Sell Now"}.`;

  return (
    <div
      style={{
        background: "#ffffff",
        borderRadius: "18px",
        overflow: "hidden",
        border: isSelected
          ? "2.5px solid #165e26"
          : isTopRecommendation
          ? "1.5px solid #86efac"
          : "1px solid #e5e0d4",
        boxShadow: isSelected
          ? "0 8px 26px rgba(22, 94, 38, 0.16)"
          : "0 3px 12px rgba(0, 0, 0, 0.04)",
        transition: "transform 0.2s ease, box-shadow 0.2s ease",
      }}
      onMouseEnter={(e) => {
        if (!isSelected) {
          e.currentTarget.style.transform = "translateY(-3px)";
          e.currentTarget.style.boxShadow = "0 10px 24px rgba(0, 0, 0, 0.08)";
        }
      }}
      onMouseLeave={(e) => {
        if (!isSelected) {
          e.currentTarget.style.transform = "translateY(0)";
          e.currentTarget.style.boxShadow = "0 3px 12px rgba(0, 0, 0, 0.04)";
        }
      }}
    >
      {/* Card Header */}
      <div
        style={{
          padding: "16px 18px",
          background: isTopRecommendation
            ? "linear-gradient(180deg, #1f7330 0%, #155523 100%)"
            : isSelected
            ? "#eef9f0"
            : "#faf7ef",
          borderBottom: "1px solid #e5e0d4",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "10px",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "12px", minWidth: 0 }}>
          <div
            style={{
              width: "40px",
              height: "40px",
              borderRadius: "10px",
              background: isTopRecommendation ? "rgba(255,255,255,0.18)" : "#e8e2d3",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontWeight: 800,
              fontSize: "14px",
              color: isTopRecommendation ? "#ffffff" : "#1f2937",
              flexShrink: 0,
            }}
          >
            {isTopRecommendation ? <Trophy size={20} /> : `#${mandi.rank}`}
          </div>
          <div style={{ minWidth: 0 }}>
            <h3
              style={{
                fontSize: "17px",
                fontWeight: 800,
                color: isTopRecommendation ? "#ffffff" : "#111827",
                margin: 0,
                whiteSpace: "nowrap",
                overflow: "hidden",
                textOverflow: "ellipsis",
              }}
            >
              {mandi.mandiName}
            </h3>
            <p
              style={{
                fontSize: "12.5px",
                color: isTopRecommendation ? "rgba(255,255,255,0.88)" : "#4b5563",
                display: "flex",
                alignItems: "center",
                gap: "4px",
                margin: "2px 0 0",
              }}
            >
              <MapPin size={12} /> {mandi.district} ({mandi.distanceKm} km away)
            </p>
          </div>
        </div>

        <AudioSpeakerButton
          variant={isTopRecommendation ? "yellow" : "soft"}
          size={30}
          text={speechSummary}
          englishText={englishSummary}
        />
      </div>

      {/* Card Body */}
      <div style={{ padding: "18px", display: "flex", flexDirection: "column", gap: "14px" }}>
        {/* Net Profit Box */}
        <div
          style={{
            textAlign: "center",
            padding: "14px",
            background: "#def4e3",
            borderRadius: "14px",
            border: "1.5px solid #96d6a6",
          }}
        >
          <p style={{ fontSize: "13px", color: "#14532d", fontWeight: 700, marginBottom: "4px" }}>
            अनुमानित शुद्ध लाभ / Estimated Net Profit
          </p>
          <h2 style={{ fontSize: "28px", fontWeight: 900, color: "#14532d", margin: 0 }}>
            ₹{mandi.netProfit?.toLocaleString()}
          </h2>
          <p style={{ fontSize: "12px", color: "#166534", marginTop: "4px", marginBottom: 0 }}>
            After ₹{mandi.transportCost?.toLocaleString()} transport cost
          </p>
        </div>

        {/* Price Comparison */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            borderBottom: "1px solid #efeadd",
            paddingBottom: "14px",
          }}
        >
          <div style={{ flex: 1 }}>
            <p style={{ fontSize: "12px", color: "#6b7280", fontWeight: 600, marginBottom: "2px" }}>
              आज का भाव / Current
            </p>
            <p style={{ fontSize: "16px", fontWeight: 800, color: "#111827", margin: 0 }}>
              ₹{mandi.modalPrice?.toLocaleString()}/q
            </p>
          </div>
          <div style={{ width: "1px", background: "#efeadd", margin: "0 14px" }} />
          <div style={{ flex: 1, textAlign: "right" }}>
            <p style={{ fontSize: "12px", color: "#6b7280", fontWeight: 600, marginBottom: "2px" }}>
              अनुमानित / Est. Future
            </p>
            <p style={{ fontSize: "16px", fontWeight: 800, color: "#b45309", margin: 0 }}>
              {mandi.predictedPrice ? `₹${mandi.predictedPrice?.toLocaleString()}/q` : "N/A"}
            </p>
          </div>
        </div>

        {/* AI Recommendation & DPS */}
        <div
          style={{
            padding: "14px",
            borderRadius: "14px",
            background: isDelayRecommended ? "#fef2d2" : "#e2f5e6",
            border: `1.5px solid ${isDelayRecommended ? "#f3d58b" : "#a6dbb2"}`,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            textAlign: "center",
          }}
        >
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "6px",
              padding: "5px 14px",
              borderRadius: "999px",
              background: isDelayRecommended ? "#d97706" : "#165e26",
              color: "#ffffff",
              fontSize: "13px",
              fontWeight: 700,
              marginBottom: "8px",
            }}
          >
            {isDelayRecommended ? <Clock size={15} /> : <TrendingUp size={15} />}
            {isDelayRecommended ? "रुकें (1 सप्ताह) / Wait 1 Week" : "अभी बेचें / Sell Now"}
          </div>
          <p style={{ fontSize: "12.5px", color: "#374151", marginBottom: "8px", lineHeight: 1.4 }}>
            {isDelayRecommended
              ? "Prices are expected to rise. Hold your stock if you have storage."
              : "Best time to sell. Transport your crops today."}
          </p>

          <div
            style={{
              display: "flex",
              gap: "10px",
              fontSize: "11px",
              color: "#4b5563",
              fontWeight: 600,
              background: "rgba(255,255,255,0.7)",
              padding: "4px 10px",
              borderRadius: "6px",
            }}
          >
            <span>DPS: {mandi.dpsNow}</span>
            <span>•</span>
            <span>Future DPS: {mandi.dpsLater}</span>
          </div>
        </div>

        {/* Select Button */}
        <button
          type="button"
          onClick={() => onSelect(mandi)}
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: "8px",
            padding: "13px",
            borderRadius: "12px",
            border: isSelected ? "none" : "1.5px solid #d6d1c4",
            background: isSelected
              ? "linear-gradient(180deg, #217833 0%, #155523 100%)"
              : "#faf7ef",
            color: isSelected ? "#ffffff" : "#111827",
            fontSize: "14.5px",
            fontWeight: 800,
            cursor: "pointer",
            width: "100%",
            boxShadow: isSelected ? "0 4px 12px rgba(21, 85, 35, 0.25)" : "none",
          }}
        >
          {isSelected ? (
            <>
              <CheckCircle size={17} /> चयनित / Selected
            </>
          ) : (
            <>
              यह मंडी चुनें / Select Mandi <ArrowRight size={16} />
            </>
          )}
        </button>
      </div>
    </div>
  );
}

export default MandiResultCard;
