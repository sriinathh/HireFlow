import { create } from "zustand";
import { persist } from "zustand/middleware";
import api from "../lib/api";
import type { User, UserRole } from "../types";

const DEMO_CREDENTIALS: Record<UserRole, { email: string; password: string }> = {
  candidate: { email: "alex.rivera@hireflow.io", password: "Demo1234!" },
  recruiter: { email: "elena.vance@hireflow.io", password: "Demo1234!" },
  admin: { email: "admin@hireflow.io", password: "Demo1234!" },
};

interface AuthState {
  user: User | null;
  accessToken: string | null;
  refreshToken: string | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<User>;
  loginDemoRole: (role: UserRole) => Promise<User>;
  register: (payload: {
    email: string;
    password: string;
    first_name: string;
    last_name?: string;
    role: "candidate" | "recruiter";
    headline?: string;
    company_name?: string;
  }) => Promise<User>;
  fetchMe: () => Promise<void>;
  updateMe: (payload: Record<string, unknown>) => Promise<User>;
  logout: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      accessToken: null,
      refreshToken: null,
      isLoading: false,

      login: async (email, password) => {
        set({ isLoading: true });
        try {
          const { data } = await api.post("/auth/login/", { email, password });
          set({
            user: data.user,
            accessToken: data.access,
            refreshToken: data.refresh,
            isLoading: false,
          });
          return data.user as User;
        } catch (err) {
          set({ isLoading: false });
          throw err;
        }
      },

      loginDemoRole: async (role) => {
        const creds = DEMO_CREDENTIALS[role];
        return get().login(creds.email, creds.password);
      },

      register: async (payload) => {
        set({ isLoading: true });
        try {
          const { data } = await api.post("/auth/register/", payload);
          set({
            user: data.user,
            accessToken: data.access,
            refreshToken: data.refresh,
            isLoading: false,
          });
          return data.user as User;
        } catch (err) {
          set({ isLoading: false });
          throw err;
        }
      },

      fetchMe: async () => {
        if (!get().accessToken) return;
        try {
          const { data } = await api.get("/auth/me/");
          set({ user: data });
        } catch {
          // Handled by interceptor if token expired
        }
      },

      updateMe: async (payload) => {
        const { data } = await api.patch("/auth/me/", payload);
        set({ user: data });
        return data as User;
      },

      logout: () => {
        if (get().accessToken) {
          api.post("/auth/logout/").catch(() => {});
        }
        set({ user: null, accessToken: null, refreshToken: null });
      },
    }),
    {
      name: "hireflow-auth-v1",
      partialize: (state) => ({
        user: state.user,
        accessToken: state.accessToken,
        refreshToken: state.refreshToken,
      }),
    }
  )
);
