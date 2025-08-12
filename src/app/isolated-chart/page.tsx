"use client";

import { useEffect, useState } from "react";
import { RevenueChart } from "@/components/dashboard/revenue-chart";
import { useDashboardWebSocket } from "@/hooks/use-dashboard-websocket";
import { PageContainer } from "@/components/page-container";

export default function IsolatedChartPage() {
  const { metrics } = useDashboardWebSocket();

  const [revenueHistory, setRevenueHistory] = useState<
    Array<{ time: string; revenue: number }>
  >([]);

  useEffect(() => {
    if (metrics.revenue > 0) {
      const now = new Date();
      const timeString = now.toLocaleTimeString();

      setRevenueHistory((prev) => {
        const newHistory = [
          ...prev,
          { time: timeString, revenue: metrics.revenue },
        ];
        return newHistory.slice(-20);
      });
    }
  }, [metrics.revenue]);

  return (
    <PageContainer className="overflow-y-hidden">
      <RevenueChart revenueHistory={revenueHistory} />
    </PageContainer>
  );
}
