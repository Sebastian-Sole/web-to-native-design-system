import React, { useEffect } from "react";
import { View, Text, FlatList } from "react-native";
import { ProfileHeader } from "@/components/profile-header";
import { PostCard } from "@/components/post-card";
import { useAuthStore } from "@/lib/stores/auth-store";
import { usePostsStore } from "@/lib/stores/posts-store";
import { useUsersStore } from "@/lib/stores/users-store";
import { posts as dummyPosts, users as dummyUsers } from "@/lib/dummy-data";

export default function ProfileScreen() {
  const { user } = useAuthStore();
  const { posts, setPosts } = usePostsStore();
  const { setUsers } = useUsersStore();

  useEffect(() => {
    if (posts.length === 0) {
      setPosts(dummyPosts);
    }
    setUsers(dummyUsers);
  }, []);

  if (!user) {
    return (
      <View className="flex-1 items-center justify-center bg-background">
        <Text className="text-muted-foreground">Not logged in</Text>
      </View>
    );
  }

  const userPosts = posts.filter((p) => p.author.username === user.username);
  const likedPosts = posts.filter((p) => p.isLiked);

  return (
    <FlatList
      data={userPosts.length > 0 ? userPosts : likedPosts}
      keyExtractor={(item) => item.id}
      renderItem={({ item }) => <PostCard post={item} />}
      ListHeaderComponent={
        <View>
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
