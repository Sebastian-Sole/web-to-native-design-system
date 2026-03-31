import React from "react";
import { View, Text, Pressable } from "react-native";
import { trendingTopics } from "@/lib/dummy-data";

export function TrendingSection() {
  return (
    <View className="rounded-2xl bg-background-element/50 p-4">
      <Text className="mb-3 text-lg font-bold text-text">Trending</Text>
      {trendingTopics.map((topic) => (
        <Pressable
          key={topic.topic}
          className="rounded-lg px-2 py-2 active:bg-background-selected"
        >
          <Text className="text-sm font-semibold text-text">
            {topic.topic}
          </Text>
          <Text className="text-xs text-text-secondary">
            {topic.posts} posts
          </Text>
        </Pressable>
      ))}
    </View>
  );
}
