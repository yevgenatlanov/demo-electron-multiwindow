import { Badge } from "@/components/ui/badge";
import { Activity } from "@/types";

interface ActivityItemProps {
  activity: Activity;
  formatTimestamp: (timestamp: string) => string;
  formatCurrency: (amount: number) => string;
}

export function ActivityItem({
  activity,
  formatTimestamp,
  formatCurrency,
}: ActivityItemProps) {
  return (
    <div className="flex items-center justify-between p-3 border rounded-lg">
      <div className="flex items-center space-x-3">
        <div className="w-2 h-2 bg-green-500 rounded-full"></div>
        <div>
          <p className="font-medium">{activity.user}</p>
          <p className="text-sm text-muted-foreground">
            {activity.type} • {formatTimestamp(activity.timestamp)}
          </p>
          {activity.details && (
            <p className="text-xs text-muted-foreground">{activity.details}</p>
          )}
        </div>
      </div>
      {activity.amount > 0 && (
        <Badge variant="secondary">{formatCurrency(activity.amount)}</Badge>
      )}
    </div>
  );
}
