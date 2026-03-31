"use client";

import {
  RiMapPinLine,
  RiLinksLine,
  RiCalendar2Line,
} from "@remixicon/react";
import { Avatar, AvatarImage, AvatarFallback } from "@workspace/ui/components/avatar";
import { Button } from "@workspace/ui/components/button";
import type { User } from "@/lib/types";
import { useAuthStore } from "@/lib/stores/auth-store";
import { useUsersStore } from "@/lib/stores/users-store";
import { formatNumber } from "@/lib/utils";

export function ProfileHeader({ user }: { user: User }) {
  const { user: currentUser } = useAuthStore();
  const { toggleFollow } = useUsersStore();
  const isOwnProfile = currentUser?.username === user.username;

  const joinedDate = new Date(user.joinedAt).toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });

  return (
    <div>
      <div className="h-48 bg-gradient-to-r from-primary/30 to-primary/10" />

      <div className="px-4">
        <div className="-mt-16 flex items-end justify-between">
          <Avatar className="h-32 w-32 border-4 border-background">
            <AvatarImage src={user.avatar} />
            <AvatarFallback className="text-4xl">
              {user.displayName[0]}
            </AvatarFallback>
          </Avatar>

          {isOwnProfile ? (
            <Button variant="outline" className="rounded-full font-bold">
              Edit profile
            </Button>
          ) : (
            <Button
              variant={user.isFollowing ? "outline" : "default"}
              className="rounded-full font-bold"
              onClick={() => toggleFollow(user.id)}
            >
              {user.isFollowing ? "Following" : "Follow"}
            </Button>
          )}
        </div>

        <div className="mt-3">
          <h1 className="text-xl font-bold">{user.displayName}</h1>
          <p className="text-muted-foreground">@{user.username}</p>
        </div>

        {user.bio && <p className="mt-3 text-sm">{user.bio}</p>}

        <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground">
          {user.location && (
            <span className="flex items-center gap-1">
              <RiMapPinLine className="h-4 w-4" />
              {user.location}
            </span>
          )}
          {user.website && (
            <span className="flex items-center gap-1">
              <RiLinksLine className="h-4 w-4" />
              <a
                href={user.website}
                target="_blank"
                rel="noopener noreferrer"
                className="text-primary hover:underline"
              >
                {user.website.replace(/^https?:\/\//, "")}
              </a>
            </span>
          )}
          <span className="flex items-center gap-1">
            <RiCalendar2Line className="h-4 w-4" />
            Joined {joinedDate}
          </span>
        </div>

        <div className="mt-3 flex gap-4 text-sm">
          <span>
            <strong>{formatNumber(user.followingCount)}</strong>{" "}
            <span className="text-muted-foreground">Following</span>
          </span>
          <span>
            <strong>{formatNumber(user.followersCount)}</strong>{" "}
            <span className="text-muted-foreground">Followers</span>
          </span>
        </div>
      </div>
    </div>
  );
}
