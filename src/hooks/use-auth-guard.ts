"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/store/auth";

interface UseAuthGuardOptions {
  redirectTo?: string;
  requireAuth?: boolean;
}

export function useAuthGuard(options: UseAuthGuardOptions = {}) {
  const { redirectTo = "/login", requireAuth = true } = options;
  const router = useRouter();
  const { isAuthenticated, isInitialized } = useAuthStore();
  const [isChecking, setIsChecking] = useState(true);

  useEffect(() => {
    if (!isInitialized) {
      return; // Still initializing, don't do anything yet
    }

    setIsChecking(false);

    if (requireAuth && !isAuthenticated) {
      router.push(redirectTo);
    } else if (!requireAuth && isAuthenticated) {
      // For login page - redirect authenticated users away
      router.push("/dashboard");
    }
  }, [isAuthenticated, isInitialized, requireAuth, redirectTo, router]);

  return {
    isAuthenticated,
    isInitialized,
    isChecking: isChecking || !isInitialized,
    shouldRender:
      isInitialized && (requireAuth ? isAuthenticated : !isAuthenticated),
  };
}
