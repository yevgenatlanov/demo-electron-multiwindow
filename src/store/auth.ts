import { create } from "zustand";
import { AuthState } from "@/types";

export const useAuthStore = create<AuthState>()((set) => ({
  isAuthenticated: false,
  isInitialized: false,
  user: null,
  login: (username: string, password: string) => {
    // Simple demo authentication
    if (username === "demo" && password === "demo") {
      const authData = {
        isAuthenticated: true,
        isInitialized: true,
        user: { username: "demo" },
      };

      set(authData);

      // Store in localStorage for persistence
      if (typeof window !== "undefined") {
        localStorage.setItem("auth", JSON.stringify(authData));
      }

      return true;
    }
    return false;
  },
  logout: () => {
    set({
      isAuthenticated: false,
      isInitialized: true,
      user: null,
    });

    // Remove from localStorage
    if (typeof window !== "undefined") {
      localStorage.removeItem("auth");
    }
  },
  initializeAuth: () => {
    if (typeof window !== "undefined") {
      const savedAuth = localStorage.getItem("auth");
      if (savedAuth) {
        try {
          const authData = JSON.parse(savedAuth);
          if (authData.isAuthenticated) {
            set({ ...authData, isInitialized: true });
          } else {
            set({ isAuthenticated: false, isInitialized: true, user: null });
          }
        } catch (error) {
          console.error("Error loading auth state:", error);
          localStorage.removeItem("auth");
          set({ isAuthenticated: false, isInitialized: true, user: null });
        }
      } else {
        set({ isAuthenticated: false, isInitialized: true, user: null });
      }
    }
  },
}));

// Cross-window auth synchronization
if (typeof window !== "undefined") {
  // Initialize auth state from localStorage on app start
  const savedAuth = localStorage.getItem("auth");
  if (savedAuth) {
    try {
      const authData = JSON.parse(savedAuth);
      if (authData.isAuthenticated) {
        useAuthStore.setState({ ...authData, isInitialized: true });
      } else {
        useAuthStore.setState({
          isAuthenticated: false,
          isInitialized: true,
          user: null,
        });
      }
    } catch (error) {
      console.error("Error loading auth state:", error);
      localStorage.removeItem("auth");
      useAuthStore.setState({
        isAuthenticated: false,
        isInitialized: true,
        user: null,
      });
    }
  } else {
    useAuthStore.setState({
      isAuthenticated: false,
      isInitialized: true,
      user: null,
    });
  }

  // Listen for auth changes in other windows
  window.addEventListener("storage", (e) => {
    if (e.key === "auth") {
      if (e.newValue) {
        try {
          const authData = JSON.parse(e.newValue);
          useAuthStore.setState({ ...authData, isInitialized: true });
        } catch (error) {
          console.error("Error syncing auth state:", error);
        }
      } else {
        // Auth was removed in another window
        useAuthStore.setState({
          isAuthenticated: false,
          isInitialized: true,
          user: null,
        });
      }
    }
  });
}
