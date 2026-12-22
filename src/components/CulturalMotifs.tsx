import React from "react";

export function KalashCrest({ className = "h-8 w-8" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`transition-transform duration-500 hover:scale-105 ${className}`}
      aria-hidden="true"
    >
      <circle cx="24" cy="24" r="22" stroke="#C5A15A" strokeWidth="1.5" fill="#702C3B" />
      <circle cx="24" cy="24" r="19" stroke="#C5A15A" strokeWidth="0.6" strokeDasharray="2 3" opacity="0.7" />
      <path
        d="M24 9C21.5 12 20 14.5 24 17.5C28 14.5 26.5 12 24 9Z"
        fill="#C5A15A"
      />
      <path
        d="M17 18H31L29 22C32.5 24 34 27.5 32.5 31.5C31 35 27.8 37 24 37C20.2 37 17 35 15.5 31.5C14 27.5 15.5 24 19 22L17 18Z"
        stroke="#FAF6ED"
        strokeWidth="1.6"
        fill="#9B3038"
      />
      <path d="M18 37H30" stroke="#C5A15A" strokeWidth="2" strokeLinecap="round" />
      <circle cx="24" cy="28" r="2.2" fill="#C5A15A" />
    </svg>
  );
}

export function DhakaDivider({ className = "" }: { className?: string }) {
  return (
    <div className={`flex items-center justify-center gap-3 ${className}`} aria-hidden="true">
      <div className="h-px flex-1 bg-gradient-to-r from-transparent via-[#C5A15A]/60 to-[#C5A15A]" />
      <svg width="48" height="20" viewBox="0 0 48 20" fill="none">
        <path d="M24 2L30 10L24 18L18 10L24 2Z" stroke="#C5A15A" strokeWidth="1.4" fill="#702C3B" />
        <circle cx="24" cy="10" r="2" fill="#DFC388" />
        <path d="M12 5L16 10L12 15L8 10L12 5Z" stroke="#C5A15A" strokeWidth="1" fill="#9B3038" opacity="0.8" />
        <path d="M36 5L40 10L36 15L32 10L36 5Z" stroke="#C5A15A" strokeWidth="1" fill="#9B3038" opacity="0.8" />
        <circle cx="3" cy="10" r="1.5" fill="#C5A15A" opacity="0.6" />
        <circle cx="45" cy="10" r="1.5" fill="#C5A15A" opacity="0.6" />
      </svg>
      <div className="h-px flex-1 bg-gradient-to-l from-transparent via-[#C5A15A]/60 to-[#C5A15A]" />
    </div>
  );
}

export function ToranaCorner({
  position = "top-left",
  className = "",
}: {
  position?: "top-left" | "top-right" | "bottom-left" | "bottom-right";
  className?: string;
}) {
  const rotate =
    position === "top-right"
      ? "rotate-90"
      : position === "bottom-right"
      ? "rotate-180"
      : position === "bottom-left"
      ? "-rotate-90"
      : "";

  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      className={`h-8 w-8 pointer-events-none ${rotate} ${className}`}
      aria-hidden="true"
    >
      <path d="M2 28V6C2 3.79 3.79 2 6 2H28" stroke="#C5A15A" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M7 20V9C7 7.9 7.9 7 9 7H20" stroke="#702C3B" strokeWidth="1" opacity="0.55" />
      <circle cx="6" cy="6" r="2" fill="#C5A15A" />
      <path d="M14 2L16 5L14 8L12 5L14 2Z" fill="#C5A15A" opacity="0.7" />
      <path d="M2 14L5 16L8 14L5 12L2 14Z" fill="#C5A15A" opacity="0.7" />
    </svg>
  );
}

export function MandalaWatermark({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 320 320"
      fill="none"
      className={`pointer-events-none select-none animate-mandala-slow ${className}`}
      aria-hidden="true"
    >
      <circle cx="160" cy="160" r="148" stroke="#C5A15A" strokeWidth="0.8" strokeDasharray="4 6" />
      <circle cx="160" cy="160" r="118" stroke="#702C3B" strokeWidth="0.7" opacity="0.6" />
      <circle cx="160" cy="160" r="84" stroke="#C5A15A" strokeWidth="0.8" strokeDasharray="2 4" />
      <circle cx="160" cy="160" r="46" stroke="#702C3B" strokeWidth="0.8" opacity="0.7" />
      {Array.from({ length: 12 }).map((_, i) => {
        const angle = (i * 30 * Math.PI) / 180;
        const x2 = 160 + Math.cos(angle) * 144;
        const y2 = 160 + Math.sin(angle) * 144;
        const cx = 160 + Math.cos(angle) * 102;
        const cy = 160 + Math.sin(angle) * 102;
        return (
          <g key={i}>
            <line x1="160" y1="160" x2={x2} y2={y2} stroke="#C5A15A" strokeWidth="0.5" opacity="0.5" />
            <circle cx={cx} cy={cy} r="4" stroke="#C5A15A" strokeWidth="0.9" fill="#FAF6ED" />
          </g>
        );
      })}
    </svg>
  );
}
