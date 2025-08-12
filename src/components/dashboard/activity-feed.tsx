import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Activity as ActivityIcon } from "lucide-react";
import { Activity } from "@/types";
import { ActivityItem } from "./activity-item";
import { useI18n } from "@/lib/i18n";

interface ActivityFeedProps {
  activities: Activity[];
  isConnected: boolean;
  formatTimestamp: (timestamp: string) => string;
  formatCurrency: (amount: number) => string;
}

export function ActivityFeed({
  activities,
  isConnected,
  formatTimestamp,
  formatCurrency,
}: ActivityFeedProps) {
  const { t } = useI18n();
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center space-x-2">
          <ActivityIcon className="h-5 w-5" />
          <span>{t("dashboard.activity.title")}</span>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {activities.length > 0 ? (
            activities.map((activity) => (
              <ActivityItem
                key={activity.id}
                activity={activity}
                formatTimestamp={formatTimestamp}
                formatCurrency={formatCurrency}
              />
            ))
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              {isConnected
                ? t("dashboard.activity.noActivities")
                : t("dashboard.activity.noConnection")}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
