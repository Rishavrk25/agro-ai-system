import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  MapPin,
  List,
  BarChart3,
  RefreshCw,
  CheckCircle,
  Trophy,
} from "lucide-react";
import { Icon } from "@iconify/react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { MandiResultCard } from "@/components/MandiResultCard";
import { ResultsSummary } from "@/components/ResultsSummary";
import { LoadingScreen } from "@/components/LoadingScreen";
import { AudioSpeakerButton, FloatingSpeakFAB } from "@/components/VoiceButtons";
import { useLanguage } from "@/context/LanguageContext";
import { recommendMandi } from "@/services/api";

export default function Results() {
  const navigate = useNavigate();
  const { speakText } = useLanguage();
  const [formData, setFormData] = useState(null);
  const [results, setResults] = useState([]);
  const [selectedMandi, setSelectedMandi] = useState(null);
  const [mandiMeta, setMandiMeta] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState("list");

  const fetchResults = async (data) => {
    try {
      setIsLoading(true);
      setError(null);
      const payload = {
        village: data.village,
        district: data.district,
        state: data.state,
        commodity: data.commodity,
        cropQuality: data.cropQuality,
        transportAvailability: data.transportAvailability,
        storageAvailability: data.storageAvailability,
        quantity: data.quantity,
      };
      const response = await recommendMandi(payload, data.maxRadius);
      const apiResults =
        response.data?.data?.allMandis ||
        response.data?.allMandis ||
        response.data?.recommendations ||
        [];
      const mapped = apiResults.map((item, i) => ({
        rank: i + 1,
        mandiName: item.mandiName || item.mandi || `Mandi ${i + 1}`,
        district: item.district || data.district,
        distanceKm: Math.round(item.distanceKm || item.distance || 0),
        modalPrice: Number(item.modalPrice || item.modal_price || 0),
        minPrice: item.minPrice || item.min_price || 0,
        maxPrice: item.maxPrice || item.max_price || 0,
        transportCost: Math.round(item.transportCost || item.transport_cost || 0),
        netProfit: Math.round(item.netProfit || item.net_profit || 0),
        dpsNow: Math.round(item.dpsNow || item.dps_now || item.dps || 0),
        dpsLater: Math.round(item.dpsLater || item.dps_later || 0),
        bestDPS: Math.round(
          item.bestDPS ||
            item.best_dps ||
            Math.max(item.dpsNow || 0, item.dpsLater || 0)
        ),
        decision:
          item.decision ||
          (item.dpsNow >= item.dpsLater ? "Transport Now" : "Delay Shipment"),
        predictedPrice: item.predictedPrice || item.predicted_price || 0,
        predictedDemand: item.predictedDemand || item.predicted_demand || 0,
      }));
      setResults(mapped);
      setMandiMeta({
        farmerLocation: response.data?.data?.farmerLocation || null,
        totalMandisEvaluated:
          response.data?.data?.totalMandisFound ?? mapped.length,
      });
      if (mapped.length > 0) setSelectedMandi(mapped[0]);
    } catch (err) {
      console.error("Error fetching recommendations:", err);
      setError(
        err.response?.data?.message ||
          err.message ||
          "Failed to fetch recommendations"
      );
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    const storedData = sessionStorage.getItem("mandiFormData");
    if (!storedData) {
      navigate("/find-mandi");
      return;
    }
    const data = JSON.parse(storedData);
    setFormData(data);
    fetchResults(data);
  }, [navigate]);

  const handleSelectMandi = (mandi) => setSelectedMandi(mandi);

  const handleConfirmSelection = () => {
    if (selectedMandi && formData) {
      sessionStorage.setItem("selectedMandi", JSON.stringify(selectedMandi));
      if (mandiMeta) {
        sessionStorage.setItem("mandiMeta", JSON.stringify(mandiMeta));
      }
      navigate("/find-mandi/confirm");
    }
  };

  // Loading State
  if (isLoading || !formData) {
    return (
      <LoadingScreen
        titleHindi="सबसे अच्छी मंडी खोज रहे हैं..."
        title="Finding Best Mandis..."
        subtitle="Analyzing live mandi prices, weather risk, and transport costs for your crop"
        icon="flat-color-icons:shop"
        showSkeleton
      />
    );
  }

  // Error State
  if (error) {
    return (
      <div
        style={{
          display: "flex",
          minHeight: "100vh",
          flexDirection: "column",
          background: "#f7f4eb",
        }}
      >
        <Header />
        <main
          style={{
            flex: 1,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "32px 16px",
            background: "#f7f4eb",
          }}
        >
          <div
            style={{
              textAlign: "center",
              maxWidth: "430px",
              width: "100%",
              padding: "40px 28px",
              background: "#ffffff",
              borderRadius: "20px",
              border: "1px solid #e5e0d4",
              boxShadow: "0 8px 28px rgba(0, 0, 0, 0.06)",
            }}
          >
            <div style={{ display: "flex", justifyContent: "center", marginBottom: "14px" }}>
              <Icon icon="fluent-emoji-flat:warning" width={54} height={54} />
            </div>
            <h2
              style={{
                fontSize: "20px",
                fontWeight: 800,
                color: "#111827",
                marginBottom: "8px",
              }}
            >
              कुछ गड़बड़ हुई / Something went wrong
            </h2>
            <p style={{ fontSize: "14px", color: "#6b7280", marginBottom: "24px" }}>
              {error}
            </p>
            <div style={{ display: "flex", gap: "12px", justifyContent: "center" }}>
              <button
                type="button"
                onClick={() => navigate("/find-mandi")}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "6px",
                  padding: "10px 18px",
                  borderRadius: "12px",
                  border: "1.5px solid #d6d1c4",
                  background: "#faf7ef",
                  fontSize: "14px",
                  fontWeight: 700,
                  color: "#1f2937",
                  cursor: "pointer",
                }}
              >
                <ArrowLeft size={15} /> वापस / Back
              </button>
              <button
                type="button"
                onClick={() => fetchResults(formData)}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "6px",
                  padding: "10px 20px",
                  borderRadius: "12px",
                  background: "linear-gradient(180deg, #217833 0%, #155523 100%)",
                  border: "none",
                  color: "#ffffff",
                  fontSize: "14px",
                  fontWeight: 700,
                  cursor: "pointer",
                  boxShadow: "0 4px 12px rgba(21, 85, 35, 0.25)",
                }}
              >
                <RefreshCw size={15} /> फिर कोशिश करें / Retry
              </button>
            </div>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  const tabs = [
    { id: "list", label: "सूची / List View", icon: <List size={15} /> },
    { id: "compare", label: "तुलना / Compare", icon: <BarChart3 size={15} /> },
    { id: "map", label: "नक्शा / Map", icon: <MapPin size={15} /> },
  ];

  const topMandi = results[0];
  const summaryVoiceText = topMandi
    ? `Found ${results.length} mandis for ${formData.commodity}. Best mandi is ${topMandi.mandiName}, ${topMandi.distanceKm} kilometers away, estimated net profit ${topMandi.netProfit} rupees.`
    : `No mandis found for ${formData.commodity}.`;

  return (
    <div
      style={{
        display: "flex",
        minHeight: "100vh",
        flexDirection: "column",
        background: "#f7f4eb",
      }}
    >
      <Header />

      <main style={{ flex: 1 }}>
        {/* Slim Forest Green Banner */}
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
            <button
              type="button"
              onClick={() => navigate("/find-mandi")}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "6px",
                padding: "8px 14px",
                borderRadius: "10px",
                background: "rgba(255,255,255,0.14)",
                border: "1px solid rgba(255,255,255,0.28)",
                color: "#ffffff",
                fontSize: "13.5px",
                fontWeight: 700,
                cursor: "pointer",
              }}
            >
              <ArrowLeft size={15} /> वापस / Back
            </button>

            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "10px",
                flexWrap: "wrap",
                justifyContent: "center",
              }}
            >
              <h1
                style={{
                  fontSize: "clamp(1.2rem, 2.5vw, 1.75rem)",
                  fontWeight: 800,
                  color: "#ffffff",
                  margin: 0,
                  textAlign: "center",
                }}
              >
                मंडी सिफारिशें / Mandi Recommendations
              </h1>
              <AudioSpeakerButton
                variant="yellow"
                size={34}
                text={summaryVoiceText}
              />
            </div>

            <button
              type="button"
              onClick={() => fetchResults(formData)}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "8px",
                padding: "8px 16px",
                borderRadius: "10px",
                border: "none",
                background: "#ffffff",
                color: "#111827",
                fontSize: "13.5px",
                fontWeight: 700,
                cursor: "pointer",
                boxShadow: "0 2px 8px rgba(0, 0, 0, 0.15)",
              }}
            >
              <span>ताज़ा करें / Refresh</span>
              <RefreshCw size={15} />
            </button>
          </div>
        </section>

        {/* Summary Strip */}
        <section style={{ padding: "22px 0 8px", background: "#f7f4eb" }}>
          <div className="container">
            <ResultsSummary
              farmerLocation={{
                village: formData.village,
                district: formData.district,
                state: formData.state,
              }}
              commodity={formData.commodity}
              quantity={formData.quantity}
              searchRadius={formData.maxRadius}
              totalMandis={results.length}
            />
          </div>
        </section>

        {/* Tabs + Results Content */}
        <section style={{ padding: "18px 0 64px", background: "#f7f4eb" }}>
          <div className="container">
            {/* Tab Bar + Confirm Button */}
            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                alignItems: "center",
                justifyContent: "space-between",
                gap: "12px",
                marginBottom: "22px",
              }}
            >
              <div
                style={{
                  display: "flex",
                  background: "#ffffff",
                  borderRadius: "14px",
                  padding: "4px",
                  border: "1px solid #e5e0d4",
                  boxShadow: "0 2px 8px rgba(0, 0, 0, 0.04)",
                }}
              >
                {tabs.map((tab) => {
                  const active = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setActiveTab(tab.id)}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "6px",
                        padding: "9px 16px",
                        borderRadius: "10px",
                        border: "none",
                        fontSize: "13.5px",
                        fontWeight: 700,
                        cursor: "pointer",
                        background: active
                          ? "linear-gradient(180deg, #217833 0%, #155523 100%)"
                          : "transparent",
                        color: active ? "#ffffff" : "#4b5563",
                        boxShadow: active
                          ? "0 2px 8px rgba(21, 85, 35, 0.25)"
                          : "none",
                      }}
                    >
                      {tab.icon} {tab.label}
                    </button>
                  );
                })}
              </div>

              {selectedMandi && (
                <button
                  type="button"
                  onClick={handleConfirmSelection}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "8px",
                    padding: "11px 22px",
                    borderRadius: "12px",
                    background: "linear-gradient(180deg, #eab308 0%, #d49816 100%)",
                    border: "none",
                    color: "#111827",
                    fontSize: "14.5px",
                    fontWeight: 800,
                    cursor: "pointer",
                    boxShadow: "0 4px 14px rgba(212, 152, 22, 0.35)",
                  }}
                >
                  <CheckCircle size={17} />
                  पुष्टि करें / Confirm Selection
                </button>
              )}
            </div>

            {/* List View */}
            {activeTab === "list" &&
              (results.length === 0 ? (
                <div
                  style={{
                    background: "#ffffff",
                    borderRadius: "20px",
                    padding: "56px 28px",
                    textAlign: "center",
                    border: "1px solid #e5e0d4",
                    boxShadow: "0 4px 16px rgba(0, 0, 0, 0.04)",
                  }}
                >
                  <MapPin
                    style={{
                      width: "44px",
                      height: "44px",
                      color: "#9ca3af",
                      margin: "0 auto 14px",
                    }}
                  />
                  <h3
                    style={{
                      fontSize: "18px",
                      fontWeight: 800,
                      color: "#111827",
                      marginBottom: "8px",
                    }}
                  >
                    कोई मंडी नहीं मिली / No mandis found
                  </h3>
                  <p style={{ fontSize: "14px", color: "#6b7280", margin: 0 }}>
                    Try increasing your search radius or changing your location.
                  </p>
                </div>
              ) : (
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(auto-fill, minmax(310px, 1fr))",
                    gap: "20px",
                  }}
                >
                  {results.map((mandi) => (
                    <MandiResultCard
                      key={mandi.rank}
                      mandi={mandi}
                      isSelected={selectedMandi?.rank === mandi.rank}
                      onSelect={handleSelectMandi}
                    />
                  ))}
                </div>
              ))}

            {/* Compare View */}
            {activeTab === "compare" && (
              <div
                style={{
                  background: "#ffffff",
                  borderRadius: "18px",
                  overflow: "hidden",
                  border: "1px solid #e5e0d4",
                  boxShadow: "0 4px 16px rgba(0, 0, 0, 0.04)",
                }}
              >
                <div style={{ overflowX: "auto" }}>
                  <table
                    style={{
                      width: "100%",
                      borderCollapse: "collapse",
                      fontSize: "14px",
                    }}
                  >
                    <thead>
                      <tr style={{ background: "#faf5ea" }}>
                        {[
                          "Rank",
                          "Mandi",
                          "Distance",
                          "Modal Price",
                          "Transport",
                          "Net Profit",
                          "DPS",
                          "Action",
                        ].map((h, i) => (
                          <th
                            key={i}
                            style={{
                              padding: "14px 16px",
                              textAlign: i > 1 && i < 7 ? "right" : i === 7 ? "center" : "left",
                              fontWeight: 800,
                              color: "#1f2937",
                              fontSize: "12px",
                              letterSpacing: "0.04em",
                              textTransform: "uppercase",
                              whiteSpace: "nowrap",
                              borderBottom: "1px solid #e5e0d4",
                            }}
                          >
                            {h}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {results.map((m) => (
                        <tr
                          key={m.rank}
                          style={{
                            borderTop: "1px solid #efeadd",
                            background:
                              selectedMandi?.rank === m.rank
                                ? "#eef9f0"
                                : "transparent",
                          }}
                        >
                          <td style={{ padding: "14px 16px" }}>
                            <span
                              style={{
                                display: "inline-flex",
                                width: "30px",
                                height: "30px",
                                alignItems: "center",
                                justifyContent: "center",
                                borderRadius: "999px",
                                fontSize: "12px",
                                fontWeight: 800,
                                background:
                                  m.rank === 1 ? "#165e26" : "#f3efe4",
                                color: m.rank === 1 ? "#ffffff" : "#1f2937",
                              }}
                            >
                              {m.rank === 1 ? <Trophy size={14} /> : m.rank}
                            </span>
                          </td>
                          <td style={{ padding: "14px 16px" }}>
                            <p style={{ fontWeight: 800, color: "#111827", margin: 0 }}>
                              {m.mandiName}
                            </p>
                            <p style={{ fontSize: "12px", color: "#6b7280", margin: 0 }}>
                              {m.district}
                            </p>
                          </td>
                          <td style={{ padding: "14px 16px", textAlign: "right", color: "#374151", fontWeight: 600 }}>
                            {m.distanceKm} km
                          </td>
                          <td style={{ padding: "14px 16px", textAlign: "right", fontWeight: 700, color: "#111827" }}>
                            <div>₹{m.modalPrice?.toLocaleString()}</div>
                            {m.predictedPrice ? (
                              <div style={{ fontSize: "11px", color: "#b45309", fontWeight: 600, marginTop: "2px" }}>
                                Est: ₹{m.predictedPrice?.toLocaleString()}
                              </div>
                            ) : null}
                          </td>
                          <td style={{ padding: "14px 16px", textAlign: "right", fontWeight: 700, color: "#b91c1c" }}>
                            ₹{m.transportCost?.toLocaleString()}
                          </td>
                          <td style={{ padding: "14px 16px", textAlign: "right", fontWeight: 900, color: "#15803d", fontSize: "15px" }}>
                            ₹{m.netProfit?.toLocaleString()}
                          </td>
                          <td style={{ padding: "14px 16px", textAlign: "right", fontWeight: 700 }}>
                            {m.bestDPS}
                          </td>
                          <td style={{ padding: "14px 16px", textAlign: "center" }}>
                            <button
                              type="button"
                              onClick={() => handleSelectMandi(m)}
                              style={{
                                padding: "7px 14px",
                                borderRadius: "8px",
                                fontSize: "13px",
                                fontWeight: 700,
                                cursor: "pointer",
                                background:
                                  selectedMandi?.rank === m.rank
                                    ? "#165e26"
                                    : "#faf7ef",
                                color:
                                  selectedMandi?.rank === m.rank
                                    ? "#ffffff"
                                    : "#1f2937",
                                border:
                                  selectedMandi?.rank === m.rank
                                    ? "none"
                                    : "1px solid #d6d1c4",
                              }}
                            >
                              {selectedMandi?.rank === m.rank ? "Selected ✓" : "Select"}
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Map View */}
            {activeTab === "map" && (
              <div
                style={{
                  background: "#ffffff",
                  borderRadius: "18px",
                  overflow: "hidden",
                  border: "1px solid #e5e0d4",
                  boxShadow: "0 4px 16px rgba(0, 0, 0, 0.04)",
                }}
              >
                <div
                  style={{
                    position: "relative",
                    minHeight: "340px",
                    background: "linear-gradient(135deg, #eef9f0 0%, #faf7ef 100%)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    padding: "24px 16px 104px",
                  }}
                >
                  <div style={{ textAlign: "center" }}>
                    <div
                      style={{
                        width: "70px",
                        height: "70px",
                        borderRadius: "999px",
                        background: "#def4e3",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        margin: "0 auto 14px",
                        border: "2px solid #96d6a6",
                      }}
                    >
                      <MapPin size={30} color="#165e26" />
                    </div>
                    <p style={{ fontSize: "17px", fontWeight: 800, color: "#111827", marginBottom: "6px" }}>
                      नक्शा दृश्य / Map View
                    </p>
                    <p style={{ fontSize: "14px", color: "#4b5563", margin: 0 }}>
                      Showing {results.length} mandis near {formData.village}
                    </p>
                  </div>

                  {/* Mini cards at bottom */}
                  <div
                    style={{
                      position: "absolute",
                      bottom: "16px",
                      left: "16px",
                      right: "16px",
                      display: "flex",
                      gap: "10px",
                      overflowX: "auto",
                      paddingBottom: "4px",
                    }}
                  >
                    {results.slice(0, 4).map((m) => (
                      <div
                        key={m.rank}
                        onClick={() => handleSelectMandi(m)}
                        style={{
                          flexShrink: 0,
                          borderRadius: "12px",
                          background: "#ffffff",
                          border:
                            selectedMandi?.rank === m.rank
                              ? "2px solid #165e26"
                              : "1px solid #e5e0d4",
                          padding: "10px 14px",
                          boxShadow: "0 4px 12px rgba(0, 0, 0, 0.08)",
                          cursor: "pointer",
                        }}
                      >
                        <p style={{ fontSize: "13.5px", fontWeight: 800, color: "#111827", margin: 0, whiteSpace: "nowrap" }}>
                          {m.mandiName}
                        </p>
                        <p style={{ fontSize: "12px", color: "#4b5563", margin: "2px 0 0" }}>
                          {m.distanceKm} km · ₹{m.netProfit?.toLocaleString()}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </section>
      </main>

      <FloatingSpeakFAB
        onTranscript={(text) => {
          const q = text.toLowerCase();
          if (q.includes("compare") || q.includes("तुलना")) setActiveTab("compare");
          else if (q.includes("map") || q.includes("नक्शा")) setActiveTab("map");
          else if (q.includes("confirm") || q.includes("पुष्टि")) handleConfirmSelection();
          else speakText(summaryVoiceText);
        }}
        onFallbackAction={() => speakText(summaryVoiceText)}
      />
      <Footer />
    </div>
  );
}
