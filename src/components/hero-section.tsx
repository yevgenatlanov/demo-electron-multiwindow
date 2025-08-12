"use client";

import { Button } from "./ui/button";
import { Card } from "./ui/card";
import {
  Apple,
  MonitorSpeaker,
  Zap,
  Database,
  Monitor,
  Terminal,
} from "lucide-react";
import { PageContainer } from "./page-container";
import { useI18n } from "@/lib/i18n";
import { useCallback, memo } from "react";

const HeroSection = memo(() => {
  const { t } = useI18n();

  const downloadApp = useCallback((platform: string) => {
    // In a real app, these would be actual download links
    console.log(`Downloading for ${platform}`);
    alert(`Download for ${platform} would start here!`);
  }, []);

  return (
    <section className="h-screen flex items-center justify-center bg-gradient-to-br from-background to-muted overflow-hidden ">
      <PageContainer paddingTop="none" paddingBottom="none">
        <div className="grid lg:grid-cols-2 gap-8 items-center mx-auto">
          {/* Left Column - Text and Buttons */}
          <div className="space-y-4">
            <div>
              <h1 className="text-4xl md:text-6xl font-bold mb-6 text-foreground">
                {t("hero.title")}
                <span className="block text-primary">{t("hero.subtitle")}</span>
              </h1>

              <p className="text-lg md:text-xl text-muted-foreground mb-8">
                {t("hero.description")}
              </p>
            </div>

            <div className="space-y-4">
              <h2 className="text-lg font-semibold text-foreground mb-4">
                {t("hero.downloadTitle")}
              </h2>

              <div className="flex flex-col sm:flex-row gap-3">
                <Button
                  size="lg"
                  onClick={() => downloadApp("Mac")}
                  className="min-w-[100px] justify-start"
                >
                  <Apple className="w-5 h-5 mr-2" />
                  {t("hero.downloadMac")}
                </Button>

                <Button
                  size="lg"
                  variant="outline"
                  onClick={() => downloadApp("Windows")}
                  className="min-w-[100px] justify-start"
                >
                  <MonitorSpeaker className="w-5 h-5 mr-2" />
                  {t("hero.downloadWindows")}
                </Button>

                <Button
                  size="lg"
                  variant="outline"
                  onClick={() => downloadApp("Linux")}
                  className="min-w-[100px] justify-start"
                >
                  <Terminal className="w-5 h-5 mr-2" />
                  {t("hero.downloadLinux")}
                </Button>
              </div>
            </div>
          </div>

          {/* Right Column - Feature Cards */}
          <div className="space-y-4">
            <Card className="p-4">
              <div className="flex items-center space-x-4">
                <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center flex-shrink-0">
                  <Zap className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-semibold text-foreground">
                    {t("hero.features.realtime.title")}
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    {t("hero.features.realtime.description")}
                  </p>
                </div>
              </div>
            </Card>

            <Card className="p-4">
              <div className="flex items-center space-x-4">
                <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center flex-shrink-0">
                  <Database className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-semibold text-foreground">
                    {t("hero.features.database.title")}
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    {t("hero.features.database.description")}
                  </p>
                </div>
              </div>
            </Card>

            <Card className="p-4">
              <div className="flex items-center space-x-4">
                <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center flex-shrink-0">
                  <Monitor className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-semibold text-foreground">
                    {t("hero.features.crossPlatform.title")}
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    {t("hero.features.crossPlatform.description")}
                  </p>
                </div>
              </div>
            </Card>
          </div>
        </div>
      </PageContainer>
    </section>
  );
});

HeroSection.displayName = "HeroSection";

export { HeroSection };
