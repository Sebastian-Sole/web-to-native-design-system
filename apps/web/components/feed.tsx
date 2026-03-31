"use client";

import { useEffect } from "react";
import { usePostsStore } from "@/lib/stores/posts-store";
import { useUsersStore } from "@/lib/stores/users-store";
import { PostCard } from "./post-card";
import { ComposePost } from "./compose-post";
import { posts as dummyPosts, users as dummyUsers } from "@/lib/dummy-data";

export function Feed() {
  const { posts, setPosts } = usePostsStore();
  const { setUsers } = useUsersStore();

  useEffect(() => {
    if (posts.length === 0) {
      setPosts(dummyPosts);
    }
    setUsers(dummyUsers);
  }, []);

  return (
    <div>
      <ComposePost />
      {posts.map((post) => (
        <PostCard key={post.id} post={post} />
      ))}
    </div>
  );
}
