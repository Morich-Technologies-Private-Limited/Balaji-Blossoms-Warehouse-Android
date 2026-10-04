import { StyleSheet } from "react-native";
import { COLORS } from "../../constants/colors";

export function makeStyles({ isTablet, isDesktop }) {
  const isLarge = isTablet || isDesktop;

  const styles = StyleSheet.create({
    wrap: {
      flexDirection: "row",
      alignItems: "center",
      gap: 10,
      height: isLarge ? 50 : 46,
      width: "100%",
      maxWidth: isDesktop ? 420 : undefined,
      paddingHorizontal: 14,
      borderRadius: 12,
      backgroundColor: isLarge ? COLORS.surface : COLORS.inputFill,
      borderWidth: 1,
      borderColor: COLORS.border,
    },
    input: {
      flex: 1,
      height: "100%",
      fontSize: 15,
      color: COLORS.textPrimary,
    },
  });

  styles.iconSize = 18;

  return styles;
}
