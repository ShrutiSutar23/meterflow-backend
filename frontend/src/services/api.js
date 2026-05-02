// frontend/src/services/api.js
/**
 * API Service Layer
 * ==================
 * Centralizes all HTTP calls to the backend.
 * 
 * Why a service layer?
 *   - One place to change the base URL (dev vs production)
 *   - Auto-attach JWT token to every request
 *   - Auto-refresh token when expired (401 handling)
 *   - Consistent error handling across the app
 * 
 * Real-world: Axios interceptors are the industry standard for this.
 * Used at companies like Airbnb, Netflix, Stripe's dashboard.
 */

import axios from "axios";

const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:8000/api/v1";

// ── Create Axios instance with defaults ────────────────────────────────────
const api = axios.create({
  baseURL: BASE_URL,
  timeout: 15000,           // 15 second timeout
  headers: {
    "Content-Type": "application/json",
  },
});

// ── Request Interceptor: Attach JWT token ──────────────────────────────────
// Runs before EVERY request is sent
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("access_token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// ── Response Interceptor: Handle 401 + Token Refresh ─────────────────────
// Runs after EVERY response is received
api.interceptors.response.use(
  (response) => response,  // Pass through successful responses
  async (error) => {
    const originalRequest = error.config;

    // If 401 and we haven't already tried to refresh
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;  // Prevent infinite retry loop

      try {
        const refreshToken = localStorage.getItem("refresh_token");
        if (!refreshToken) {
          // No refresh token — force logout
          _handleLogout();
          return Promise.reject(error);
        }

        // Try to get a new access token
        const response = await axios.post(`${BASE_URL}/auth/refresh`, {
          refresh_token: refreshToken,
        });

        const { access_token, refresh_token } = response.data;
        localStorage.setItem("access_token", access_token);
        localStorage.setItem("refresh_token", refresh_token);

        // Retry the original request with new token
        originalRequest.headers.Authorization = `Bearer ${access_token}`;
        return api(originalRequest);
      } catch {
        // Refresh failed — session expired, logout
        _handleLogout();
        return Promise.reject(error);
      }
    }

    return Promise.reject(error);
  }
);

function _handleLogout() {
  localStorage.removeItem("access_token");
  localStorage.removeItem("refresh_token");
  window.location.href = "/login";
}

// ═══════════════════════════════════════════════════════════════════════════
// AUTH APIs
// ═══════════════════════════════════════════════════════════════════════════

export const authAPI = {
  signup: (data) => api.post("/auth/signup", data),
  login: async (email, password) => {
    const res = await api.post("/auth/login", { email, password });
    // Save tokens immediately after login
    localStorage.setItem("access_token", res.data.access_token);
    localStorage.setItem("refresh_token", res.data.refresh_token);
    return res.data;
  },
  logout: async () => {
    try { await api.post("/auth/logout"); } catch {}
    localStorage.removeItem("access_token");
    localStorage.removeItem("refresh_token");
  },
  getMe: () => api.get("/auth/me"),
};

// ═══════════════════════════════════════════════════════════════════════════
// API KEY APIs
// ═══════════════════════════════════════════════════════════════════════════

export const keyAPI = {
  list: () => api.get("/keys/"),
  create: (data) => api.post("/keys/", data),
  revoke: (keyId) => api.delete(`/keys/${keyId}`),
};

// ═══════════════════════════════════════════════════════════════════════════
// BILLING APIs
// ═══════════════════════════════════════════════════════════════════════════

export const billingAPI = {
  getSummary: () => api.get("/billing/summary"),
  getInvoices: () => api.get("/billing/invoices"),
  getPlans: () => api.get("/billing/plans"),
  simulateBill: (requests, plan) =>
    api.post(`/billing/simulate?requests=${requests}&plan=${plan}`),
};

// ═══════════════════════════════════════════════════════════════════════════
// ANALYTICS APIs
// ═══════════════════════════════════════════════════════════════════════════

export const analyticsAPI = {
  getDashboard: () => api.get("/analytics/dashboard"),
  getVolume: (days = 30, granularity = "day") =>
    api.get(`/analytics/volume?days=${days}&granularity=${granularity}`),
  getLatency: (hours = 24) => api.get(`/analytics/latency?hours=${hours}`),
  getErrors: (days = 7) => api.get(`/analytics/errors?days=${days}`),
  getEndpoints: (days = 7) => api.get(`/analytics/endpoints?days=${days}`),
};

// ═══════════════════════════════════════════════════════════════════════════
// LOGS APIs
// ═══════════════════════════════════════════════════════════════════════════

export const logsAPI = {
  list: (params = {}) => api.get("/logs", { params }),
  getDetail: (requestId) => api.get(`/logs/${requestId}`),
};

export default api;
