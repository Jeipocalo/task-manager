import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { api, setAccessToken } from "../api/client";
import type { User } from "../types";

interface AuthResponse {
  user: User;
  accessToken: string;
}

interface AuthContextValue {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  // On mount, try to restore a session using the refresh cookie.
  useEffect(() => {
    (async () => {
      try {
        const { accessToken } = await api<{ accessToken: string }>(
          "/auth/refresh",
          { method: "POST", retry: false }
        );
        setAccessToken(accessToken);
        // Decode the email from the JWT payload (no validation needed client-side).
        const payload = JSON.parse(atob(accessToken.split(".")[1]));
        setUser({ id: payload.sub, email: payload.email });
      } catch {
        setUser(null);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  async function handleAuth(path: string, email: string, password: string) {
    const data = await api<AuthResponse>(path, {
      method: "POST",
      body: JSON.stringify({ email, password }),
      retry: false,
    });
    setAccessToken(data.accessToken);
    setUser(data.user);
  }

  const value: AuthContextValue = {
    user,
    loading,
    login: (email, password) => handleAuth("/auth/login", email, password),
    register: (email, password) => handleAuth("/auth/register", email, password),
    logout: async () => {
      await api<void>("/auth/logout", { method: "POST", retry: false }).catch(
        () => {}
      );
      setAccessToken(null);
      setUser(null);
    },
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
