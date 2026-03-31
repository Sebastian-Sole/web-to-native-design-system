"use client";

import Link from "next/link";
import { Avatar, AvatarImage, AvatarFallback } from "@workspace/ui/components/avatar";
import { Button } from "@workspace/ui/components/button";
import { Input } from "@workspace/ui/components/input";
import { Separator } from "@workspace/ui/components/separator";
import { RiSearchLine } from "@remixicon/react";
import { useUsersStore } from "@/lib/stores/users-store";
import { trendingTopics } from "@/lib/dummy-data";

export function RightSidebar() {
  const { users, toggleFollow } = useUsersStore();
  const suggestedUsers = users.filter((u) => !u.isFollowing).slice(0, 3);

  return (
    <aside className="sticky top-0 hidden h-screen w-[350px] shrink-0 flex-col gap-4 overflow-y-auto py-4 pl-6 lg:flex">
      <div className="relative">
        <RiSearchLine className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder="Search"
          className="rounded-full bg-accent pl-10"
        />
      </div>

      <div className="rounded-2xl bg-accent/50 p-4">
        <h2 className="mb-3 text-lg font-bold">Trending</h2>
        {trendingTopics.map((topic) => (
          <div
            key={topic.topic}
            className="cursor-pointer rounded-lg px-2 py-2 transition-colors hover:bg-accent"
          >
            <p className="text-sm font-semibold">{topic.topic}</p>
            <p className="text-xs text-muted-foreground">
              {topic.posts} posts
            </p>
          </div>
        ))}
      </div>

      {suggestedUsers.length > 0 && (
        <div className="rounded-2xl bg-accent/50 p-4">
          <h2 className="mb-3 text-lg font-bold">Who to follow</h2>
          {suggestedUsers.map((user) => (
            <div
              key={user.id}
              className="flex items-center gap-3 rounded-lg px-2 py-2 transition-colors hover:bg-accent"
            >
              <Link href={`/profile/${user.username}`}>
                <Avatar className="h-10 w-10">
                  <AvatarImage src={user.avatar} />
                  <AvatarFallback>{user.displayName[0]}</AvatarFallback>
                </Avatar>
              </Link>
              <div className="min-w-0 flex-1">
                <Link
                  href={`/profile/${user.username}`}
                  className="block truncate text-sm font-bold hover:underline"
                >
                  {user.displayName}
                </Link>
                <p className="truncate text-sm text-muted-foreground">
                  @{user.username}
                </p>
              </div>
              <Button
                variant="outline"
                size="sm"
                className="shrink-0 rounded-full font-bold"
                onClick={() => toggleFollow(user.id)}
              >
                Follow
              </Button>
            </div>
          ))}
        </div>
      )}

      <Separator />
      <p className="px-2 text-xs text-muted-foreground">
        Twitter Clone - Built with Next.js, shadcn/ui & Zustand
      </p>
    </aside>
  );
}
