import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { PhoneCall } from "lucide-react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { MandiRecommendationForm } from "@/components/MandiRecommendationForm";
import { useLanguage } from "@/context/LanguageContext";
import { AudioSpeakerButton, FloatingSpeakFAB } from "@/components/VoiceButtons";
import { matchSpokenCrop, extractSpokenQuantity } from "@/utils/voiceHelpers";

export default function FindMandi() {
  const { t, speakText } = useLanguage();
  const [searchParams] = useSearchParams();
  const initialCrop = searchParams.get("crop");
  const [voicePatch, setVoicePatch] = useState(null);

  const handleVoiceTranscript = (transcript) => {
    const commodity = matchSpokenCrop(transcript);
    const quantity = extractSpokenQuantity(transcript);
    if (commodity || quantity) {
      setVoicePatch({ commodity, quantity, _ts: Date.now() });
    }
  };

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
                fontSize: "clamp(1.25rem, 2.6vw, 1.8rem)",
                fontWeight: 800,
                color: "#ffffff",
                margin: 0,
                textAlign: "center",
              }}
            >
              {t.findMandiBanner} / Find Best Mandi
            </h1>
            <AudioSpeakerButton
              variant="yellow"
              size={34}
              text={`${t.findMandiBanner}. ${t.stepLocation}, ${t.stepCrop}, ${t.stepTransport}`}
              englishText="Find Best Mandi. Step 1: Enter your location. Step 2: Choose your crop and quantity. Step 3: Select transport and distance."
            />
          </div>
        </section>

        {/* Main 2-Column Content */}
        <section style={{ padding: "24px 0 64px", background: "#f7f4eb" }}>
          <div className="container">
            <div
              style={{
                display: "grid",
                gap: "20px",
                alignItems: "start",
              }}
              className="grid-cols-1 lg:grid-cols-[1fr_240px]"
            >
              <MandiRecommendationForm externalCropHint={initialCrop} voicePatch={voicePatch} />

              {/* Right Green Help Card */}
              <aside>
                <div
                  style={{
                    background: "linear-gradient(180deg, #278038 0%, #175c25 100%)",
                    borderRadius: "20px",
                    padding: "28px 18px",
                    color: "#ffffff",
                    textAlign: "center",
                    boxShadow: "0 8px 24px rgba(23, 92, 37, 0.22)",
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    gap: "14px",
                  }}
                >
                  <h2 style={{ fontSize: "20px", fontWeight: 800, margin: 0 }}>
                    {t.needHelpTitle}
                  </h2>

                  <a
                    href="tel:1800000000"
                    style={{
                      width: "84px",
                      height: "84px",
                      borderRadius: "999px",
                      background: "rgba(12, 54, 20, 0.55)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      color: "#ffffff",
                      textDecoration: "none",
                      boxShadow: "inset 0 2px 6px rgba(0,0,0,0.25)",
                    }}
                    aria-label="Call Helpline"
                  >
                    <PhoneCall size={36} />
                  </a>

                  <div>
                    <div style={{ fontSize: "15px", fontWeight: 600, opacity: 0.95 }}>
                      Need Help?
                    </div>
                    <div style={{ fontSize: "19px", fontWeight: 900, letterSpacing: "0.02em", marginTop: "2px" }}>
                      1800-XXX-XXXX
                    </div>
                  </div>

                  <div style={{ borderTop: "1px solid rgba(255,255,255,0.2)", width: "100%", paddingTop: "12px" }}>
                    <div style={{ fontSize: "13px", fontWeight: 700 }}>
                      {t.freeHelplineSub}
                    </div>
                    <div style={{ fontSize: "12.5px", opacity: 0.9 }}>
                      Free Helpline
                    </div>
                  </div>
                </div>
              </aside>
            </div>
          </div>
        </section>
      </main>

      <FloatingSpeakFAB
        onTranscript={handleVoiceTranscript}
        onFallbackAction={() =>
          speakText(`${t.stepLocation}, ${t.stepCrop}`, {
            englishFallback: "Enter your location and select your crop.",
          })
        }
      />
      <Footer />
    </div>
  );
}
