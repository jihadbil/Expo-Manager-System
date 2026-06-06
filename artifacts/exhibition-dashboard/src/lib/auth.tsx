import React, { createContext, useContext, useState, useEffect } from "react";
import { setAuthTokenGetter, setBaseUrl } from "@workspace/api-client-react";

interface AuthContextType {
  token: string | null;
  login: (token: string, refresh: string) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType>({
  token: null,
  login: () => {},
  logout: () => {},
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [token, setToken] = useState<string | null>(localStorage.getItem("expo_token"));

  useEffect(() => {
    if (import.meta.env.DEV) {
      setBaseUrl("");
    } else {
      const storedBaseUrl = localStorage.getItem("api_base_url") || "https://localhost:7144";
      setBaseUrl(storedBaseUrl);
    }
    setAuthTokenGetter(() => localStorage.getItem("expo_token"));
  }, []);

  const login = (newToken: string, refresh: string) => {
    localStorage.setItem("expo_token", newToken);
    localStorage.setItem("expo_refresh_token", refresh);
    setToken(newToken);
  };

  const logout = () => {
    localStorage.removeItem("expo_token");
    localStorage.removeItem("expo_refresh_token");
    setToken(null);
  };

  return (
    <AuthContext.Provider value={{ token, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
