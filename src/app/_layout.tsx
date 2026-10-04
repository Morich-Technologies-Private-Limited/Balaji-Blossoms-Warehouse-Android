import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";

import AnimatedSplash from "@/components/animated-splash";

export default function RootLayout() {
  return (
    <AnimatedSplash>
      <StatusBar style="dark" />
      <Stack screenOptions={{ headerShown: false }} />
    </AnimatedSplash>
  );
}
