import React from "react";
import { View } from "react-native";
import { Feed } from "@/components/feed";

export default function HomeScreen() {
  return (
    <View className="flex-1 bg-background">
      <Feed />
    </View>
  );
}
