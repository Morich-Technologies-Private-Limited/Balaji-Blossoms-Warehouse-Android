import { StyleSheet } from "react-native";
import { COLORS } from "../../constants/colors";

export const styles = StyleSheet.create({
  wrap: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 56,
    paddingHorizontal: 24,
    gap: 10,
  },
  text: {
    fontSize: 15,
    color: COLORS.placeholder,
    textAlign: "center",
  },
});
