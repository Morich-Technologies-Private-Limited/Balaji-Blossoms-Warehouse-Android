import { router } from "expo-router";
import { useEffect } from "react";
import { ActivityIndicator, View } from "react-native";

import { SUPERVISOR_HOME } from "../components/auth/Login";
import { COLORS } from "../constants/colors";
import { isLoggedIn } from "../utility/secureStorage";

// Entry: resume a live session, otherwise go to login.
export default function Index() {
  useEffect(() => {
    isLoggedIn()
      .then((loggedIn) =>
        router.replace(loggedIn ? SUPERVISOR_HOME : "/auth/Login"),
      )
      .catch(() => router.replace("/auth/Login"));
  }, []);

  return (
    <View
      style={{
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        backgroundColor: COLORS.bgPhone,
      }}
    >
      <ActivityIndicator size="large" color={COLORS.navy} />
    </View>
  );
}
