import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  MapPin,
  Scale,
  Truck,
  Banknote,
  CheckCircle,
  Navigation,
  Phone,
  Calendar,
  Clock,
  Share2,
  Download,
  Loader2,
} from "lucide-react";
import { Icon } from "@iconify/react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { LoadingScreen } from "@/components/LoadingScreen";
import { CropIllustration } from "@/components/CropIcons";
import { AudioSpeakerButton, FloatingSpeakFAB } from "@/components/VoiceButtons";
import { useLanguage } from "@/context/LanguageContext";
import { confirmMandi } from "@/services/api";

export default function Confirm() {
  const navigate = useNavigate();
  const { speakText } = useLanguage();
  const [formData, setFormData] = useState(null);
  const [selectedMandi, setSelectedMandi] = useState(null);
  const [mandiMeta, setMandiMeta] = useState(null);
  const [isConfirming, setIsConfirming] = useState(false);
  const [isConfirmed, setIsConfirmed] = useState(false);
  const [confirmError, setConfirmError] = useState(null);

  useEffect(() => {
    const storedFormData = sessionStorage.getItem("mandiFormData");
    const storedMandi = sessionStorage.getItem("selectedMandi");
    const storedMeta = sessionStorage.getItem("mandiMeta");
    if (!storedFormData || !storedMandi) {
      navigate("/find-mandi");
      return;
    }
    setFormData(JSON.parse(storedFormData));
    setSelectedMandi(JSON.parse(storedMandi));
    if (storedMeta) setMandiMeta(JSON.parse(storedMeta));
  }, [navigate]);

  const handleConfirm = async () => {
    setIsConfirming(true);
    setConfirmError(null);
    try {
      await confirmMandi({
        farmerLocation: mandiMeta?.farmerLocation || {
          village: formData.village,
          district: formData.district,
          state: formData.state,
          latitude: 0,
          longitude: 0,
        },
        commodity: formData.commodity,
        quantity: Number(formData.quantity),
        cropQuality: formData.cropQuality ?? "B",
        selectedMandi,
        transportAvailability: formData.transportAvailability,
        storageAvailability: formData.storageAvailability,
        totalMandisEvaluated: mandiMeta?.totalMandisEvaluated,
      });
      setIsConfirmed(true);
    } catch (err) {
      console.error("Error confirming mandi:", err);
      setConfirmError(
        err.response?.data?.message ||
          err.message ||
          "Failed to confirm mandi selection"
      );
    } finally {
      setIsConfirming(false);
    }
  };

  // Loading state
  if (!formData || !selectedMandi) {
    return (
      <LoadingScreen
        titleHindi="विवरण लोड हो रहे हैं..."
        title="Loading Selection Details..."
        subtitle="Preparing your mandi summary and profit calculation"
        icon="flat-color-icons:ok"
        showSkeleton={false}
      />
    );
  }

  const confirmVoiceSummary = `${selectedMandi.mandiName} mandi, ${selectedMandi.distanceKm} kilometers from ${formData.village}. Commodity ${formData.commodity}, ${formData.quantity} quintals. Estimated net profit ${selectedMandi.netProfit} rupees.`;

  // Confirmed State
  if (isConfirmed) {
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
            background: "#f7f4eb",
            padding: "40px 16px",
          }}
        >
          <div className="container">
            <div
              style={{
                maxWidth: "500px",
                margin: "0 auto",
                background: "#ffffff",
                borderRadius: "22px",
                border: "1px solid #e5e0d4",
                boxShadow: "0 10px 32px rgba(0, 0, 0, 0.06)",
                overflow: "hidden",
              }}
            >
              {/* Success Banner */}
              <div
                className="agro-grid-banner"
                style={{ padding: "30px 24px", textAlign: "center" }}
              >
                <div
                  style={{
                    width: "74px",
                    height: "74px",
                    borderRadius: "999px",
                    margin: "0 auto 16px",
                    background: "rgba(255,255,255,0.16)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    border: "2px solid rgba(255,255,255,0.3)",
                  }}
                >
                  <Icon icon="flat-color-icons:ok" width={46} height={46} />
                </div>
                <h1
                  style={{
                    fontSize: "24px",
                    fontWeight: 900,
                    color: "#ffffff",
                    marginBottom: "6px",
                  }}
                >
                  Selection Confirmed!
                </h1>
                <p
                  style={{
                    fontSize: "16px",
                    color: "#bbf7d0",
                    fontFamily: "'Noto Sans Devanagari', sans-serif",
                    fontWeight: 700,
                    margin: 0,
                  }}
                >
                  चयन की पुष्टि हो गई!
                </p>
              </div>

              {/* Body */}
              <div style={{ padding: "26px 28px" }}>
                <p
                  style={{
                    fontSize: "14px",
                    color: "#4b5563",
                    marginBottom: "20px",
                    textAlign: "center",
                  }}
                >
                  Your mandi selection has been saved. You can now proceed to{" "}
                  <strong>{selectedMandi.mandiName}</strong>.
                </p>

                <div
                  style={{
                    background: "#def4e3",
                    borderRadius: "16px",
                    padding: "18px 20px",
                    marginBottom: "22px",
                    border: "1.5px solid #96d6a6",
                  }}
                >
                  <h3
                    style={{
                      fontSize: "14px",
                      fontWeight: 800,
                      color: "#14532d",
                      marginBottom: "12px",
                    }}
                  >
                    त्वरित सारांश / Quick Summary
                  </h3>
                  <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                    {[
                      { label: "Mandi", value: selectedMandi.mandiName },
                      { label: "Commodity", value: formData.commodity },
                      { label: "Quantity", value: `${formData.quantity} Quintals` },
                      {
                        label: "Expected Profit",
                        value: `₹${selectedMandi.netProfit?.toLocaleString()}`,
                        highlight: true,
                      },
                    ].map((row, i) => (
                      <div
                        key={i}
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                        }}
                      >
                        <span style={{ fontSize: "14px", color: "#374151", fontWeight: 600 }}>
                          {row.label}
                        </span>
                        <span
                          style={{
                            fontSize: row.highlight ? "17px" : "14px",
                            fontWeight: row.highlight ? 900 : 700,
                            color: row.highlight ? "#14532d" : "#111827",
                          }}
                        >
                          {row.value}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                  <a
                    href="/find-mandi"
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: "8px",
                      padding: "14px",
                      borderRadius: "12px",
                      background: "linear-gradient(180deg, #217833 0%, #155523 100%)",
                      color: "#ffffff",
                      fontSize: "15px",
                      fontWeight: 800,
                      textDecoration: "none",
                      boxShadow: "0 4px 14px rgba(21, 85, 35, 0.25)",
                    }}
                  >
                    <Navigation size={16} />
                    दूसरी मंडी खोजें / Find Another Mandi
                  </a>
                  <a
                    href="/"
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: "8px",
                      padding: "13px",
                      borderRadius: "12px",
                      background: "#faf7ef",
                      color: "#1f2937",
                      fontSize: "15px",
                      fontWeight: 700,
                      textDecoration: "none",
                      border: "1.5px solid #d6d1c4",
                    }}
                  >
                    होम पर जाएं / Go to Home
                  </a>
                </div>
              </div>
            </div>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  const isDelayDecision = selectedMandi.decision === "Delay Shipment";

  const handleShare = async () => {
    const shareText = `AgroMandi Selection: ${selectedMandi.mandiName} (${selectedMandi.district}) for ${formData.quantity} Quintals of ${formData.commodity} — Est. Net Profit ₹${selectedMandi.netProfit?.toLocaleString()}`;
    if (navigator.share) {
      try {
        await navigator.share({ title: "AgroMandi Selection", text: shareText });
        return;
      } catch {
        // ignore cancel
      }
    }
    if (navigator.clipboard) {
      await navigator.clipboard.writeText(shareText);
    }
  };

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
              onClick={() => navigate("/find-mandi/results")}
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
              <ArrowLeft size={15} /> परिणाम / Back
            </button>

            <div style={{ display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap", justifyContent: "center" }}>
              <h1
                style={{
                  fontSize: "clamp(1.2rem, 2.5vw, 1.75rem)",
                  fontWeight: 800,
                  color: "#ffffff",
                  margin: 0,
                  textAlign: "center",
                }}
              >
                चयन की पुष्टि करें / Confirm Selection
              </h1>
              <AudioSpeakerButton
                variant="yellow"
                size={34}
                text={confirmVoiceSummary}
              />
            </div>

            <div style={{ width: "110px" }} className="hidden md:block" />
          </div>
        </section>

        {/* Main Content */}
        <section style={{ padding: "26px 0 64px", background: "#f7f4eb" }}>
          <div className="container">
            <div
              style={{
                display: "grid",
                gap: "22px",
                maxWidth: "1040px",
                margin: "0 auto",
                alignItems: "start",
              }}
              className="grid-cols-1 lg:grid-cols-[1fr_330px]"
            >
              {/* Left Column */}
              <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
                {/* Selected Mandi Card */}
                <div
                  style={{
                    background: "#ffffff",
                    borderRadius: "18px",
                    overflow: "hidden",
                    border: "1px solid #e5e0d4",
                    boxShadow: "0 3px 14px rgba(0, 0, 0, 0.04)",
                  }}
                >
                  <div
                    style={{
                      padding: "18px 22px",
                      background: "#def4e3",
                      borderBottom: "1px solid #96d6a6",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      gap: "12px",
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
                      <div
                        style={{
                          width: "48px",
                          height: "48px",
                          borderRadius: "12px",
                          background: "#ffffff",
                          border: "1px solid #96d6a6",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          flexShrink: 0,
                        }}
                      >
                        <Icon icon="flat-color-icons:shop" width={30} height={30} />
                      </div>
                      <div>
                        <h3 style={{ fontSize: "19px", fontWeight: 800, color: "#14532d", margin: 0 }}>
                          {selectedMandi.mandiName}
                        </h3>
                        <p style={{ fontSize: "13px", color: "#166534", display: "flex", alignItems: "center", gap: "4px", margin: "2px 0 0" }}>
                          <MapPin size={13} />
                          {selectedMandi.district} — {selectedMandi.distanceKm} km from {formData.village}
                        </p>
                      </div>
                    </div>
                    <AudioSpeakerButton size={30} text={confirmVoiceSummary} />
                  </div>

                  <div style={{ padding: "18px 22px" }}>
                    <div
                      style={{
                        display: "grid",
                        gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))",
                        gap: "12px",
                      }}
                    >
                      {[
                        { label: "भाव / Modal Price", value: `₹${selectedMandi.modalPrice?.toLocaleString()}`, color: "#15803d" },
                        { label: "दूरी / Distance", value: `${selectedMandi.distanceKm} km`, color: "#0369a1" },
                        { label: "परिवहन / Transport", value: `₹${selectedMandi.transportCost?.toLocaleString()}`, color: "#b91c1c" },
                        { label: "DPS Score", value: `${selectedMandi.bestDPS}`, color: "#6d28d9" },
                      ].map((item, i) => (
                        <div
                          key={i}
                          style={{
                            background: "#faf5ea",
                            borderRadius: "12px",
                            padding: "14px",
                            textAlign: "center",
                            border: "1px solid #e5decb",
                          }}
                        >
                          <p style={{ fontSize: "11.5px", color: "#4b5563", fontWeight: 600, marginBottom: "4px" }}>
                            {item.label}
                          </p>
                          <p style={{ fontSize: "18px", fontWeight: 900, color: item.color, margin: 0 }}>
                            {item.value}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Crop Details Card */}
                <div
                  style={{
                    background: "#ffffff",
                    borderRadius: "18px",
                    border: "1px solid #e5e0d4",
                    boxShadow: "0 3px 12px rgba(0, 0, 0, 0.04)",
                    overflow: "hidden",
                  }}
                >
                  <div
                    style={{
                      padding: "16px 22px",
                      borderBottom: "1px solid #efeadd",
                      display: "flex",
                      alignItems: "center",
                      gap: "10px",
                    }}
                  >
                    <CropIllustration name={formData.commodity} size={32} rounded="8px" />
                    <h3 style={{ fontSize: "16px", fontWeight: 800, color: "#111827", margin: 0 }}>
                      फसल विवरण / Crop Details
                    </h3>
                  </div>
                  <div
                    style={{
                      padding: "18px 22px",
                      display: "grid",
                      gridTemplateColumns: "repeat(auto-fit, minmax(175px, 1fr))",
                      gap: "12px",
                    }}
                  >
                    {[
                      {
                        visual: <CropIllustration name={formData.commodity} size={38} rounded="8px" />,
                        label: "फसल / Commodity",
                        value: formData.commodity,
                      },
                      {
                        visual: <Scale size={20} color="#0284c7" />,
                        label: "मात्रा / Quantity",
                        value: `${formData.quantity} Quintals`,
                      },
                      {
                        visual: <CheckCircle size={20} color="#165e26" />,
                        label: "गुणवत्ता / Quality Grade",
                        value: `Grade ${formData.cropQuality}`,
                      },
                      {
                        visual: <Truck size={20} color="#d97706" />,
                        label: "परिवहन / Transport",
                        value: formData.transportAvailability,
                      },
                    ].map((item, i) => (
                      <div
                        key={i}
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "10px",
                          padding: "12px",
                          borderRadius: "12px",
                          background: "#faf5ea",
                          border: "1px solid #e5decb",
                        }}
                      >
                        <div style={{ flexShrink: 0 }}>{item.visual}</div>
                        <div>
                          <p style={{ fontSize: "11px", color: "#6b7280", fontWeight: 600, marginBottom: "2px" }}>
                            {item.label}
                          </p>
                          <p style={{ fontSize: "14px", fontWeight: 800, color: "#111827", margin: 0, textTransform: "capitalize" }}>
                            {item.value}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Location Card */}
                <div
                  style={{
                    background: "#ffffff",
                    borderRadius: "18px",
                    border: "1px solid #e5e0d4",
                    boxShadow: "0 3px 12px rgba(0, 0, 0, 0.04)",
                    overflow: "hidden",
                  }}
                >
                  <div
                    style={{
                      padding: "16px 22px",
                      borderBottom: "1px solid #efeadd",
                      display: "flex",
                      alignItems: "center",
                      gap: "8px",
                    }}
                  >
                    <MapPin size={18} color="#165e26" />
                    <h3 style={{ fontSize: "16px", fontWeight: 800, color: "#111827", margin: 0 }}>
                      आपका स्थान / Your Location
                    </h3>
                  </div>
                  <div style={{ padding: "18px 22px" }}>
                    <div
                      style={{
                        padding: "14px 16px",
                        borderRadius: "12px",
                        background: "#faf5ea",
                        border: "1px solid #e5decb",
                      }}
                    >
                      <p style={{ fontSize: "16px", fontWeight: 800, color: "#111827", marginBottom: "3px" }}>
                        {formData.village}
                      </p>
                      <p style={{ fontSize: "13.5px", color: "#4b5563", margin: 0 }}>
                        {formData.district}, {formData.state}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Right Sidebar */}
              <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
                {/* Profit Summary */}
                <div
                  style={{
                    background: "#ffffff",
                    borderRadius: "18px",
                    border: "1px solid #e5e0d4",
                    boxShadow: "0 3px 14px rgba(0, 0, 0, 0.04)",
                    overflow: "hidden",
                  }}
                >
                  <div
                    style={{
                      padding: "16px 20px",
                      borderBottom: "1px solid #efeadd",
                      display: "flex",
                      alignItems: "center",
                      gap: "8px",
                    }}
                  >
                    <Banknote size={18} color="#165e26" />
                    <h3 style={{ fontSize: "15.5px", fontWeight: 800, color: "#111827", margin: 0 }}>
                      लाभ सारांश / Profit Summary
                    </h3>
                  </div>
                  <div style={{ padding: "18px 20px" }}>
                    <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                        <span style={{ fontSize: "14px", color: "#4b5563", fontWeight: 600 }}>Gross Value</span>
                        <span style={{ fontSize: "14px", fontWeight: 700, color: "#111827" }}>
                          ₹{((selectedMandi.modalPrice || 0) * formData.quantity).toLocaleString()}
                        </span>
                      </div>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                        <span style={{ fontSize: "14px", color: "#4b5563", fontWeight: 600 }}>Transport Cost</span>
                        <span style={{ fontSize: "14px", fontWeight: 700, color: "#b91c1c" }}>
                          − ₹{selectedMandi.transportCost?.toLocaleString()}
                        </span>
                      </div>
                      <div style={{ borderTop: "1px solid #efeadd", paddingTop: "12px" }}>
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "3px" }}>
                          <span style={{ fontSize: "15px", fontWeight: 800, color: "#111827" }}>Net Profit</span>
                          <span style={{ fontSize: "24px", fontWeight: 900, color: "#15803d" }}>
                            ₹{selectedMandi.netProfit?.toLocaleString()}
                          </span>
                        </div>
                        <p style={{ fontSize: "12px", color: "#6b7280", textAlign: "right", margin: 0 }}>
                          अनुमानित शुद्ध लाभ
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* AI Recommendation */}
                <div
                  style={{
                    background: "#ffffff",
                    borderRadius: "18px",
                    padding: "18px 20px",
                    border: "1px solid #e5e0d4",
                    boxShadow: "0 3px 12px rgba(0, 0, 0, 0.04)",
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "12px" }}>
                    <Clock size={16} color="#165e26" />
                    <span style={{ fontSize: "14.5px", fontWeight: 800, color: "#111827" }}>
                      AI सलाह / Recommendation
                    </span>
                  </div>
                  <div
                    style={{
                      borderRadius: "12px",
                      padding: "14px 16px",
                      background: isDelayDecision ? "#fef2d2" : "#def4e3",
                      border: `1.5px solid ${isDelayDecision ? "#f3d58b" : "#96d6a6"}`,
                    }}
                  >
                    <p
                      style={{
                        fontSize: "15px",
                        fontWeight: 800,
                        color: isDelayDecision ? "#b45309" : "#14532d",
                        marginBottom: "4px",
                      }}
                    >
                      {selectedMandi.decision}
                    </p>
                    <p style={{ fontSize: "13px", color: "#374151", margin: 0 }}>
                      {isDelayDecision
                        ? "Consider waiting for better prices."
                        : "Current prices are favorable. Sell soon."}
                    </p>
                  </div>
                </div>

                {/* Actions */}
                <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                  <button
                    type="button"
                    onClick={handleConfirm}
                    disabled={isConfirming}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: "8px",
                      padding: "16px",
                      borderRadius: "14px",
                      background: isConfirming
                        ? "#86efac"
                        : "linear-gradient(180deg, #217833 0%, #155523 100%)",
                      border: "none",
                      color: "#ffffff",
                      fontSize: "16px",
                      fontWeight: 800,
                      cursor: isConfirming ? "not-allowed" : "pointer",
                      boxShadow: "0 6px 18px rgba(21, 85, 35, 0.28)",
                    }}
                  >
                    {isConfirming ? (
                      <>
                        <Loader2 size={18} style={{ animation: "spin 1s linear infinite" }} />
                        पुष्टि हो रही है / Confirming...
                      </>
                    ) : (
                      <>
                        <CheckCircle size={18} />
                        पुष्टि करें / Confirm Selection
                      </>
                    )}
                  </button>

                  {confirmError && (
                    <p
                      style={{
                        fontSize: "12.5px",
                        textAlign: "center",
                        color: "#b91c1c",
                        background: "#fde8e8",
                        border: "1px solid #f2b4b4",
                        padding: "9px 12px",
                        borderRadius: "10px",
                        margin: 0,
                        fontWeight: 600,
                      }}
                    >
                      {confirmError}
                    </p>
                  )}

                  <div style={{ display: "flex", gap: "10px" }}>
                    <button
                      type="button"
                      onClick={handleShare}
                      style={{
                        flex: 1,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        gap: "6px",
                        padding: "10px",
                        borderRadius: "12px",
                        border: "1.5px solid #d6d1c4",
                        background: "#ffffff",
                        fontSize: "13px",
                        fontWeight: 700,
                        color: "#1f2937",
                        cursor: "pointer",
                      }}
                    >
                      <Share2 size={15} /> Share
                    </button>
                    <button
                      type="button"
                      onClick={() => window.print()}
                      style={{
                        flex: 1,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        gap: "6px",
                        padding: "10px",
                        borderRadius: "12px",
                        border: "1.5px solid #d6d1c4",
                        background: "#ffffff",
                        fontSize: "13px",
                        fontWeight: 700,
                        color: "#1f2937",
                        cursor: "pointer",
                      }}
                    >
                      <Download size={15} /> Print / Save
                    </button>
                  </div>
                </div>

                {/* Helpline Card */}
                <div
                  style={{
                    background: "linear-gradient(180deg, #278038 0%, #175c25 100%)",
                    borderRadius: "18px",
                    padding: "20px",
                    color: "#ffffff",
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "6px" }}>
                    <Phone size={16} color="#bbf7d0" />
                    <span style={{ fontSize: "14.5px", fontWeight: 800 }}>सहायता चाहिए? / Need Help?</span>
                  </div>
                  <p style={{ fontSize: "12px", opacity: 0.88, marginBottom: "8px" }}>
                    Call our farmer helpline for free assistance
                  </p>
                  <p style={{ fontSize: "20px", fontWeight: 900, margin: 0 }}>1800-XXX-XXXX</p>
                  <div style={{ display: "flex", alignItems: "center", gap: "6px", marginTop: "8px", fontSize: "11.5px", opacity: 0.85 }}>
                    <Calendar size={12} /> Available 24/7 (Free)
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <FloatingSpeakFAB
        onTranscript={(text) => {
          const q = text.toLowerCase();
          if (q.includes("confirm") || q.includes("पुष्टि")) handleConfirm();
          else speakText(confirmVoiceSummary);
        }}
        onFallbackAction={() => speakText(confirmVoiceSummary)}
      />
      <Footer />
    </div>
  );
}
