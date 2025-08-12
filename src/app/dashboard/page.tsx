"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { RefreshCw, Zap } from "lucide-react";
import { useDashboardWebSocket } from "@/hooks/use-dashboard-websocket";
import { StatusHeader } from "@/components/status-header";
import { PageContainer } from "@/components/page-container";
import { MetricsCards } from "@/components/dashboard/metrics-cards";
import { RevenueChart } from "@/components/dashboard/revenue-chart";
import { ActivityFeed } from "@/components/dashboard/activity-feed";
import { useI18n } from "@/lib/i18n";
import { useAuthGuard } from "@/hooks/use-auth-guard";
import { AuthPreloader } from "@/components/ui/preloader";
import { toast } from "sonner";

export default function DashboardPage() {
  const { isChecking, shouldRender } = useAuthGuard({ requireAuth: true });
  const { t } = useI18n();
  const {
    isConnected,
    metrics,
    activities,
    error,
    sendPing,
    requestData,
    simulateActivity,
  } = useDashboardWebSocket();

  // Revenue history for chart
  const [revenueHistory, setRevenueHistory] = useState<
    Array<{ time: string; revenue: number }>
  >([]);

  // Update revenue history when metrics change
  useEffect(() => {
    if (metrics.revenue > 0) {
      const now = new Date();
      const timeString = now.toLocaleTimeString();

      setRevenueHistory((prev) => {
        const newHistory = [
          ...prev,
          { time: timeString, revenue: metrics.revenue },
        ];
        // Keep only last 20 data points
        return newHistory.slice(-20);
      });
    }
  }, [metrics.revenue]);

  // Show loading while auth is checking
  if (isChecking) {
    return <AuthPreloader isLoading={true} />;
  }

  // Don't render if auth guard says we shouldn't
  if (!shouldRender) {
    return null;
  }

  const formatTimestamp = (timestamp: string) => {
    return new Date(timestamp).toLocaleTimeString();
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(amount);
  };

  const handlePing = () => {
    sendPing();
    toast.success(t("dashboard.toasts.pingSent"));
  };

  const handleRefresh = () => {
    requestData();
    toast.success(t("dashboard.toasts.refreshing"));
  };

  const handleSimulate = () => {
    simulateActivity();
    toast.success(t("dashboard.toasts.simulating"));
  };

  const handleOpenChartInNewWindow = () => {
    if (typeof window !== "undefined" && window.electronAPI) {
      try {
        // Create a new Electron window specifically for the chart
        window.electronAPI.createChartWindow().catch((error: unknown) => {
          console.error("Failed to create chart window:", error);
          // Fallback to browser tab
          const chartUrl = window.location.origin + "/isolated-chart";
          window.open(chartUrl, "_blank", "width=900,height=600");
        });
      } catch (error: unknown) {
        console.error("Failed to create chart window:", error);
        // Fallback to browser tab
        const chartUrl = window.location.origin + "/isolated-chart";
        window.open(chartUrl, "_blank", "width=900,height=600");
      }
    } else {
      // For web browser - open in new tab/window
      const chartUrl = window.location.origin + "/isolated-chart";
      window.open(chartUrl, "_blank", "width=900,height=600");
    }
  };

  return (
    <div className="h-screen bg-background overflow-y-auto">
      <PageContainer>
        {/* Status Header */}
        <StatusHeader
          title={t("dashboard.title")}
          isConnected={isConnected}
          error={error}
          rightActions={
            <>
              <Button
                variant="outline"
                size="sm"
                onClick={handlePing}
                disabled={!isConnected}
              >
                <RefreshCw className="h-4 w-4 mr-2" />
                {t("dashboard.buttons.ping")}
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={handleRefresh}
                disabled={!isConnected}
              >
                <RefreshCw className="h-4 w-4 mr-2" />
                {t("dashboard.buttons.refresh")}
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={handleSimulate}
                disabled={!isConnected}
              >
                <Zap className="h-4 w-4 mr-2" />
                {t("dashboard.buttons.simulate")}
              </Button>
            </>
          }
        />

        {/* Metrics Cards */}
        <MetricsCards metrics={metrics} />

        {/* Revenue Chart */}
        <RevenueChart
          revenueHistory={revenueHistory}
          onOpenInNewWindow={handleOpenChartInNewWindow}
        />

        {/* Activity Feed */}
        <ActivityFeed
          activities={activities}
          isConnected={isConnected}
          formatTimestamp={formatTimestamp}
          formatCurrency={formatCurrency}
        />
      </PageContainer>
    </div>
  );
}
