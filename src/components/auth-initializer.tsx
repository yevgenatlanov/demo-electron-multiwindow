"use client";

import { useEffect } from "react";
import { useAuthStore } from "@/store/auth";
import { AppPreloader } from "@/components/ui/preloader";

export function AuthInitializer() {
  const { initializeAuth, isInitialized } = useAuthStore();

  useEffect(() => {
    initializeAuth();
  }, [initializeAuth]);

  // Show app preloader while initializing authentication
  if (!isInitialized) {
    return <AppPreloader isLoading={true} />;
  }

  return null;
}
