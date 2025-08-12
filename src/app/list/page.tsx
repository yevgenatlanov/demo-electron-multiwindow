"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Search, RefreshCw, Users } from "lucide-react";
import { StatusHeader } from "@/components/status-header";
import { PageContainer } from "@/components/page-container";
import { User } from "@/types";
import { useUsersWebSocket } from "@/hooks/use-users-websocket";
import { useI18n } from "@/lib/i18n";
import { useAuthGuard } from "@/hooks/use-auth-guard";
import { DataPreloader } from "@/components/ui/preloader";
import { toast } from "sonner";

export default function ListPage() {
  const { isChecking, shouldRender } = useAuthGuard({ requireAuth: true });
  const { users, isConnected, error, requestUsers } = useUsersWebSocket();
  const { t } = useI18n();
  const [searchTerm, setSearchTerm] = useState("");

  // Show loading while auth is checking
  if (isChecking) {
    return <DataPreloader isLoading={true} />;
  }

  // Don't render if auth guard says we shouldn't
  if (!shouldRender) {
    return null;
  }

  const filteredUsers = users.filter(
    (user: User) =>
      user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const activeUsers = users.filter((user) => user.status === "active");
  const totalUsers = users.length;

  const handleRefresh = () => {
    requestUsers();
    toast.success(t("list.toasts.refreshing"));
  };

  return (
    <div className="min-h-screen bg-background">
      <PageContainer>
        {/* Header */}
        <StatusHeader
          title={t("list.title")}
          isConnected={isConnected}
          error={error}
          rightActions={
            <>
              <Button
                onClick={handleRefresh}
                variant="outline"
                size="sm"
                disabled={!isConnected}
              >
                <RefreshCw className="h-4 w-4 mr-2" />
                {t("list.refresh")}
              </Button>
            </>
          }
        />
        {/* Stats Cards */}
        <div className="grid md:grid-cols-3 gap-6 mb-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                {t("list.stats.totalUsers")}
              </CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{totalUsers}</div>
              <p className="text-xs text-muted-foreground">
                {t("list.stats.allRegisteredUsers")}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                {t("list.stats.activeUsers")}
              </CardTitle>
              <Badge
                variant="default"
                className="h-5 w-5 p-0 flex items-center justify-center"
              >
                ●
              </Badge>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{activeUsers.length}</div>
              <p className="text-xs text-muted-foreground">
                {t("list.stats.currentlyActive")}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                {t("list.stats.connection")}
              </CardTitle>
              <Badge variant={isConnected ? "default" : "destructive"}>
                {isConnected ? t("list.stats.live") : t("list.stats.offline")}
              </Badge>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {isConnected
                  ? t("list.stats.realTime")
                  : t("list.stats.cached")}
              </div>
              <p className="text-xs text-muted-foreground">
                {t("list.stats.dataSource")}
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Search and Actions */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>{t("list.userManagement")}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center space-x-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                <Input
                  placeholder={t("list.searchPlaceholder")}
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
              <Button
                onClick={requestUsers}
                variant="outline"
                disabled={!isConnected}
              >
                <RefreshCw className="h-4 w-4 mr-2" />
                {t("list.refresh")}
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Users Table */}
        <Card>
          <CardHeader>
            <CardTitle>
              {t("list.usersCount", {
                params: { "0": filteredUsers.length.toString() },
              })}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>{t("list.tableHeaders.name")}</TableHead>
                    <TableHead>{t("list.tableHeaders.email")}</TableHead>
                    <TableHead>{t("list.tableHeaders.role")}</TableHead>
                    <TableHead>{t("list.tableHeaders.status")}</TableHead>
                    <TableHead>{t("list.tableHeaders.created")}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredUsers.length === 0 ? (
                    <TableRow>
                      <TableCell
                        colSpan={5}
                        className="text-center py-8 text-muted-foreground"
                      >
                        {isConnected
                          ? t("list.noUsers")
                          : t("list.connectingToServer")}
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredUsers.map((user) => (
                      <TableRow key={user.id}>
                        <TableCell className="font-medium">
                          {user.name}
                        </TableCell>
                        <TableCell>{user.email}</TableCell>
                        <TableCell>
                          <Badge variant="secondary">{user.role}</Badge>
                        </TableCell>
                        <TableCell>
                          <Badge
                            variant={
                              user.status === "active" ? "default" : "secondary"
                            }
                          >
                            {user.status}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          {new Date(user.created_at).toLocaleDateString()}
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </PageContainer>
    </div>
  );
}
