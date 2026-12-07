import { StyleSheet } from "react-native";
import { COLORS } from "../../constants/colors";
import { listStyles } from "../common/list.styles";

export function makeStyles({ isTablet, isDesktop }) {
  const isLarge = isTablet || isDesktop;

  // cards (phone / tablet): Use on its own full-width row, Return + Transfer
  // split the row below — three buttons side by side don't fit a phone card
  const cardBtn = {
    flexGrow: 1,
    flexShrink: 1,
    flexBasis: "40%",
    minWidth: 0,
    height: 46,
    paddingHorizontal: 10,
  };
  const tableBtn = { height: 36, paddingHorizontal: 14 };
  const btnBase = {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    borderRadius: 10,
    ...(isDesktop ? tableBtn : cardBtn),
  };

  const styles = StyleSheet.create({
    ...listStyles({ isTablet, isDesktop }),

    /* ---------- action buttons ---------- */
    actions: {
      flexDirection: "row",
      flexWrap: "wrap",
      gap: 10,
      marginTop: 2,
    },
    actionsTable: {
      flexDirection: "row",
      flexWrap: "wrap",
      justifyContent: "center",
      gap: 6,
    },
    useBtn: {
      ...btnBase,
      ...(isDesktop ? {} : { flexBasis: "100%" }),
      backgroundColor: COLORS.navy,
    },
    returnBtn: {
      ...btnBase,
      borderWidth: 1,
      borderColor: COLORS.negative,
      backgroundColor: COLORS.surface,
    },
    transferBtn: {
      ...btnBase,
      borderWidth: 1,
      borderColor: COLORS.navy,
      backgroundColor: COLORS.surface,
    },
    damageBtn: {
      ...btnBase,
      borderWidth: 1,
      borderColor: COLORS.orange,
      backgroundColor: COLORS.surface,
    },
    damageText: {
      flexShrink: 1,
      fontSize: isLarge ? 15 : 14,
      fontWeight: "700",
      color: COLORS.orange,
    },
    btnPressed: {
      opacity: 0.8,
    },
    btnDisabled: {
      opacity: 0.4,
    },
    used: {
      color: COLORS.orange,
      fontWeight: "700",
    },
    importRow: {
      flexDirection: "row",
      gap: 10,
    },
    importBtn: {
      flexBasis: "auto",
      flexGrow: 1,
      height: 42,
    },
    useText: {
      flexShrink: 1,
      fontSize: isLarge ? 15 : 14,
      fontWeight: "700",
      color: "#FFFFFF",
    },
    returnText: {
      flexShrink: 1,
      fontSize: isLarge ? 15 : 14,
      fontWeight: "700",
      color: COLORS.negative,
    },
    transferText: {
      flexShrink: 1,
      fontSize: isLarge ? 15 : 14,
      fontWeight: "700",
      color: COLORS.navy,
    },

    /* ---------- table column widths ---------- */
    colCode: { flex: 0.8 },
    colName: { flex: 2.2, textAlign: "left" },
    colPacking: { flex: 1 },
    colQty: { flex: 1 },
    colAction: { flex: 4.6 },
  });

  styles.btnIconSize = 16;

  return styles;
}
