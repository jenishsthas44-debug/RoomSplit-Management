import { useCallback, useEffect, useState } from "react";
import { AuthContext } from "./useAuth";
import { clearAuthToken, setAuthToken } from "../services/api";
import {
  getCurrentSession,
  loginUser,
  logoutUser,
  registerUser,
  updateProfile,
} from "../services/authService";

export default function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);

  const refreshAuth = useCallback(async () => {
    try {
      const data = await getCurrentSession();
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
    getCurrentSession()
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
      const data = await loginUser(credentials);
      if (data.token) {
        setAuthToken(data.token);
      }
      setUser(data.user ?? null);
      await refreshAuth();
      return data;
    },
    [refreshAuth],
  );

  const register = useCallback(async (formData) => {
    return registerUser(formData);
  }, []);

  const saveProfile = useCallback(async (formData) => {
    const data = await updateProfile(formData);
    setUser(data.user ?? null);
    return data;
  }, []);

  const logout = useCallback(async () => {
    try {
      await logoutUser();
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
        saveProfile,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
