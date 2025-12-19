'use client';

import { useAuthStore } from '@/store/auth-store';

export function useAuth() {
  const { user, accessToken, login, logout } = useAuthStore();

  return {
    user,
    token: accessToken,
    isAuthenticated: !!user && !!accessToken,
    login,
    logout,
  };
}
