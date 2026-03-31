import React, { useEffect } from "react";
import { View, Text, FlatList, Pressable } from "react-native";
import { useLocalSearchParams, useRouter, Stack } from "expo-router";
import { ProfileHeader } from "@/components/profile-header";
import { PostCard } from "@/components/post-card";
import { usePostsStore } from "@/lib/stores/posts-store";
import { useUsersStore } from "@/lib/stores/users-store";
import { posts as dummyPosts, users as dummyUsers } from "@/lib/dummy-data";

export default function UserProfileScreen() {
  const { username } = useLocalSearchParams<{ username: string }>();
  const router = useRouter();
  const { posts, setPosts } = usePostsStore();
  const { users, setUsers } = useUsersStore();

  useEffect(() => {
    if (posts.length === 0) {
      setPosts(dummyPosts);
    }
    if (users.length === 0) {
      setUsers(dummyUsers);
    }
  }, []);

  const user = users.find((u) => u.username === username);
  const userPosts = posts.filter((p) => p.author.username === username);

  if (!user) {
    return (
      <View className="flex-1 items-center justify-center bg-background">
        <Stack.Screen options={{ headerShown: true, title: "Profile" }} />
        <Text className="text-muted-foreground">User not found</Text>
      </View>
    );
  }

  return (
    <FlatList
      data={userPosts}
      keyExtractor={(item) => item.id}
      renderItem={({ item }) => <PostCard post={item} />}
      ListHeaderComponent={
        <View>
          <Stack.Screen
            options={{
              headerShown: true,
              title: user.displayName,
              headerBackTitle: "Back",
            }}
          />
          <ProfileHeader user={user} />
          <View className="mt-4 flex-row border-b border-border">
            <View className="flex-1 items-center border-b-2 border-primary py-3">
              <Text className="text-sm font-bold text-foreground">Posts</Text>
            </View>
            <View className="flex-1 items-center py-3">
              <Text className="text-sm text-muted-foreground">Likes</Text>
            </View>
          </View>
        </View>
      }
      ListEmptyComponent={
        <View className="items-center py-10">
          <Text className="text-muted-foreground">No posts yet</Text>
        </View>
      }
      className="flex-1 bg-background"
      contentContainerClassName="pb-20"
    />
  );
}
