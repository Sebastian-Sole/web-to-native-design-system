import React, { useState } from "react";
import { View, Text, TextInput } from "react-native";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { useAuthStore } from "@/lib/stores/auth-store";
import { usePostsStore } from "@/lib/stores/posts-store";
import { useTheme } from "@/hooks/use-theme";

export function ComposePost() {
  const { user } = useAuthStore();
  const { addPost } = usePostsStore();
  const theme = useTheme();
  const [content, setContent] = useState("");

  if (!user) return null;

  const handleSubmit = () => {
    if (!content.trim()) return;
    addPost({
      id: String(Date.now()),
      author: user,
      content: content.trim(),
      createdAt: new Date().toISOString(),
      likesCount: 0,
      retweetsCount: 0,
      repliesCount: 0,
      isLiked: false,
      isRetweeted: false,
    });
    setContent("");
  };

  return (
    <View className="flex-row gap-3 border-b border-border px-4 py-3">
      <Avatar alt={user.displayName} className="h-10 w-10">
        <AvatarImage source={{ uri: user.avatar }} />
        <AvatarFallback>
          <Text className="text-sm font-semibold text-foreground">
            {user.displayName[0]}
          </Text>
        </AvatarFallback>
      </Avatar>

      <View className="flex-1">
        <TextInput
          value={content}
          onChangeText={setContent}
          placeholder="What's happening?"
          placeholderTextColor={theme.mutedForeground}
          multiline
          numberOfLines={3}
          className="min-h-[60px] bg-transparent text-lg text-foreground"
          style={{ textAlignVertical: "top" }}
        />
        <View className="flex-row justify-end border-t border-border pt-3">
          <Button
            onPress={handleSubmit}
            disabled={!content.trim()}
          >
            Post
          </Button>
        </View>
      </View>
    </View>
  );
}
