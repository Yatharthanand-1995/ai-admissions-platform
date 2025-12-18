'use client';

import { useAuthStore } from '@/store/auth-store';

export function useAuth() {
  const { user, token, login, logout, setUser } = useAuthStore();

  return {
    user,
    token,
    isAuthenticated: !!user && !!token,
    login,
    logout,
    setUser,
  };
}
