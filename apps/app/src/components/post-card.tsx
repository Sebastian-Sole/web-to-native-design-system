import React from "react";
import { View, Text, Pressable } from "react-native";
import { useRouter } from "expo-router";
import Feather from "@expo/vector-icons/Feather";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { useTheme } from "@/hooks/use-theme";
import type { Post } from "@/lib/types";
import { usePostsStore } from "@/lib/stores/posts-store";
import { formatRelativeTime, formatNumber, cn } from "@/lib/utils";

export function PostCard({ post }: { post: Post }) {
  const { toggleLike, toggleRetweet } = usePostsStore();
  const router = useRouter();
  const theme = useTheme();

  return (
    <Pressable
      className="flex-row gap-3 border-b border-border px-4 py-3"
      onPress={() => {}}
    >
      <Pressable
        onPress={() =>
          router.push(`/profile/${post.author.username}` as never)
        }
      >
        <Avatar alt={post.author.displayName} className="h-10 w-10">
          <AvatarImage
            source={{ uri: post.author.avatar }}
          />
          <AvatarFallback>
            <Text className="text-sm font-semibold text-foreground">
              {post.author.displayName[0]}
            </Text>
          </AvatarFallback>
        </Avatar>
      </Pressable>

      <View className="min-w-0 flex-1">
        {post.retweetedBy && (
          <Text className="mb-1 text-xs text-muted-foreground">
            {post.retweetedBy.displayName} retweeted
          </Text>
        )}

        <View className="flex-row items-center gap-1">
          <Pressable
            onPress={() =>
              router.push(`/profile/${post.author.username}` as never)
            }
          >
            <Text className="text-sm font-bold text-foreground" numberOfLines={1}>
              {post.author.displayName}
            </Text>
          </Pressable>
          <Text className="text-sm text-muted-foreground" numberOfLines={1}>
            @{post.author.username}
          </Text>
          <Text className="text-muted-foreground">&middot;</Text>
          <Text className="text-sm text-muted-foreground">
            {formatRelativeTime(post.createdAt)}
          </Text>
        </View>

        <Text className="mt-1 text-sm leading-relaxed text-foreground">
          {post.content}
        </Text>

        <View className="mt-2 flex-row justify-between pr-8">
          <ActionButton
            icon="message-circle"
            count={post.repliesCount}
            activeColor="#3b82f6"
            inactiveColor={theme.mutedForeground}
          />
          <ActionButton
            icon="repeat"
            count={post.retweetsCount}
            active={post.isRetweeted}
            activeColor="#22c55e"
            inactiveColor={theme.mutedForeground}
            onPress={() => toggleRetweet(post.id)}
          />
          <ActionButton
            icon={post.isLiked ? "heart" : "heart"}
            count={post.likesCount}
            active={post.isLiked}
            activeColor="#ec4899"
            inactiveColor={theme.mutedForeground}
            onPress={() => toggleLike(post.id)}
            filled={post.isLiked}
          />
          <ActionButton
            icon="share"
            activeColor="#3b82f6"
            inactiveColor={theme.mutedForeground}
          />
        </View>
      </View>
    </Pressable>
  );
}

function ActionButton({
  icon,
  count,
  active,
  activeColor,
  inactiveColor,
  onPress,
  filled,
}: {
  icon: React.ComponentProps<typeof Feather>["name"];
  count?: number;
  active?: boolean;
  activeColor: string;
  inactiveColor: string;
  onPress?: () => void;
  filled?: boolean;
}) {
  const color = active ? activeColor : inactiveColor;

  return (
    <Pressable
      onPress={onPress}
      className="flex-row items-center gap-1 rounded-full p-1"
    >
      <Feather name={icon} size={16} color={color} />
      {count !== undefined && count > 0 && (
        <Text style={{ color, fontSize: 12 }}>
          {formatNumber(count)}
        </Text>
      )}
    </Pressable>
  );
}
