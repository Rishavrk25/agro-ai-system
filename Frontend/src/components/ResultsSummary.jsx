import { MapPin, Scale } from "lucide-react";
import { Icon } from "@iconify/react";
import { CropIllustration } from "@/components/CropIcons";

export function ResultsSummary({ farmerLocation, commodity, quantity, searchRadius, totalMandis }) {
  const data = [
    {
      label: "आपका स्थान / Location",
      primary: farmerLocation.village,
      secondary: `${farmerLocation.district}, ${farmerLocation.state}`,
      visual: (
        <div
          style={{
            width: "46px",
            height: "46px",
            borderRadius: "12px",
            background: "#dcfce7",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: "#165e26",
            flexShrink: 0,
          }}
        >
          <MapPin size={22} />
        </div>
      ),
    },
    {
      label: "फसल / Commodity",
      primary: commodity,
      secondary: "Selected Crop",
      visual: <CropIllustration name={commodity} size={46} rounded="12px" />,
    },
    {
      label: "मात्रा / Quantity",
      primary: `${quantity} Quintals`,
      secondary: `${(quantity * 100).toLocaleString()} kg`,
      visual: (
        <div
          style={{
            width: "46px",
            height: "46px",
            borderRadius: "12px",
            background: "#e0f2fe",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: "#0284c7",
            flexShrink: 0,
          }}
        >
          <Scale size={22} />
        </div>
      ),
    },
    {
      label: "मंडियां / Mandis Found",
      primary: `${totalMandis} Markets`,
      secondary: `within ${searchRadius} km`,
      visual: (
        <div
          style={{
            width: "46px",
            height: "46px",
            borderRadius: "12px",
            background: "#faf5ea",
            border: "1px solid #e5decb",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flexShrink: 0,
          }}
        >
          <Icon icon="flat-color-icons:shop" width={28} height={28} />
        </div>
      ),
    },
  ];

  return (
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
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))",
        }}
      >
        {data.map((item, i) => (
          <div
            key={i}
            style={{
              padding: "18px 20px",
              borderRight: i < data.length - 1 ? "1px solid #efeadd" : "none",
              display: "flex",
              alignItems: "center",
              gap: "12px",
            }}
          >
            {item.visual}
            <div style={{ minWidth: 0 }}>
              <p
                style={{
                  fontSize: "11px",
                  color: "#6b7280",
                  fontWeight: 700,
                  letterSpacing: "0.02em",
                  marginBottom: "3px",
                }}
              >
                {item.label}
              </p>
              <p
                style={{
                  fontSize: "16px",
                  fontWeight: 800,
                  color: "#111827",
                  marginBottom: "1px",
                  whiteSpace: "nowrap",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                }}
              >
                {item.primary}
              </p>
              <p style={{ fontSize: "12px", color: "#6b7280", margin: 0 }}>
                {item.secondary}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default ResultsSummary;
