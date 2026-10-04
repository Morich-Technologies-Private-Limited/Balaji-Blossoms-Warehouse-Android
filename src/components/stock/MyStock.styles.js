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
      justifyContent: "center",
      gap: 8,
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
    btnPressed: {
      opacity: 0.8,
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
    colCode: { flex: 1 },
    colName: { flex: 2.4, textAlign: "left" },
    colPacking: { flex: 1.2 },
    colAvailable: { flex: 1.3 },
    colAction: { flex: 3.2 },
  });

  styles.btnIconSize = 16;

  return styles;
}
