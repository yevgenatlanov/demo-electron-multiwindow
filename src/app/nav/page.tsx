"use client";

import { usePathname } from "next/navigation";
import { ModeToggle } from "@/components/mode-toggle";
import { Button } from "@/components/ui/button";
import {
  Home,
  Users,
  BarChart3,
  LogIn,
  LogOut,
  BookOpen,
  ExternalLink,
} from "lucide-react";
import { useAuthStore } from "@/store/auth";
import { LanguageSwitcher } from "@/components/lang-switcher";
import { useI18n } from "@/lib/i18n";

export default function NavigationPage() {
  const pathname = usePathname();
  const { isAuthenticated, logout } = useAuthStore();
  const { t } = useI18n();

  const handleLogout = () => {
    logout();
    // Navigate main window to login
    if (typeof window !== "undefined" && window.electronAPI) {
      try {
        window.electronAPI.navigateMainWindow("/login");
      } catch (error) {
        console.error("Failed to navigate main window:", error);
      }
    }
  };

  const handleNewWindow = async () => {
    if (typeof window !== "undefined" && window.electronAPI) {
      try {
        await window.electronAPI.createWindow();
      } catch (error) {
        console.error("Failed to create new window:", error);
      }
    } else {
      window.open(window.location.href, "_blank");
    }
  };

  const handleNavigation = (href: string) => {
    // Navigate main window to the route
    if (typeof window !== "undefined" && window.electronAPI) {
      try {
        window.electronAPI.navigateMainWindow(href);
      } catch (error) {
        console.error("Failed to navigate main window:", error);
      }
    }
  };

  const navItems = [
    { href: "/", label: t("navbar.home"), icon: Home },
    { href: "/blog", label: t("navbar.blog"), icon: BookOpen },
    ...(isAuthenticated
      ? [
          { href: "/dashboard", label: t("navbar.dashboard"), icon: BarChart3 },
          { href: "/list", label: t("navbar.userList"), icon: Users },
        ]
      : []),
  ];

  return (
    <div className="h-screen bg-background flex flex-col pt-8">
      {/* Logo/Brand */}
      <div className="p-4 border-b border-border">
        <button
          onClick={() => handleNavigation("/")}
          className="flex items-center space-x-2 hover:opacity-80 transition-opacity w-full text-left"
        >
          <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center shadow-sm">
            <span className="text-primary-foreground font-bold text-sm">
              PA
            </span>
          </div>
          <span className="font-semibold text-lg text-foreground">
            {t("navbar.appTitle")}
          </span>
        </button>
      </div>

      {/* Navigation Items */}
      <div className="flex-1 p-4 space-y-2">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href;
          return (
            <button
              key={item.href}
              onClick={() => handleNavigation(item.href)}
              className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg text-sm font-medium transition-all duration-200 ${
                isActive
                  ? "bg-primary text-primary-foreground shadow-md"
                  : "text-foreground/70 hover:text-foreground hover:bg-accent/50"
              }`}
            >
              <Icon className="w-5 h-5" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>

      {/* Bottom Section - Settings & Actions */}
      <div className="p-4 border-t border-border space-y-2">
        {/* New Window Button */}

        {/* Settings Row */}
        <div className="flex items-center space-x-2">
          {isAuthenticated ? (
            <Button
              variant="outline"
              onClick={handleLogout}
              className="flex items-center justify-start space-x-3 px-4 py-3 text-foreground/70 hover:text-foreground border-border/50 hover:border-border"
            >
              <LogOut className="w-5 h-5" />
              <span>{t("navbar.logout")}</span>
            </Button>
          ) : (
            <Button
              variant="outline"
              onClick={() => handleNavigation("/login")}
              className="flex items-center justify-start space-x-3 px-4 py-3 text-foreground/70 hover:text-foreground border-border/50 hover:border-border"
            >
              <LogIn className="w-5 h-5" />
              <span>{t("navbar.login")}</span>
            </Button>
          )}
          <ModeToggle />
          <LanguageSwitcher />
        </div>

        {/* Auth Button */}

        <Button
          variant="outline"
          onClick={handleNewWindow}
          className="w-full flex items-center justify-start space-x-3 px-4 py-3 text-foreground/70 hover:text-foreground border-border/50 hover:border-border"
        >
          <ExternalLink className="w-5 h-5" />
          <span>{t("navbar.newWindow")}</span>
        </Button>
      </div>
    </div>
  );
}
