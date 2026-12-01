import { Mic, Volume2 } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";

export function AudioSpeakerButton({
  text,
  englishText = "",
  variant = "soft",
  size = 34,
  label = "Listen",
}) {
  const { speakText } = useLanguage();

  const styles =
    variant === "yellow"
      ? {
          background: "#facc15",
          border: "1.5px solid #eab308",
          color: "#111827",
          boxShadow: "0 2px 8px rgba(234, 179, 8, 0.3)",
        }
      : {
          background: "#f3efe4",
          border: "1px solid #e2ddd0",
          color: "#1f2937",
          boxShadow: "0 1px 3px rgba(0,0,0,0.06)",
        };

  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        speakText(text, { englishFallback: englishText });
      }}
      title={label}
      aria-label={label}
      style={{
        width: `${size}px`,
        height: `${size}px`,
        borderRadius: "999px",
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        cursor: "pointer",
        flexShrink: 0,
        transition: "transform 0.15s ease",
        ...styles,
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.transform = "scale(1.08)";
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.transform = "scale(1)";
      }}
    >
      <Volume2
        style={{
          width: `${Math.round(size * 0.5)}px`,
          height: `${Math.round(size * 0.5)}px`,
        }}
      />
    </button>
  );
}

export function InputMicButton({ onTranscript, onInterim, label = "Voice typing" }) {
  const { startVoiceInput, isListening } = useLanguage();

  return (
    <button
      type="button"
      onClick={() => startVoiceInput(onTranscript, { onInterim })}
      title={label}
      aria-label={label}
      style={{
        width: "30px",
        height: "30px",
        borderRadius: "999px",
        border: "1px solid #fdba74",
        background: isListening
          ? "#dc2626"
          : "linear-gradient(180deg, #fb923c 0%, #ea580c 100%)",
        color: isListening ? "#ffffff" : "#111827",
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        cursor: "pointer",
        flexShrink: 0,
      }}
    >
      <Mic size={14} strokeWidth={2.4} />
    </button>
  );
}

export function InlineSpeakPill({ onTranscript, onInterim }) {
  const { t, startVoiceInput, isListening } = useLanguage();

  return (
    <button
      type="button"
      onClick={() => startVoiceInput(onTranscript, { onInterim })}
      className={`speak-glow ${isListening ? "animate-pulse" : ""}`}
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: "8px",
        padding: "8px 18px",
        borderRadius: "999px",
        border: isListening ? "2px solid #fca5a5" : "2px solid #fdba74",
        background: isListening
          ? "linear-gradient(180deg, #ef4444 0%, #dc2626 100%)"
          : "linear-gradient(180deg, #fb923c 0%, #ea580c 100%)",
        color: isListening ? "#ffffff" : "#111827",
        cursor: "pointer",
        flexShrink: 0,
        transition: "transform 0.15s ease",
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.transform = "translateY(-1px)";
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.transform = "translateY(0)";
      }}
    >
      <Mic
        style={{
          width: "20px",
          height: "20px",
          color: isListening ? "#ffffff" : "#111827",
          strokeWidth: 2.4,
        }}
      />
      <span
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "flex-start",
          lineHeight: 1.05,
        }}
      >
        <span
          style={{
            fontSize: "14px",
            fontWeight: 800,
            color: isListening ? "#ffffff" : "#111827",
          }}
        >
          {isListening ? "सुन रहे हैं..." : t.speakShort}
        </span>
        <span
          style={{
            fontSize: "10px",
            fontWeight: 800,
            color: isListening ? "#ffffff" : "#111827",
            letterSpacing: "0.06em",
          }}
        >
          {isListening ? "STOP" : "SPEAK"}
        </span>
      </span>
    </button>
  );
}

