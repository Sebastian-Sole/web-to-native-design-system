"use client";

import { create } from "zustand";
import type { User } from "../types";

interface UsersState {
  users: User[];
  setUsers: (users: User[]) => void;
  toggleFollow: (userId: string) => void;
}

export const useUsersStore = create<UsersState>((set) => ({
  users: [],
  setUsers: (users) => set({ users }),
  toggleFollow: (userId) =>
    set((state) => ({
      users: state.users.map((user) =>
        user.id === userId
          ? {
              ...user,
              isFollowing: !user.isFollowing,
              followersCount: user.isFollowing
                ? user.followersCount - 1
                : user.followersCount + 1,
            }
          : user,
      ),
    })),
}));
