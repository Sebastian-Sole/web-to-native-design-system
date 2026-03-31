"use client";

import { useEffect } from "react";
import { Input } from "@workspace/ui/components/input";
import { RiSearchLine } from "@remixicon/react";
import { usePostsStore } from "@/lib/stores/posts-store";
import { useUsersStore } from "@/lib/stores/users-store";
import { PostCard } from "@/components/post-card";
import { posts as dummyPosts, users as dummyUsers, trendingTopics } from "@/lib/dummy-data";

export default function ExplorePage() {
  const { posts, setPosts } = usePostsStore();
  const { setUsers } = useUsersStore();

  useEffect(() => {
    if (posts.length === 0) {
      setPosts(dummyPosts);
    }
    setUsers(dummyUsers);
  }, []);

  return (
    <div className="w-full">
      <div className="sticky top-0 z-10 border-b border-border bg-background/80 px-4 py-3 backdrop-blur-md">
        <div className="relative">
          <RiSearchLine className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search"
            className="rounded-full bg-accent pl-10"
          />
        </div>
      </div>

      <div className="border-b border-border p-4">
        <h2 className="mb-4 text-xl font-bold">Trending</h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {trendingTopics.map((topic) => (
            <div
              key={topic.topic}
              className="cursor-pointer rounded-xl border border-border p-4 transition-colors hover:bg-accent/50"
            >
              <p className="font-bold">{topic.topic}</p>
              <p className="text-sm text-muted-foreground">
                {topic.posts} posts
              </p>
            </div>
          ))}
        </div>
      </div>

      <div>
        <h2 className="px-4 py-3 text-lg font-bold">Latest posts</h2>
        {posts.map((post) => (
          <PostCard key={post.id} post={post} />
        ))}
      </div>
    </div>
  );
}
