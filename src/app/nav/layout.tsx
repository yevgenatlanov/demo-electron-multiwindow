import type { Metadata, Viewport } from "next";

export const metadata: Metadata = {
  title: "Navigation | Demo Electron app",
  description: "Navigation sidebar for Electron app",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
};

export default function NavLayout({ children }: { children: React.ReactNode }) {
  return <div className="h-screen overflow-hidden">{children}</div>;
}
