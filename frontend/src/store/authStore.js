// frontend/src/store/authStore.js
/**
 * Global Auth State — Zustand
 * ============================
 * Stores: user profile, isAuthenticated, loading, error
 * Persists: user + isAuthenticated to localStorage (survives page refresh)
 *
 * All auth actions call authAPI from axios.js.
 * The login action uses email+password — authAPI.login handles
 * the URLSearchParams conversion internally.
 */

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { authAPI } from "../services/axios";

// NOTE: This file is in src/store/ so the import path is ../services/axios
// If you see a module not found error, check the relative path.

const useAuthStore = create(
  persist(
    (set, get) => ({

      // ── State ────────────────────────────────────────────────────────────────
      user:            null,
      isAuthenticated: false,
      isLoading:       false,
      error:           null,

      // ── Login ─────────────────────────────────────────────────────────────────
      // email and password are passed directly.
      // authAPI.login() handles the form-encoding internally.
      login: async (email, password) => {
        set({ isLoading: true, error: null });
        try {
          const res = await authAPI.login(email, password);

          const token = res.data.access_token; // adjust if backend differs

    // ✅ CRITICAL FIX
          localStorage.setItem("mf_access_token", token);

          const meRes = await authAPI.getMe();

          set({
            user: meRes.data,
            isAuthenticated: true,
            isLoading: false,
          });

        return { success: true };

      } catch (err) {
        const msg =
          err.response?.data?.detail || "Login failed";

        set({ error: msg, isLoading: false });

        return { success: false, error: msg };
  }
},
      // ── Signup ────────────────────────────────────────────────────────────────
      signup: async (data) => {
        set({ isLoading: true, error: null });
        try {
          await authAPI.signup(data);                    // sends JSON
          // Auto-login after successful signup
          return await get().login(data.email, data.password);
        } catch (err) {
          const detail = err.response?.data?.detail;
          const msg = Array.isArray(detail)
            ? detail.map(d => d.msg).join(", ")
            : detail || "Signup failed. Please try again.";
          set({ error: msg, isLoading: false });
          return { success: false, error: msg };
        }
      },

      // ── Logout ────────────────────────────────────────────────────────────────
      logout: async () => {
        await authAPI.logout();
        set({ user: null, isAuthenticated: false, error: null, isLoading: false });
      },

      // ── Fetch current user (used on app load) ─────────────────────────────────
      fetchMe: async () => {
        const token = localStorage.getItem("token");
        if (!token) {
          set({ user: null, isAuthenticated: false });
          return;
        }
        try {
          const res = await authAPI.getMe();
          set({ user: res.data, isAuthenticated: true });
        } catch {
          set({ user: null, isAuthenticated: false });
        }
      },

      // ── Helpers ───────────────────────────────────────────────────────────────
      clearError: () => set({ error: null }),
    }),
    {
      name: "mf-auth-store",
      // Only persist non-sensitive state. Tokens stay in localStorage separately.
      partialize: (state) => ({
        user:            state.user,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
);

export default useAuthStore;