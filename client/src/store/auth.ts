import { create } from "zustand";
import type { User } from "@/types/api";

type AuthState = {
  user?: User;
  hydrated: boolean;
  setUser: (user?: User) => void;
  setHydrated: (hydrated: boolean) => void;
};

export const useAuth = create<AuthState>((set) => ({
  hydrated: false,
  setUser: (user) => set({ user }),
  setHydrated: (hydrated) => set({ hydrated }),
}));
