import "@/global.css";

import { Stack } from "expo-router";
import React from "react";
import { useColorScheme, StatusBar } from "react-native";

export default function RootLayout() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";

  return (
    <>
      <StatusBar barStyle={isDark ? "light-content" : "dark-content"} />
      <Stack
        screenOptions={{
          headerShown: false,
        }}
      >
        <Stack.Screen name="(tabs)" />
        <Stack.Screen
          name="profile/[username]"
          options={{ headerShown: false }}
        />
      </Stack>
    </>
  );
}
