import React, { useEffect } from "react";
import { View, ScrollView } from "react-native";
import { Input } from "@/components/ui/input";
import { TrendingSection } from "@/components/trending-section";
import { WhoToFollow } from "@/components/who-to-follow";
import { PostCard } from "@/components/post-card";
import { Separator } from "@/components/ui/separator";
import { usePostsStore } from "@/lib/stores/posts-store";
import { useUsersStore } from "@/lib/stores/users-store";
import { posts as dummyPosts, users as dummyUsers } from "@/lib/dummy-data";

export default function ExploreScreen() {
  const { posts, setPosts } = usePostsStore();
  const { setUsers } = useUsersStore();

  useEffect(() => {
    if (posts.length === 0) {
      setPosts(dummyPosts);
    }
    setUsers(dummyUsers);
  }, []);

  return (
    <ScrollView className="flex-1 bg-background">
      <View className="px-4 py-3">
        <Input placeholder="Search" />
      </View>

      <View className="px-4">
        <TrendingSection />
      </View>

      <View className="my-4 px-4">
        <WhoToFollow />
      </View>

      <Separator />

      {posts.map((post) => (
        <PostCard key={post.id} post={post} />
      ))}
    </ScrollView>
  );
}
