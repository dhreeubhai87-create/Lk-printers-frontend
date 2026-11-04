import React from "react";

interface LkLogoProps {
  className?: string;
  size?: "sm" | "md" | "lg";
  dark?: boolean; // force white text for dark backgrounds (e.g. footer)
  hideText?: boolean;
}

export function LkLogo({
  className = "",
  size = "md",
  dark = false,
  hideText = false,
}: LkLogoProps) {
  const sizeMap = {
    sm: {
      iconBox: "w-8 h-8 rounded-[8px]",
      svgIcon: "w-4 h-4",
      stroke: "2.4",
      fontSize: "text-lg",
      gap: "gap-2",
    },
    md: {
      iconBox: "w-9 h-9 sm:w-10 sm:h-10 rounded-[10px]",
      svgIcon: "w-5 h-5",
      stroke: "2.3",
      fontSize: "text-xl sm:text-2xl",
      gap: "gap-2.5",
    },
    lg: {
      iconBox: "w-12 h-12 rounded-[13px]",
      svgIcon: "w-6 h-6",
      stroke: "2.2",
      fontSize: "text-2xl sm:text-3xl",
      gap: "gap-3",
    },
  };

  const currentSize = sizeMap[size];

  return (
    <div className={`inline-flex items-center ${currentSize.gap} select-none group ${className}`}>
      {/* Brand Icon: Blue Squircle with White Printer */}
      <div
        className={`${currentSize.iconBox} bg-gradient-to-br from-[#1B8EFF] to-[#006DE6] flex items-center justify-center shadow-sm shadow-[#0B8AFF]/25 transition-transform duration-200 group-hover:scale-105 flex-shrink-0`}
        aria-hidden="true"
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={currentSize.stroke}
          strokeLinecap="round"
          strokeLinejoin="round"
          className={`${currentSize.svgIcon} text-white`}
        >
          {/* Top Paper Feed */}
          <path d="M6 9V3.5A1.5 1.5 0 0 1 7.5 2h9A1.5 1.5 0 0 1 18 3.5V9" />
          {/* Main Printer Chassis */}
          <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" />
          {/* Output Paper Tray */}
          <rect
            x="6"
            y="14"
            width="12"
            height="7"
            rx="1.2"
            fill="white"
            fillOpacity="0.25"
          />
        </svg>
      </div>

      {/* Brand Text: LK Printer */}
      {!hideText && (
        <div className={`font-serif leading-none tracking-tight flex items-baseline ${currentSize.fontSize}`}>
          <span
            className={`font-black tracking-tighter ${dark
              ? "text-white"
              : "text-slate-900 dark:text-white"
              }`}
          >
            LK
          </span>
          <span className="font-bold ml-1 text-[#0B8AFF]">
            Printers
          </span>
        </div>
      )}
    </div>
  );
}
