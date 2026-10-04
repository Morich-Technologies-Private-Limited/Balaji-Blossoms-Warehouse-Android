import { StyleSheet } from "react-native";
import { COLORS } from "../../constants/colors";

export { COLORS };

export default function makeStyles({ isTablet, isDesktop }) {
  const isLarge = isTablet || isDesktop;

  const iconSize = isDesktop ? 22 : 20;
  const headerHeight = isLarge ? 72 : 64;
  const gutter = isDesktop ? 32 : isTablet ? 24 : 16;

  const styles = StyleSheet.create({
    root: {
      flex: 1,
      flexDirection: "row",
      backgroundColor: isLarge ? COLORS.bgLarge : COLORS.bgPhone,
    },
    main: {
      flex: 1,
      minWidth: 0,
    },

    /* ---------- header ---------- */
    header: {
      // minHeight, not height — larger system font sizes would clip the subtitle
      minHeight: headerHeight,
      paddingVertical: 8,
      flexDirection: "row",
      alignItems: "center",
      paddingHorizontal: gutter,
      gap: 12,
      borderBottomWidth: isLarge ? 0 : 1,
      borderBottomColor: COLORS.border,
    },
    menuBtn: {
      width: 44,
      height: 44,
      borderRadius: 14,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: COLORS.inputFill,
      borderWidth: 1,
      borderColor: COLORS.border,
    },
    headerTextWrap: {
      flex: 1,
      minWidth: 0,
    },
    title: {
      fontSize: isDesktop ? 26 : isTablet ? 24 : 22,
      fontWeight: "700",
      color: COLORS.navy,
    },
    subtitle: {
      fontSize: isLarge ? 15 : 13,
      color: COLORS.placeholder,
      marginTop: 2,
    },

    /* ---------- body ---------- */
    body: {
      flex: 1,
      minHeight: 0,
      width: "100%",
      paddingHorizontal: isLarge ? gutter : 0,
      paddingBottom: isLarge ? gutter : 0,
    },
    content: {
      flex: 1,
      minHeight: 0,
      width: "100%",
    },

    /* ---------- drawer ---------- */
    drawer: {
      position: "absolute",
      top: 0,
      bottom: 0,
      left: 0,
      zIndex: 40,
    },
    scrimWrap: {
      position: "absolute",
      top: 0,
      right: 0,
      bottom: 0,
      left: 0,
      zIndex: 30,
    },
  });

  return Object.assign(styles, {
    iconSize,
    headerHeight,
    gutter,
    isLarge,
  });
}
