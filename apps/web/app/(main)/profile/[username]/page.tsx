"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { RiArrowLeftLine } from "@remixicon/react";
import Link from "next/link";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@workspace/ui/components/tabs";
import { ProfileHeader } from "@/components/profile-header";
import { PostCard } from "@/components/post-card";
import { usePostsStore } from "@/lib/stores/posts-store";
import { useUsersStore } from "@/lib/stores/users-store";
import { useAuthStore } from "@/lib/stores/auth-store";
import {
  posts as dummyPosts,
  users as dummyUsers,
} from "@/lib/dummy-data";
import type { User } from "@/lib/types";

export default function ProfilePage() {
  const { username } = useParams<{ username: string }>();
  const { posts, setPosts } = usePostsStore();
  const { users, setUsers } = useUsersStore();
  const { user: currentUser } = useAuthStore();
  const [profileUser, setProfileUser] = useState<User | null>(null);

  useEffect(() => {
    if (posts.length === 0) setPosts(dummyPosts);
    if (users.length === 0) setUsers(dummyUsers);
  }, []);

  useEffect(() => {
    if (username === "me" || username === currentUser?.username) {
      setProfileUser(currentUser);
    } else {
      const found = users.find((u) => u.username === username);
      setProfileUser(found ?? null);
    }
  }, [username, users, currentUser]);

  if (!profileUser) {
    return (
      <div className="flex w-full items-center justify-center py-20">
        <p className="text-muted-foreground">User not found</p>
      </div>
    );
  }

  const userPosts = posts.filter(
    (p) => p.author.username === profileUser.username,
  );
  const likedPosts = posts.filter((p) => p.isLiked);

  return (
    <div className="w-full">
      <div className="sticky top-0 z-10 flex items-center gap-6 border-b border-border bg-background/80 px-4 py-2 backdrop-blur-md">
        <Link
          href="/"
          className="rounded-full p-2 transition-colors hover:bg-accent"
        >
          <RiArrowLeftLine className="h-5 w-5" />
        </Link>
        <div>
          <h1 className="text-lg font-bold">{profileUser.displayName}</h1>
          <p className="text-xs text-muted-foreground">
            {userPosts.length} posts
          </p>
        </div>
      </div>

      <ProfileHeader user={profileUser} />

      <Tabs defaultValue="posts" className="mt-4">
        <TabsList className="w-full justify-start rounded-none border-b border-border bg-transparent px-0">
          <TabsTrigger
            value="posts"
            className="flex-1 rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent"
          >
            Posts
          </TabsTrigger>
          <TabsTrigger
            value="likes"
            className="flex-1 rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent"
          >
            Likes
          </TabsTrigger>
        </TabsList>

        <TabsContent value="posts" className="mt-0">
          {userPosts.length === 0 ? (
            <p className="py-10 text-center text-muted-foreground">
              No posts yet
            </p>
          ) : (
            userPosts.map((post) => <PostCard key={post.id} post={post} />)
          )}
        </TabsContent>

        <TabsContent value="likes" className="mt-0">
          {likedPosts.length === 0 ? (
            <p className="py-10 text-center text-muted-foreground">
              No liked posts yet
            </p>
          ) : (
            likedPosts.map((post) => <PostCard key={post.id} post={post} />)
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
