"use client";

import { useAuthStore } from "@/stores/auth-store";
import { useRouter } from "next/navigation";
import { useCallback } from "react";

export function useAuth() {
  const { user, token, isAuthenticated, setUser, logout: storeLogout } = useAuthStore();
  const router = useRouter();

  const login = useCallback(async (email: string, password: string) => {
    const response = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || "Login failed");
    }

    const result = await response.json();
    setUser(result.data?.user || null, result.data?.token || null);
    return result;
  }, [setUser]);

  const register = useCallback(async (data: {
    fullName: string;
    email: string;
    phone: string;
    password: string;
  }) => {
    const response = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || "Registration failed");
    }

    return response.json();
  }, []);

  const logout = useCallback(async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    storeLogout();
    router.push("/login");
  }, [storeLogout, router]);

  return {
    user,
    token,
    isAuthenticated,
    login,
    register,
    logout,
  };
}
