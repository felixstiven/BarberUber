import { useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '../lib/api';
import { registerSchema, loginSchema, type RegisterInput, type LoginInput, type TokenResponse, type User } from '../schemas/auth';
import { useAuthContext } from '../context/AuthContext';

const AUTH_KEYS = {
  user: ['auth', 'user'] as const,
};

export function useAuth() {
  const { user, token, isAuthenticated, isLoading } = useAuthContext();
  return { user, token, isAuthenticated, isLoading };
}

export function useLogin() {
  const queryClient = useQueryClient();
  const { login: setAuth } = useAuthContext();

  return useMutation({
    mutationFn: async (data: LoginInput) => {
      const validated = loginSchema.parse(data);
      return apiClient<TokenResponse>('/auth/login', {
        method: 'POST',
        body: JSON.stringify(validated),
      });
    },
    onSuccess: (data) => {
      setAuth(data.access_token, data.refresh_token, data.user);
      queryClient.invalidateQueries({ queryKey: AUTH_KEYS.user });
    },
  });
}

export function useRegister() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: RegisterInput) => {
      const validated = registerSchema.parse(data);
      return apiClient<User>('/auth/register', {
        method: 'POST',
        body: JSON.stringify(validated),
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: AUTH_KEYS.user });
    },
  });
}

export function useLogout() {
  const queryClient = useQueryClient();
  const { logout: clearAuth } = useAuthContext();

  return useMutation({
    mutationFn: async (refreshToken: string) => {
      return apiClient('/auth/logout', {
        method: 'POST',
        body: JSON.stringify({ refresh_token: refreshToken }),
      });
    },
    onSuccess: () => {
      clearAuth();
      queryClient.clear();
    },
  });
}

export function useUpgradeToBarber() {
  const queryClient = useQueryClient();
  const { login: setAuth } = useAuthContext();

  return useMutation({
    mutationFn: async () => {
      const newUser = await apiClient<User>('/auth/upgrade-to-barber', {
        method: 'POST',
      });
      return newUser;
    },
    onSuccess: (user) => {
      const currentToken = localStorage.getItem('access_token');
      const refreshToken = localStorage.getItem('refresh_token');
      if (currentToken && refreshToken) {
        setAuth(currentToken, refreshToken, user);
      }
      queryClient.invalidateQueries({ queryKey: AUTH_KEYS.user });
    },
  });
}

export function useRefreshToken() {
  const { login: setAuth } = useAuthContext();

  return useMutation({
    mutationFn: async (refreshToken: string) => {
      return apiClient<TokenResponse>('/auth/refresh', {
        method: 'POST',
        body: JSON.stringify({ refresh_token: refreshToken }),
      });
    },
    onSuccess: (data) => {
      setAuth(data.access_token, data.refresh_token, data.user);
    },
  });
}

export { AUTH_KEYS };