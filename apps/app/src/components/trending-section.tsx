import React from "react";
import { View, Text, Pressable } from "react-native";
import { trendingTopics } from "@/lib/dummy-data";

export function TrendingSection() {
  return (
    <View className="rounded-2xl bg-muted/50 p-4">
      <Text className="mb-3 text-lg font-bold text-foreground">Trending</Text>
      {trendingTopics.map((topic) => (
        <Pressable
          key={topic.topic}
          className="rounded-lg px-2 py-2 active:bg-accent"
        >
          <Text className="text-sm font-semibold text-foreground">
            {topic.topic}
          </Text>
          <Text className="text-xs text-muted-foreground">
            {topic.posts} posts
          </Text>
        </Pressable>
      ))}
    </View>
  );
}
