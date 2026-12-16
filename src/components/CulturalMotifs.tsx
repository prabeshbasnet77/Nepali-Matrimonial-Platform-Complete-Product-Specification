import React from "react";

export function KalashCrest({ className = "h-8 w-8" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <circle cx="24" cy="24" r="22" stroke="#C5A15A" strokeWidth="1.5" fill="#702C3B" />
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
      <svg width="32" height="16" viewBox="0 0 32 16" fill="none">
        <path d="M16 1L21 8L16 15L11 8L16 1Z" stroke="#C5A15A" strokeWidth="1.4" fill="#702C3B" />
        <path d="M6 4L9 8L6 12L3 8L6 4Z" fill="#C5A15A" opacity="0.65" />
        <path d="M26 4L29 8L26 12L23 8L26 4Z" fill="#C5A15A" opacity="0.65" />
      </svg>
      <div className="h-px flex-1 bg-gradient-to-l from-transparent via-[#C5A15A]/60 to-[#C5A15A]" />
    </div>
  );
}
