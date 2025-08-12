import { TrendingUp, Users, DollarSign, ShoppingCart } from "lucide-react";
import { Metrics } from "@/types";
import { MetricCard } from "./metric-card";
import { useI18n } from "@/lib/i18n";

interface MetricsCardsProps {
  metrics: Metrics;
}

export function MetricsCards({ metrics }: MetricsCardsProps) {
  const { t } = useI18n();

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(amount);
  };

  const formatPercentage = (rate: number) => {
    return `${Math.floor(rate)}%`;
  };

  const formatNumber = (num: number) => {
    return num.toLocaleString();
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
      <MetricCard
        title={t("dashboard.metrics.activeUsers")}
        value={metrics.activeUsers}
        icon={Users}
        formatValue={formatNumber}
        description={t("dashboard.metrics.liveData")}
      />

      <MetricCard
        title={t("dashboard.metrics.revenue")}
        value={metrics.revenue}
        icon={DollarSign}
        formatValue={formatCurrency}
        description={t("dashboard.metrics.liveData")}
      />

      <MetricCard
        title={t("dashboard.metrics.orders")}
        value={metrics.orders}
        icon={ShoppingCart}
        formatValue={formatNumber}
        description={t("dashboard.metrics.liveData")}
      />

      <MetricCard
        title={t("dashboard.metrics.conversionRate")}
        value={metrics.conversionRate}
        icon={TrendingUp}
        formatValue={formatPercentage}
        description={t("dashboard.metrics.liveData")}
      />
    </div>
  );
}