export function HeroSpeakCircle({ onClick, size = 104 }) {
  const { t, isListening } = useLanguage();

  return (
    <button
      type="button"
      onClick={onClick}
      className={`speak-glow ${isListening ? "animate-pulse" : ""}`}
      aria-label="Speak"
      style={{
        width: `${size}px`,
        height: `${size}px`,
        borderRadius: "999px",
        border: isListening
          ? "3px solid rgba(254, 202, 202, 0.9)"
          : "3px solid rgba(254, 215, 170, 0.7)",
        background: isListening
          ? "radial-gradient(circle at 35% 30%, #ef4444 0%, #dc2626 75%, #991b1b 100%)"
          : "radial-gradient(circle at 35% 30%, #fb923c 0%, #ea580c 72%, #c2410c 100%)",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: "3px",
        cursor: "pointer",
        flexShrink: 0,
        transition: "transform 0.2s ease",
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.transform = "scale(1.06)";
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.transform = "scale(1)";
      }}
    >
      <Mic
        style={{
          width: `${Math.round(size * 0.34)}px`,
          height: `${Math.round(size * 0.34)}px`,
          color: isListening ? "#ffffff" : "#111827",
          strokeWidth: 2.3,
        }}
      />
      <span
        style={{
          fontSize: size >= 90 ? "12px" : "10px",
          fontWeight: 800,
          color: isListening ? "#ffffff" : "#111827",
          lineHeight: 1.1,
        }}
      >
        {isListening ? "सुन रहे हैं..." : t.speakAsk}
      </span>
      <span
        style={{
          fontSize: size >= 90 ? "10px" : "9px",
          fontWeight: 800,
          color: isListening ? "#ffffff" : "#111827",
          letterSpacing: "0.08em",
          lineHeight: 1,
        }}
      >
        {isListening ? "STOP" : "SPEAK"}
      </span>
    </button>
  );
}

export function FloatingSpeakFAB({ onTranscript, onInterim, onFallbackAction }) {
  const { t, startVoiceInput, isListening } = useLanguage();

  const handleClick = () => {
    const started = startVoiceInput(
      (transcript) => {
        if (onTranscript) onTranscript(transcript);
      },
      { onInterim }
    );
    if (!started && onFallbackAction) {
      onFallbackAction();
    }
  };

  return (
    <div style={{ position: "fixed", bottom: "20px", right: "20px", zIndex: 60 }}>
      <button
        type="button"
        onClick={handleClick}
        className={`speak-glow ${isListening ? "animate-pulse" : ""}`}
        aria-label="Speak"
        style={{
          width: "78px",
          height: "78px",
          borderRadius: "999px",
          border: isListening
            ? "3px solid rgba(254, 202, 202, 0.9)"
            : "3px solid rgba(254, 215, 170, 0.8)",
          background: isListening
            ? "radial-gradient(circle at 35% 30%, #ef4444 0%, #dc2626 75%, #991b1b 100%)"
            : "radial-gradient(circle at 35% 30%, #fb923c 0%, #ea580c 72%, #c2410c 100%)",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: "2px",
          cursor: "pointer",
          transition: "transform 0.2s ease",
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.transform = "scale(1.07)";
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.transform = "scale(1)";
        }}
      >
        <Mic
          style={{
            width: "26px",
            height: "26px",
            color: isListening ? "#ffffff" : "#111827",
            strokeWidth: 2.4,
          }}
        />
        <span
          style={{
            fontSize: "9.5px",
            fontWeight: 800,
            color: isListening ? "#ffffff" : "#111827",
            lineHeight: 1.1,
            textAlign: "center",
            maxWidth: "66px",
          }}
        >
          {isListening ? "Listening" : t.speakAsk}
        </span>
        <span
          style={{
            fontSize: "8.5px",
            fontWeight: 800,
            color: isListening ? "#ffffff" : "#111827",
            letterSpacing: "0.06em",
            lineHeight: 1,
          }}
        >
          {isListening ? "STOP" : "SPEAK"}
        </span>
      </button>
    </div>
  );
}
