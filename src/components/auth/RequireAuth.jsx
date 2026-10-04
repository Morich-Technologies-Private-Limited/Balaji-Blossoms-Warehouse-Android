import { Redirect } from "expo-router";
import { ActivityIndicator, View } from "react-native";
import { COLORS } from "../../constants/colors";
import useAuthCheck from "../../hooks/useAuthCheck";

export default function RequireAuth({ children }) {
  const status = useAuthCheck();

  if (status === "checking") {
    return (
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
        <ActivityIndicator color={COLORS.navy} />
      </View>
    );
  }

  if (status === "out") return <Redirect href="/auth/Login" />;

  return children;
}
