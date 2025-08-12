"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ModeToggle } from "./mode-toggle";
import { Button } from "./ui/button";
import {
  Menu,
  X,
  Home,
  Users,
  BarChart3,
  LogIn,
  LogOut,
  BookOpen,
  ExternalLink,
} from "lucide-react";
import { useAuthStore } from "@/store/auth";
import { LanguageSwitcher } from "./lang-switcher";
import { useI18n } from "@/lib/i18n";

export default function UniversalNavbar() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const pathname = usePathname();
  const router = useRouter();
  const { isAuthenticated, logout } = useAuthStore();
  const { t } = useI18n();

  const handleLogout = () => {
    logout();
    router.push("/login");
  };

  const handleNewWindow = async () => {
    if (typeof window !== "undefined" && window.electronAPI) {
      try {
        await window.electronAPI.createWindow();
      } catch (error) {
        console.error("Failed to create new window:", error);
      }
    } else {
      // Fallback for web mode - open in new tab
      window.open(window.location.href, "_blank");
    }
  };

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen);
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
    <nav className="fixed top-0 left-0 right-0 z-50 bg-background/98 backdrop-blur-md supports-[backdrop-filter]:bg-background/80 border-b border-border/50 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo/Brand */}
          <div className="flex items-center">
            <Link
              href="/"
              className="flex items-center space-x-2 hover:opacity-80 transition-opacity"
            >
              <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center shadow-sm">
                <span className="text-primary-foreground font-bold text-sm">
                  PA
                </span>
              </div>
              <span className="font-semibold text-lg text-foreground">
                {t("navbar.appTitle")}
              </span>
            </Link>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-2">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center space-x-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 relative ${
                    isActive
                      ? "bg-primary text-primary-foreground shadow-md hover:bg-primary/90"
                      : "text-foreground/70 hover:text-foreground hover:bg-accent/50"
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </div>

          {/* Right side buttons */}
          <div className="hidden md:flex items-center space-x-3">
            <Button
              variant="outline"
              onClick={handleNewWindow}
              className="flex items-center text-foreground/80 hover:text-foreground border-border/50 hover:border-border"
              title="Open new window"
            >
              <ExternalLink className="w-4 h-4" />
              <span className="hidden  lg:inline lg:ml-2">
                {t("navbar.newWindow")}
              </span>
            </Button>

            <ModeToggle />
            <LanguageSwitcher />

            {isAuthenticated ? (
              <Button
                variant="outline"
                onClick={handleLogout}
                className="flex items-center text-foreground/80 hover:text-foreground border-border/50 hover:border-border"
              >
                <LogOut className="w-4 h-4" />
                <span className="hidden  lg:inline lg:ml-2">
                  {t("navbar.logout")}
                </span>
              </Button>
            ) : (
              <Link href="/login">
                <Button
                  variant="outline"
                  className="flex items-center text-foreground/80 hover:text-foreground border-border/50 hover:border-border"
                >
                  <LogIn className="w-4 h-4" />
                  <span className="hidden  lg:inline lg:ml-2">
                    {t("navbar.login")}
                  </span>
                </Button>
              </Link>
            )}
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden flex items-center space-x-2">
            <ModeToggle />
            <LanguageSwitcher />
            <Button
              variant="outline"
              size="icon"
              onClick={toggleMobileMenu}
              className="text-foreground/70 hover:text-foreground border-border/50 hover:border-border"
              aria-expanded="false"
            >
              <span className="sr-only">Open main menu</span>
              {isMobileMenuOpen ? (
                <X className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Menu className="h-4 w-4" aria-hidden="true" />
              )}
            </Button>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      {isMobileMenuOpen && (
        <div className="md:hidden border-t border-border/50">
          <div className="px-4 pt-3 pb-4 space-y-2 bg-background/98 backdrop-blur-md">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center space-x-3 px-4 py-3 rounded-lg text-base font-medium transition-all duration-200 ${
                    isActive
                      ? "bg-primary text-primary-foreground shadow-sm"
                      : "text-foreground/70 hover:text-foreground hover:bg-accent/50"
                  }`}
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  <Icon className="w-5 h-5" />
                  <span>{item.label}</span>
                </Link>
              );
            })}

            <div className="pt-2 mt-3 border-t border-border/50 space-y-2">
              <button
                onClick={() => {
                  handleNewWindow();
                  setIsMobileMenuOpen(false);
                }}
                className="flex items-center space-x-3 px-4 py-3 rounded-lg text-base font-medium text-foreground/70 hover:text-foreground hover:bg-accent/50 w-full text-left transition-colors"
              >
                <ExternalLink className="w-5 h-5" />
                <span>{t("navbar.newWindow")}</span>
              </button>

              {isAuthenticated ? (
                <button
                  onClick={() => {
                    handleLogout();
                    setIsMobileMenuOpen(false);
                  }}
                  className="flex items-center space-x-3 px-4 py-3 rounded-lg text-base font-medium text-foreground/70 hover:text-foreground hover:bg-accent/50 w-full text-left transition-colors"
                >
                  <LogOut className="w-5 h-5" />
                  <span>{t("navbar.logout")}</span>
                </button>
              ) : (
                <Link
                  href="/login"
                  className="flex items-center space-x-3 px-4 py-3 rounded-lg text-base font-medium text-foreground/70 hover:text-foreground hover:bg-accent/50 transition-colors"
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  <LogIn className="w-5 h-5" />
                  <span>{t("navbar.login")}</span>
                </Link>
              )}
            </div>
          </div>
        </div>
      )}
    </nav>
  );
}
