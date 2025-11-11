import axios, { AxiosError, InternalAxiosRequestConfig } from "axios";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001/api/v1";

// Create axios instance
export const apiClient = axios.create({
  baseURL: API_URL,
  headers: {
    "Content-Type": "application/json",
  },
  withCredentials: true,
});

// Token refresh flag to prevent multiple refresh requests
let isRefreshing = false;
let failedQueue: Array<{
  resolve: (value?: unknown) => void;
  reject: (reason?: unknown) => void;
}> = [];

const processQueue = (error: Error | null = null) => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve();
    }
  });

  failedQueue = [];
};

// Request interceptor to add auth token
apiClient.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    // Check if we're in the browser environment (not SSR)
    if (typeof window !== "undefined") {
      const token = localStorage.getItem("accessToken");

      if (token && config.headers) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }

    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle token refresh and errors
apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as InternalAxiosRequestConfig & {
      _retry?: boolean;
    };

    // Handle 404 errors with user-friendly messages
    if (error.response?.status === 404) {
      const customError = new Error(
        error.response?.data
          ? (error.response.data as any).message || "The requested resource was not found"
          : "The requested resource was not found"
      );
      return Promise.reject(customError);
    }

    // If error is 401 and we haven't retried yet
    if (error.response?.status === 401 && !originalRequest._retry) {
      // Only handle token refresh in browser environment
      if (typeof window === "undefined") {
        return Promise.reject(error);
      }

      if (isRefreshing) {
        // If already refreshing, queue this request
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        })
          .then(() => {
            return apiClient(originalRequest);
          })
          .catch((err) => {
            return Promise.reject(err);
          });
      }

      originalRequest._retry = true;
      isRefreshing = true;

      const refreshToken = localStorage.getItem("refreshToken");

      if (!refreshToken) {
        // No refresh token, redirect to login
        localStorage.removeItem("accessToken");
        localStorage.removeItem("refreshToken");
        window.location.href = "/auth/login";
        return Promise.reject(error);
      }

      try {
        // Attempt to refresh the token
        const response = await axios.post(`${API_URL}/auth/refresh`, {
          refreshToken,
        });

        const { accessToken, refreshToken: newRefreshToken } =
          response.data.data;

        // Store new tokens
        localStorage.setItem("accessToken", accessToken);
        if (newRefreshToken) {
          localStorage.setItem("refreshToken", newRefreshToken);
        }

        // Update authorization header
        if (originalRequest.headers) {
          originalRequest.headers.Authorization = `Bearer ${accessToken}`;
        }

        processQueue(null);
        isRefreshing = false;

        // Retry original request
        return apiClient(originalRequest);
      } catch (refreshError) {
        processQueue(new Error("Token refresh failed"));
        isRefreshing = false;

        // Refresh failed, clear tokens and redirect to login
        localStorage.removeItem("accessToken");
        localStorage.removeItem("refreshToken");
        window.location.href = "/auth/login";

        return Promise.reject(refreshError);
      }
    }

    // Handle other error codes with user-friendly messages
    if (error.response?.status === 400) {
      const customError = new Error(
        (error.response.data as any)?.message || "Bad request. Please check your input."
      );
      return Promise.reject(customError);
    }

    if (error.response?.status === 403) {
      const customError = new Error(
        "You don't have permission to access this resource."
      );
      return Promise.reject(customError);
    }

    if (error.response?.status === 500) {
      const customError = new Error(
        "Server error. Please try again later."
      );
      return Promise.reject(customError);
    }

    return Promise.reject(error);
  }
);

// API response wrapper type
export interface ApiResponse<T = any> {
  success: boolean;
  data: T;
  message?: string;
}

// Auth API
export const authApi = {
  register: (email: string, password: string) =>
    apiClient.post<ApiResponse<{ user: User; accessToken: string; refreshToken: string }>>(
      "/auth/register",
      { email, password }
    ),

  login: (email: string, password: string) =>
    apiClient.post<ApiResponse<{ user: User; accessToken: string; refreshToken: string }>>(
      "/auth/login",
      { email, password }
    ),

  refresh: (refreshToken: string) =>
    apiClient.post<ApiResponse<{ accessToken: string; refreshToken: string }>>(
      "/auth/refresh",
      { refreshToken }
    ),

  logout: () => {
    if (typeof window !== "undefined") {
      localStorage.removeItem("accessToken");
      localStorage.removeItem("refreshToken");
      window.location.href = "/auth/login";
    }
  },
};

// Users API
export const usersApi = {
  getMe: () => apiClient.get<ApiResponse<User>>("/users/me"),

  updateProfile: (data: Partial<UserProfile>) =>
    apiClient.patch<ApiResponse<User>>("/users/me", data),
};

// Type definitions
export interface User {
  id: string;
  email: string;
  emailVerified: boolean;
  status: string;
  createdAt: string;
  updatedAt: string;
  profile?: UserProfile;
}

export interface UserProfile {
  id: string;
  userId: string;
  firstName?: string;
  lastName?: string;
  phoneNumber?: string;
  dateOfBirth?: string;
  nationality?: string;
  currentCountry?: string;
  educationLevel?: string;
  fieldOfStudy?: string;
  englishProficiency?: string;
  preferredStudyCountries?: string[];
  budgetMin?: number;
  budgetMax?: number;
  preferredIntakeYear?: number;
  preferredIntakeSeason?: string;
  profileCompletionScore?: number;
}
