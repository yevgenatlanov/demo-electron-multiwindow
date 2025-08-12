export interface AuthState {
  isAuthenticated: boolean;
  isInitialized: boolean;
  user: { username: string } | null;
  login: (username: string, password: string) => boolean;
  logout: () => void;
  initializeAuth: () => void;
}

export interface User {
  id: string;
  name: string;
  email: string;
  created_at: string;
  status: "active" | "inactive";
  role: string;
}
