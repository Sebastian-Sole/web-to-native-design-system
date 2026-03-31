import React, { useEffect } from "react";
import { FlatList, View } from "react-native";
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
    <FlatList
      data={posts}
      keyExtractor={(item) => item.id}
      renderItem={({ item }) => <PostCard post={item} />}
      ListHeaderComponent={<ComposePost />}
      className="flex-1 bg-background"
      contentContainerClassName="pb-20"
    />
  );
}
