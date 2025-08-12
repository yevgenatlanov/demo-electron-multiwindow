"use client";

import type { CSSProperties } from "react";

interface PreloaderProps {
  isLoading?: boolean;
  className?: string;
}

export function Preloader({
  isLoading = true,
  className = "",
}: PreloaderProps) {
  if (!isLoading) return null;

  const overlayStyle: CSSProperties = {
    position: "fixed",
    inset: 0,
    zIndex: 99999,
    display: "grid",
    placeItems: "center",
    WebkitBackdropFilter: "blur(2px)",
    backdropFilter: "blur(2px)",
  };
  const colStyle: CSSProperties = {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: 12,
  };
  const rowStyle: CSSProperties = {
    display: "flex",
    alignItems: "center",
    gap: 12,
  };

  return (
    <div style={overlayStyle} className={className} data-preloader>
      <div style={colStyle}>
        <div style={rowStyle}>
          {/* Large gear - primary */}
          <svg width="64" height="64" viewBox="0 0 100 100">
            <g>
              <animateTransform
                attributeName="transform"
                type="rotate"
                from="0 50 50"
                to="360 50 50"
                dur="2s"
                repeatCount="indefinite"
              />
              <rect
                x="47"
                y="4"
                width="6"
                height="14"
                rx="2"
                fill="currentColor"
              />
              <rect
                x="47"
                y="82"
                width="6"
                height="14"
                rx="2"
                fill="currentColor"
              />
              <rect
                x="82"
                y="47"
                width="14"
                height="6"
                rx="2"
                fill="currentColor"
              />
              <rect
                x="4"
                y="47"
                width="14"
                height="6"
                rx="2"
                fill="currentColor"
              />
              <rect
                x="47"
                y="4"
                width="6"
                height="14"
                rx="2"
                fill="currentColor"
                transform="rotate(45 50 50)"
              />
              <rect
                x="47"
                y="82"
                width="6"
                height="14"
                rx="2"
                fill="currentColor"
                transform="rotate(45 50 50)"
              />
              <rect
                x="82"
                y="47"
                width="14"
                height="6"
                rx="2"
                fill="currentColor"
                transform="rotate(45 50 50)"
              />
              <rect
                x="4"
                y="47"
                width="14"
                height="6"
                rx="2"
                fill="currentColor"
                transform="rotate(45 50 50)"
              />
              <circle
                cx="50"
                cy="50"
                r="28"
                fill="none"
                stroke="currentColor"
                strokeWidth="6"
              />
              <circle cx="50" cy="50" r="8" fill="currentColor" />
            </g>
          </svg>

          {/* Small gear - muted */}
          <svg
            width="42"
            height="42"
            viewBox="0 0 100 100"
            style={{ color: "#94a3b8" }}
          >
            <g>
              <animateTransform
                attributeName="transform"
                type="rotate"
                from="360 50 50"
                to="0 50 50"
                dur="2.4s"
                repeatCount="indefinite"
              />
              <rect
                x="48"
                y="8"
                width="4"
                height="10"
                rx="2"
                fill="currentColor"
              />
              <rect
                x="48"
                y="82"
                width="4"
                height="10"
                rx="2"
                fill="currentColor"
              />
              <rect
                x="82"
                y="48"
                width="10"
                height="4"
                rx="2"
                fill="currentColor"
              />
              <rect
                x="8"
                y="48"
                width="10"
                height="4"
                rx="2"
                fill="currentColor"
              />
              <rect
                x="48"
                y="8"
                width="4"
                height="10"
                rx="2"
                fill="currentColor"
                transform="rotate(45 50 50)"
              />
              <rect
                x="48"
                y="82"
                width="4"
                height="10"
                rx="2"
                fill="currentColor"
                transform="rotate(45 50 50)"
              />
              <rect
                x="82"
                y="48"
                width="10"
                height="4"
                rx="2"
                fill="currentColor"
                transform="rotate(45 50 50)"
              />
              <rect
                x="8"
                y="48"
                width="10"
                height="4"
                rx="2"
                fill="currentColor"
                transform="rotate(45 50 50)"
              />
              <circle
                cx="50"
                cy="50"
                r="20"
                fill="none"
                stroke="currentColor"
                strokeWidth="5"
              />
              <circle cx="50" cy="50" r="6" fill="currentColor" />
            </g>
          </svg>
        </div>
      </div>
    </div>
  );
}

// Convenience wrappers
export function AppPreloader(props: PreloaderProps) {
  return <Preloader {...props} />;
}

export function PagePreloader(props: PreloaderProps) {
  return <Preloader {...props} />;
}

export function AuthPreloader(props: PreloaderProps) {
  return <Preloader {...props} />;
}

export function DataPreloader(props: PreloaderProps) {
  return <Preloader {...props} />;
}
