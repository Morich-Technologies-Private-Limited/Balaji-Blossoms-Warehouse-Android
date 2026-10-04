import { StyleSheet } from "react-native";
import { COLORS } from "../../constants/colors";
import { listStyles } from "../common/list.styles";

export function makeStyles({ isTablet, isDesktop }) {
  return StyleSheet.create({
    ...listStyles({ isTablet, isDesktop }),

    /* ---------- card extras ---------- */
    date: {
      flexShrink: 0,
      maxWidth: "45%",
      textAlign: "right",
      fontSize: 13,
      fontWeight: "600",
      color: COLORS.textMuted,
    },
    remark: {
      fontSize: 13,
      color: COLORS.label,
      fontStyle: "italic",
    },

    /* ---------- entry type badge ---------- */
    badge: {
      flexShrink: 1,
      alignSelf: "flex-start",
      paddingHorizontal: 10,
      paddingVertical: 4,
      borderRadius: 999,
    },
    badgeIn: { backgroundColor: COLORS.positiveBg },
    badgeOut: { backgroundColor: COLORS.negativeBg },
    badgeText: {
      fontSize: 12,
      fontWeight: "700",
    },

    /* ---------- item lines ---------- */
    line: {
      alignSelf: "stretch",
      gap: 6,
    },
    lineName: {
      flexShrink: 1,
      fontSize: 14,
      fontWeight: "600",
      color: COLORS.textPrimary,
    },
    linePacking: {
      fontWeight: "400",
      color: COLORS.textMuted,
    },

    /* ---------- table columns ---------- */
    colDate: { flex: 1.2 },
    colType: { flex: 1.5, alignItems: "center", paddingHorizontal: 8 },
    colRef: { flex: 1 },
    colParty: { flex: 1.6 },
    colItems: { flex: 3, alignItems: "flex-start", paddingHorizontal: 8, gap: 4 },
  });
}
