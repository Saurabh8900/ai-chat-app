import { useCallback, useEffect, useState } from "react";
import { API_URL, api } from "../api/client.js";

export function useAuth() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    try {
      const data = await api("/auth/me");
      setUser(data.user);
    } catch {
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  async function logout() {
    await api("/auth/logout", { method: "POST" });
    setUser(null);
  }

  async function login(email, password) {
    const data = await api("/auth/login", {
      method: "POST",
      body: { email, password }
    });
    setUser(data.user);
  }

  async function register(name, email, password) {
    const data = await api("/auth/register", {
      method: "POST",
      body: { name, email, password }
    });
    setUser(data.user);
  }

  async function updateLanguage(language) {
    try {
      const data = await api("/user/language", {
        method: "PATCH",
        body: { language }
      });
      setUser(data.user);
    } catch (err) {
      console.error("Failed to update language:", err);
    }
  }

  function loginWithGoogle() {
    window.location.href = `${API_URL}/api/auth/google`;
  }

  return {
    user,
    setUser,
    loading,
    refresh,
    logout,
    login,
    register,
    loginWithGoogle,
    updateLanguage
  };
}
