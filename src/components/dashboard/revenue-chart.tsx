import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { TrendingUp, ExternalLink } from "lucide-react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { useI18n } from "@/lib/i18n";
import { memo, useMemo, useCallback } from "react";

interface RevenueChartProps {
  revenueHistory: Array<{ time: string; revenue: number }>;
  onOpenInNewWindow?: () => void;
}

const RevenueChart = memo(
  ({ revenueHistory, onOpenInNewWindow }: RevenueChartProps) => {
    const { t } = useI18n();

    const formatCurrency = useCallback((amount: number) => {
      return new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: "USD",
      }).format(amount);
    }, []);

    // Memoize Y-axis domain calculation for better performance
    const yAxisDomain = useMemo(() => {
      if (revenueHistory.length === 0) return [0, 100000];

      const revenues = revenueHistory.map((item) => item.revenue);
      const minRevenue = Math.min(...revenues);
      const maxRevenue = Math.max(...revenues);

      // Add 10% padding above and below for better visualization
      const padding = (maxRevenue - minRevenue) * 0.1;
      const domainMin = Math.max(0, minRevenue - padding);
      const domainMax = maxRevenue + padding;

      return [domainMin, domainMax];
    }, [revenueHistory]);

    const [yMin, yMax] = yAxisDomain;

    return (
      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <TrendingUp className="h-5 w-5" />
              <span>{t("dashboard.revenueChart.title")}</span>
            </div>
            {onOpenInNewWindow && (
              <Button
                variant="outline"
                size="sm"
                onClick={onOpenInNewWindow}
                className="flex items-center space-x-2"
              >
                <ExternalLink className="h-4 w-4" />
                <span className="hidden sm:inline">
                  {t("dashboard.revenueChart.openInNewWindow")}
                </span>
              </Button>
            )}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={revenueHistory}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="time" fontSize={12} tickMargin={8} />
                <YAxis
                  fontSize={12}
                  tickMargin={8}
                  domain={[yMin, yMax]}
                  tickFormatter={(value) => {
                    if (value >= 1000000) {
                      return `$${(value / 1000000).toFixed(1)}M`;
                    } else if (value >= 1000) {
                      return `$${(value / 1000).toFixed(0)}k`;
                    } else {
                      return `$${value.toFixed(0)}`;
                    }
                  }}
                />
                <Tooltip
                  formatter={(value) => [
                    formatCurrency(Number(value)),
                    "Revenue",
                  ]}
                  labelFormatter={(label) => `Time: ${label}`}
                  contentStyle={{
                    backgroundColor: "rgba(255, 255, 255, 0.95)",
                    border: "1px solid #e2e8f0",
                    borderRadius: "8px",
                    boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.1)",
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="revenue"
                  stroke="#2563eb"
                  strokeWidth={3}
                  dot={{ fill: "#2563eb", strokeWidth: 2, r: 4 }}
                  activeDot={{
                    r: 6,
                    stroke: "#2563eb",
                    strokeWidth: 3,
                    fill: "#ffffff",
                  }}
                  connectNulls={false}
                />
              </LineChart>
            </ResponsiveContainer>
            {revenueHistory.length === 0 && (
              <div className="flex items-center justify-center h-full text-muted-foreground">
                <div className="text-center">
                  <TrendingUp className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>{t("dashboard.revenueChart.noData")}</p>
                  <p className="text-sm">
                    {t("dashboard.revenueChart.dataWillAppear")}
                  </p>
                </div>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    );
  }
);

RevenueChart.displayName = "RevenueChart";

export { RevenueChart };
