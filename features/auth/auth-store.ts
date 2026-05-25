"use client";

import { create } from "zustand";
import { tokenStore } from "@/lib/auth/token-store";
import type { User } from "@/lib/api/types";

type AuthState = {
  user: User | null;
  token: string | null;
  setSession: (token: string, user?: User | null) => void;
  setUser: (user: User | null) => void;
  logout: () => void;
};

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  token: tokenStore.get(),
  setSession: (token, user) => {
    tokenStore.set(token);
    set({ token, user: user ?? null });
  },
  setUser: (user) => set({ user }),
  logout: () => {
    tokenStore.clear();
    set({ token: null, user: null });
  },
}));
