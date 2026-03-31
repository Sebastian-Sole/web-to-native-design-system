import React from "react";
import { View, Text, Linking, Pressable } from "react-native";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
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
    <View>
      <View className="h-36 bg-primary/30" />

      <View className="px-4">
        <View className="-mt-14 flex-row items-end justify-between">
          <Avatar alt={user.displayName} className="h-28 w-28 border-4 border-background">
            <AvatarImage source={{ uri: user.avatar }} />
            <AvatarFallback>
              <Text className="text-3xl font-bold text-foreground">
                {user.displayName[0]}
              </Text>
            </AvatarFallback>
          </Avatar>

          {isOwnProfile ? (
            <Button variant="outline">Edit profile</Button>
          ) : (
            <Button
              variant={user.isFollowing ? "outline" : "default"}
              onPress={() => toggleFollow(user.id)}
            >
              {user.isFollowing ? "Following" : "Follow"}
            </Button>
          )}
        </View>

        <View className="mt-3">
          <Text className="text-xl font-bold text-foreground">
            {user.displayName}
          </Text>
          <Text className="text-muted-foreground">@{user.username}</Text>
        </View>

        {user.bio ? (
          <Text className="mt-3 text-sm text-foreground">{user.bio}</Text>
        ) : null}

        <View className="mt-3 flex-row flex-wrap gap-x-4 gap-y-1">
          {user.location ? (
            <Text className="text-sm text-muted-foreground">
              {user.location}
            </Text>
          ) : null}
          {user.website ? (
            <Pressable
              onPress={() => Linking.openURL(user.website)}
            >
              <Text className="text-sm text-primary">
                {user.website.replace(/^https?:\/\//, "")}
              </Text>
            </Pressable>
          ) : null}
          <Text className="text-sm text-muted-foreground">
            Joined {joinedDate}
          </Text>
        </View>

        <View className="mt-3 flex-row gap-4">
          <Text className="text-sm text-foreground">
            <Text className="font-bold">{formatNumber(user.followingCount)}</Text>{" "}
            <Text className="text-muted-foreground">Following</Text>
          </Text>
          <Text className="text-sm text-foreground">
            <Text className="font-bold">{formatNumber(user.followersCount)}</Text>{" "}
            <Text className="text-muted-foreground">Followers</Text>
          </Text>
        </View>
      </View>
    </View>
  );
}
