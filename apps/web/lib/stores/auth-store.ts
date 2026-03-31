"use client";

import { create } from "zustand";
import type { User } from "../types";

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  login: (user: User) => void;
  logout: () => void;
  updateProfile: (updates: Partial<User>) => void;
}

const defaultUser: User = {
  id: "0",
  username: "me",
  displayName: "Current User",
  avatar: "https://api.dicebear.com/9.x/avataaars/svg?seed=Me",
  bio: "Just vibing on this twitter clone.",
  location: "The Internet",
  website: "",
  joinedAt: "2024-01-01",
  followersCount: 42,
  followingCount: 12,
  isFollowing: false,
};

export const useAuthStore = create<AuthState>((set) => ({
  user: defaultUser,
  isAuthenticated: true,
  login: (user) => set({ user, isAuthenticated: true }),
  logout: () => set({ user: null, isAuthenticated: false }),
  updateProfile: (updates) =>
    set((state) => ({
      user: state.user ? { ...state.user, ...updates } : null,
    })),
}));
