"use client";

import { HeroSection } from "@/components/hero-section";

export default function Home() {
  return (
    <div className="h-[calc(100vh-4rem)] bg-night overflow-y-hidden">
      <HeroSection />
    </div>
  );
}
