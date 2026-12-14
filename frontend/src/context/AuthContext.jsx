import { useCallback, useEffect, useState } from "react";
import { AuthContext } from "./useAuth";
import {
  apiRequest,
  clearAuthToken,
  setAuthToken,
} from "../utils/api";

export default function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);

  const refreshAuth = useCallback(async () => {
    try {
      const data = await apiRequest("/api/auth/me");
      setUser(data.user ?? null);
      setRooms(Array.isArray(data.rooms) ? data.rooms : []);
      return data;
    } catch {
      clearAuthToken();
      setUser(null);
      setRooms([]);
      return null;
    }
  }, []);

  useEffect(() => {
    let active = true;
    apiRequest("/api/auth/me")
      .then((data) => {
        if (!active) return;
        setUser(data.user ?? null);
        setRooms(Array.isArray(data.rooms) ? data.rooms : []);
      })
      .catch(() => {
        if (!active) return;
        clearAuthToken();
        setUser(null);
        setRooms([]);
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });
    return () => {
      active = false;
    };
  }, []);

  const login = useCallback(
    async (credentials) => {
      const data = await apiRequest("/api/auth/login", {
        method: "POST",
        body: JSON.stringify(credentials),
      });
      if (data.token) {
        setAuthToken(data.token);
      }
      setUser(data.user ?? null);
      await refreshAuth();
      return data;
    },
    [refreshAuth],
  );

  const register = useCallback(async (payload) => {
    return apiRequest("/api/auth/register", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  }, []);

  const logout = useCallback(async () => {
    try {
      await apiRequest("/api/auth/logout", { method: "POST" });
    } finally {
      clearAuthToken();
      setUser(null);
      setRooms([]);
    }
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        rooms,
        loading,
        refreshAuth,
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
