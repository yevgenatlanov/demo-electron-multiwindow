"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { ModeToggle } from "@/components/mode-toggle";
import { LanguageSwitcher } from "@/components/lang-switcher";
import { useAuthStore } from "@/store/auth";
import { useAuthGuard } from "@/hooks/use-auth-guard";
import { AuthPreloader } from "@/components/ui/preloader";
import { useI18n } from "@/lib/i18n";

export default function LoginPage() {
  const { isChecking, shouldRender } = useAuthGuard({ requireAuth: false });
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const router = useRouter();
  const { login } = useAuthStore();
  const { t } = useI18n();

  // Show loading while auth is checking
  if (isChecking) {
    return <AuthPreloader isLoading={true} />;
  }

  // Don't render if auth guard says we shouldn't (user is authenticated)
  if (!shouldRender) {
    return null;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    try {
      const success = login(username, password);
      if (success) {
        router.push("/dashboard");
      } else {
        setError(t("auth.login.invalidCredentials"));
      }
    } catch (err) {
      console.log(err);
      setError(t("auth.login.loginFailed"));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      {/* Show auth preloader during login process */}
      <AuthPreloader isLoading={isLoading} />

      <div className="min-h-screen flex items-center justify-center bg-background p-4">
        <div className="absolute top-4 right-4 flex items-center space-x-2">
          <LanguageSwitcher />
          <ModeToggle />
        </div>

        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <CardTitle className="text-2xl font-bold">
              {t("auth.login.welcome")}
            </CardTitle>
            <CardDescription>
              {t("auth.login.signInDescription")}
            </CardDescription>
          </CardHeader>

          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="username">{t("auth.login.username")}</Label>
                <Input
                  id="username"
                  type="text"
                  placeholder={t("auth.login.usernamePlaceholder")}
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="password">{t("auth.login.password")}</Label>
                <Input
                  id="password"
                  type="password"
                  placeholder={t("auth.login.passwordPlaceholder")}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>

              {error && (
                <Alert variant="destructive">
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}

              <Button type="submit" className="w-full" disabled={isLoading}>
                {isLoading
                  ? t("auth.login.loggingIn")
                  : t("auth.login.loginButton")}
              </Button>
            </form>

            <div className="mt-6 p-4 bg-muted rounded-lg">
              <p className="text-sm text-muted-foreground text-center">
                <strong>{t("auth.login.demoCredentials")}</strong>
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </>
  );
}
