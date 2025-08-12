"use client";

import { Badge } from "@/components/ui/badge";
import { Wifi, WifiOff } from "lucide-react";
import { StatusHeaderProps } from "@/types";
import { useI18n } from "@/lib/i18n";

export function StatusHeader({
  title,
  isConnected,
  error,
  rightActions,
  className = "",
}: StatusHeaderProps) {
  const { t } = useI18n();

  return (
    <div className={`mb-6 flex items-center justify-between ${className}`}>
      <div className="flex items-center space-x-2 py-4">
        <h1 className="text-2xl font-bold">{title}</h1>
        <Badge variant={isConnected ? "default" : "destructive"}>
          {isConnected ? (
            <>
              <Wifi className="w-3 h-3 mr-1" />
              {t("status.connected")}
            </>
          ) : (
            <>
              <WifiOff className="w-3 h-3 mr-1" />
              {t("status.disconnected")}
            </>
          )}
        </Badge>
        {error && (
          <Badge variant="destructive">
            {t("status.error")}: {error}
          </Badge>
        )}
      </div>

      <div className="flex items-center space-x-2">{rightActions}</div>
    </div>
  );
}
