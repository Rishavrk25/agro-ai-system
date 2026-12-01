import { useState } from "react";
import { Icon, addIcon } from "@iconify/react";
import { WEB_ICONS } from "@/components/webIconsData";

Object.entries(WEB_ICONS).forEach(([name, data]) => {
  addIcon(name, data);
});

const CROP_PHOTO_MAP = [
  { match: ["wheat"], src: "/images/crops/wheat.jpg" },
  { match: ["rice", "paddy"], src: "/images/crops/rice.jpg" },
  { match: ["potato"], src: "/images/crops/potato.jpg" },
  { match: ["tomato"], src: "/images/crops/tomato.jpg" },
  { match: ["onion"], src: "/images/crops/onion.jpg" },
  { match: ["cotton"], src: "/images/crops/cotton.jpg" },
  { match: ["gram", "chana", "chickpea"], src: "/images/crops/gram.jpg" },
  { match: ["soy"], src: "/images/crops/soybean.jpg" },
  { match: ["maize", "corn"], src: "/images/crops/maize.jpg" },
  { match: ["bajra", "millet"], src: "/images/crops/bajra.jpg" },
  { match: ["groundnut", "peanut"], src: "/images/crops/groundnut.jpg" },
  { match: ["mustard"], src: "/images/crops/mustard.jpg" },
];

export function getCropPhotoUrl(name) {
  const key = (name || "").toLowerCase();
  const hit = CROP_PHOTO_MAP.find((entry) =>
    entry.match.some((m) => key.includes(m))
  );
  return hit ? hit.src : null;
}

export function CropIllustration({ name, size = 56, rounded = "12px" }) {
  const [failed, setFailed] = useState(false);
  const src = getCropPhotoUrl(name);

  if (!src || failed) {
    return (
      <div
        style={{
          width: `${size}px`,
          height: `${size}px`,
          borderRadius: rounded,
          background: "#f0fdf4",
          border: "1px solid #d1fae5",
          display: "inline-flex",
          alignItems: "center",
          justifyContent: "center",
          flexShrink: 0,
        }}
      >
        <Icon icon="fluent-emoji-flat:seedling" width={Math.round(size * 0.65)} height={Math.round(size * 0.65)} />
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={name || "Crop"}
      loading="lazy"
      onError={() => setFailed(true)}
      style={{
        width: `${size}px`,
        height: `${size}px`,
        borderRadius: rounded,
        objectFit: "cover",
        display: "block",
        flexShrink: 0,
        border: "1px solid rgba(0, 0, 0, 0.08)",
        boxShadow: "0 2px 6px rgba(0, 0, 0, 0.08)",
      }}
    />
  );
}

export function AgroMandiLogoIcon({ size = 26 }) {
  return <Icon icon="fluent-emoji-flat:seedling" width={size} height={size} />;
}

export function MandiShopIcon({ size = 56 }) {
  return <Icon icon="flat-color-icons:shop" width={size} height={size} />;
}

export function ProfitChartIcon({ size = 56 }) {
  return <Icon icon="flat-color-icons:bullish" width={size} height={size} />;
}

export function WeatherCloudSunIcon({ size = 56 }) {
  return <Icon icon="meteocons:partly-cloudy-day-fill" width={size} height={size} />;
}

export function ShieldCheckIcon({ size = 56 }) {
  return <Icon icon="flat-color-icons:ok" width={size} height={size} />;
}

export function TruckCartoonIcon({ size = 44 }) {
  return <Icon icon="fluent-emoji-flat:delivery-truck" width={size} height={size} />;
}

export function SnowflakeCartoonIcon({ size = 40 }) {
  return <Icon icon="fluent-emoji-flat:snowflake" width={size} height={size} />;
}

export function LeafFreshIcon({ tone = "good", size = 30 }) {
  const iconMap = {
    good: "fluent-emoji-flat:herb",
    medium: "fluent-emoji-flat:leaf-fluttering-in-wind",
    poor: "fluent-emoji-flat:fallen-leaf",
  };
  return <Icon icon={iconMap[tone] || iconMap.good} width={size} height={size} />;
}

export function WeatherIllustration({ condition, size = 48 }) {
  const c = (condition || "").toLowerCase();
  if (c.includes("rain")) {
    return <Icon icon="meteocons:rain-fill" width={size} height={size} />;
  }
  if (c.includes("sun") || c.includes("clear")) {
    return <Icon icon="meteocons:clear-day-fill" width={size} height={size} />;
  }
  if (c.includes("overcast")) {
    return <Icon icon="meteocons:cloudy-fill" width={size} height={size} />;
  }
  return <Icon icon="meteocons:partly-cloudy-day-fill" width={size} height={size} />;
}

export function DropletMetricIcon({ size = 30 }) {
  return <Icon icon="meteocons:humidity-fill" width={size} height={size} />;
}

export function WindMetricIcon({ size = 30 }) {
  return <Icon icon="meteocons:wind-fill" width={size} height={size} />;
}

export function RainMetricIcon({ size = 30 }) {
  return <Icon icon="meteocons:raindrop-fill" width={size} height={size} />;
}

export function UvSunMetricIcon({ size = 30 }) {
  return <Icon icon="meteocons:uv-index-fill" width={size} height={size} />;
}

export function WateringCanIcon({ size = 40 }) {
  return <Icon icon="fluent-emoji-flat:droplet" width={size} height={size} />;
}

export function AlertShieldIcon({ size = 40 }) {
  return <Icon icon="fluent-emoji-flat:warning" width={size} height={size} />;
}

export function HarvestWheatIcon({ size = 40 }) {
  return <Icon icon="fluent-emoji-flat:sheaf-of-rice" width={size} height={size} />;
}
