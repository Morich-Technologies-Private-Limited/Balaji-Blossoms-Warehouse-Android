import { StyleSheet } from "react-native";
import { COLORS } from "../../constants/colors";

// Phone: bottom sheet · tablet / desktop: centered dialog
export function makeStyles({ isTablet, isDesktop }) {
  const isLarge = isTablet || isDesktop;
  const inputHeight = isLarge ? 54 : 50;

  const styles = StyleSheet.create({
    overlay: {
      flex: 1,
      justifyContent: isLarge ? "center" : "flex-end",
      alignItems: "center",
      padding: isLarge ? 24 : 0,
      backgroundColor: "rgba(15,23,42,0.45)",
    },
    sheet: {
      width: "100%",
      maxWidth: isLarge ? 500 : undefined,
      maxHeight: "92%",
      backgroundColor: COLORS.surface,
      borderRadius: isLarge ? 20 : 0,
      borderTopLeftRadius: 20,
      borderTopRightRadius: 20,
      overflow: "hidden",
      shadowColor: COLORS.textPrimary,
      shadowOpacity: 0.2,
      shadowRadius: 30,
      shadowOffset: { width: 0, height: 12 },
      elevation: 12,
    },
    grabber: {
      alignSelf: "center",
      width: 40,
      height: 5,
      borderRadius: 999,
      backgroundColor: COLORS.border,
      marginTop: 8,
    },

    /* ---------- header ---------- */
    header: {
      flexDirection: "row",
      alignItems: "flex-start",
      gap: 12,
      paddingHorizontal: 20,
      paddingTop: isLarge ? 20 : 14,
      paddingBottom: 14,
      borderBottomWidth: 1,
      borderBottomColor: COLORS.border,
    },
    headerText: {
      flex: 1,
      minWidth: 0,
    },
    title: {
      fontSize: isLarge ? 20 : 18,
      fontWeight: "700",
      color: COLORS.navy,
    },
    titleReturn: {
      color: COLORS.negative,
    },
    itemName: {
      marginTop: 2,
      fontSize: 15,
      fontWeight: "600",
      color: COLORS.textPrimary,
    },
    meta: {
      marginTop: 4,
      fontSize: 13,
      color: COLORS.textMuted,
    },
    available: {
      color: COLORS.positive,
      fontWeight: "700",
    },
    closeBtn: {
      width: 36,
      height: 36,
      borderRadius: 999,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: COLORS.inputFill,
    },

    /* ---------- body ---------- */
    body: {
      paddingHorizontal: 20,
      paddingVertical: 16,
      gap: 8,
    },
    label: {
      marginTop: 6,
      fontSize: 13,
      fontWeight: "700",
      color: COLORS.label,
    },
    input: {
      height: inputHeight,
      paddingHorizontal: 16,
      borderRadius: 12,
      backgroundColor: COLORS.inputFill,
      borderWidth: 1,
      borderColor: COLORS.border,
      fontSize: 16,
      color: COLORS.textPrimary,
    },
    qtyInput: {
      fontSize: 22,
      fontWeight: "700",
    },
    inputError: {
      borderColor: COLORS.negative,
    },
    units: {
      flexDirection: "row",
      flexWrap: "wrap",
      gap: 8,
    },
    unitChip: {
      minWidth: 64,
      height: 40,
      paddingHorizontal: 16,
      borderRadius: 999,
      alignItems: "center",
      justifyContent: "center",
      borderWidth: 1,
      borderColor: COLORS.border,
      backgroundColor: COLORS.surface,
    },
    unitChipActive: {
      borderColor: COLORS.navy,
      backgroundColor: COLORS.navy,
    },
    unitText: {
      fontSize: 14,
      fontWeight: "700",
      color: COLORS.label,
    },
    unitTextActive: {
      color: "#FFFFFF",
    },
    hint: {
      fontSize: 13,
      color: COLORS.textMuted,
    },
    errorText: {
      fontSize: 13,
      color: COLORS.negative,
      fontWeight: "600",
    },

    /* ---------- footer ---------- */
    footer: {
      flexDirection: "row",
      gap: 10,
      paddingHorizontal: 20,
      paddingTop: 14,
      paddingBottom: isLarge ? 20 : 14,
      borderTopWidth: 1,
      borderTopColor: COLORS.border,
      backgroundColor: "#F9FAFB",
    },
    cancelBtn: {
      flex: 1,
      minWidth: 0,
      height: inputHeight,
      paddingHorizontal: 12,
      borderRadius: 12,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: "#EEF3F8",
    },
    cancelText: {
      fontSize: 16,
      fontWeight: "700",
      color: COLORS.navy,
    },
    submitBtn: {
      flex: 1,
      minWidth: 0,
      paddingHorizontal: 12,
      height: inputHeight,
      borderRadius: 12,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 8,
      backgroundColor: COLORS.navy,
    },
    submitReturn: {
      backgroundColor: COLORS.negative,
    },
    submitText: {
      flexShrink: 1,
      fontSize: 16,
      fontWeight: "700",
      color: "#FFFFFF",
    },
    disabled: {
      opacity: 0.6,
    },
  });

  return Object.assign(styles, { isLarge });
}
