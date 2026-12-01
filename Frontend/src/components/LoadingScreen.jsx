import { Icon } from "@iconify/react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { useLanguage } from "@/context/LanguageContext";

export function LoadingCardsSkeleton({ count = 4 }) {
  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fill, minmax(230px, 1fr))",
        gap: "18px",
        width: "100%",
      }}
    >
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          style={{
            background: "#ffffff",
            borderRadius: "18px",
            border: "1px solid #e5e0d4",
            padding: "20px 16px",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: "12px",
          }}
        >
          <div
            className="animate-pulse"
            style={{
              width: "84px",
              height: "84px",
              borderRadius: "14px",
              background: "#efeadd",
            }}
          />
          <div
            className="animate-pulse"
            style={{
              width: "70%",
              height: "18px",
              borderRadius: "8px",
              background: "#efeadd",
            }}
          />
          <div
            className="animate-pulse"
            style={{
              width: "52%",
              height: "20px",
              borderRadius: "8px",
              background: "#e5decb",
            }}
          />
          <div
            className="animate-pulse"
            style={{
              width: "36%",
              height: "24px",
              borderRadius: "8px",
              background: "#f3efe4",
            }}
          />
        </div>
      ))}
    </div>
  );
}

export function LoadingScreen({
  title = "Finding Best Mandis...",
  titleHindi = "सबसे अच्छी मंडी खोज रहे हैं...",
  subtitle = "Analyzing live mandi prices, distance, weather, and transport costs",
  icon = "flat-color-icons:shop",
  showSkeleton = true,
}) {
  const { t } = useLanguage();

  return (
    <div style={{ display: "flex", minHeight: "100vh", flexDirection: "column", background: "#f7f4eb" }}>
      <Header />

      {/* Slim Forest Green Banner */}
      <section className="agro-grid-banner" style={{ padding: "18px 0" }}>
        <div className="container" style={{ textAlign: "center" }}>
          <div
            style={{
              fontSize: "clamp(1.2rem, 2.4vw, 1.65rem)",
              fontWeight: 800,
              color: "#ffffff",
            }}
          >
            {t.findMandiBanner} / AgroMandi
          </div>
        </div>
      </section>

      <main
        style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          padding: "36px 16px 56px",
          background: "#f7f4eb",
        }}
      >
        <div
          className="container"
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: "28px",
          }}
        >
          {/* Focused Status Card */}
          <div
            style={{
              background: "#ffffff",
              borderRadius: "20px",
              border: "1px solid #e5e0d4",
              boxShadow: "0 6px 24px rgba(0, 0, 0, 0.05)",
              padding: "32px 28px",
              maxWidth: "480px",
              width: "100%",
              textAlign: "center",
            }}
          >
            <div
              style={{
                position: "relative",
                width: "84px",
                height: "84px",
                margin: "0 auto 20px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <div
                style={{
                  position: "absolute",
                  inset: 0,
                  borderRadius: "999px",
                  border: "4px solid #e5decb",
                  borderTopColor: "#1b652a",
                  animation: "spin 1s linear infinite",
                }}
              />
              <div
                style={{
                  width: "64px",
                  height: "64px",
                  borderRadius: "999px",
                  background: "#faf7ef",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Icon icon={icon} width={38} height={38} />
              </div>
            </div>

            <h2
              style={{
                fontSize: "21px",
                fontWeight: 800,
                color: "#111827",
                marginBottom: "6px",
                fontFamily: "'Noto Sans Devanagari', 'Inter', sans-serif",
              }}
            >
              {titleHindi}
            </h2>
            <p
              style={{
                fontSize: "16px",
                fontWeight: 700,
                color: "#1b652a",
                marginBottom: "8px",
              }}
            >
              {title}
            </p>
            <p
              style={{
                fontSize: "13.5px",
                color: "#6b7280",
                margin: 0,
                lineHeight: 1.5,
              }}
            >
              {subtitle}
            </p>
          </div>

          {showSkeleton && (
            <div style={{ width: "100%", maxWidth: "1000px" }}>
              <LoadingCardsSkeleton count={3} />
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
