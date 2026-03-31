import React from "react";
import { View, Text, Pressable } from "react-native";
import { useRouter } from "expo-router";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { useUsersStore } from "@/lib/stores/users-store";

export function WhoToFollow() {
  const { users, toggleFollow } = useUsersStore();
  const router = useRouter();
  const suggestedUsers = users.filter((u) => !u.isFollowing).slice(0, 3);

  if (suggestedUsers.length === 0) return null;

  return (
    <View className="rounded-2xl bg-muted/50 p-4">
      <Text className="mb-3 text-lg font-bold text-foreground">Who to follow</Text>
      {suggestedUsers.map((user) => (
        <View
          key={user.id}
          className="flex-row items-center gap-3 rounded-lg px-2 py-2"
        >
          <Pressable
            onPress={() =>
              router.push(`/profile/${user.username}` as never)
            }
          >
            <Avatar alt={user.displayName} className="h-10 w-10">
              <AvatarImage source={{ uri: user.avatar }} />
              <AvatarFallback>
                <Text className="text-sm font-semibold text-foreground">
                  {user.displayName[0]}
                </Text>
              </AvatarFallback>
            </Avatar>
          </Pressable>
          <View className="min-w-0 flex-1">
            <Pressable
              onPress={() =>
                router.push(`/profile/${user.username}` as never)
              }
            >
              <Text
                className="text-sm font-bold text-foreground"
                numberOfLines={1}
              >
                {user.displayName}
              </Text>
            </Pressable>
            <Text className="text-sm text-muted-foreground" numberOfLines={1}>
              @{user.username}
            </Text>
          </View>
          <Button
            variant="outline"
            size="sm"
            onPress={() => toggleFollow(user.id)}
          >
            Follow
          </Button>
        </View>
      ))}
    </View>
  );
}
