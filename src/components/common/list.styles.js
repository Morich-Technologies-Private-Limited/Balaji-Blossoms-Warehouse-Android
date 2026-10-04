import { COLORS } from "../../constants/colors";

/**
 * Shared list styles for the supervisor screens. Spread into each screen's
 * StyleSheet.create so the stock and history screens stay visually identical.
 *
 * Phone   (<600)   one card per row, full-bleed page
 * Tablet  (600+)   two-column card grid on a grey page
 * Desktop (1024+)  table with a navy header, same as the web portal
 */
export function listStyles({ isTablet, isDesktop }) {
  const isLarge = isTablet || isDesktop;
  const gutter = isDesktop ? 0 : isTablet ? 0 : 16;

  return {
    screen: {
      flex: 1,
      minHeight: 0,
    },
    toolbar: {
      paddingHorizontal: gutter,
      paddingTop: isLarge ? 4 : 14,
      paddingBottom: 12,
      gap: 12,
    },
    listContent: {
      paddingHorizontal: gutter,
      paddingBottom: 32,
      gap: 12,
      flexGrow: 1,
    },
    gridRow: {
      gap: 12,
    },
    gridSpacer: {
      flex: 1,
    },

    /* ---------- cards (phone / tablet) ---------- */
    card: {
      flex: 1,
      backgroundColor: COLORS.surface,
      borderRadius: 16,
      padding: 16,
      gap: 10,
      borderWidth: 1,
      borderColor: COLORS.border,
      ...(isLarge
        ? {
            borderWidth: 0,
            shadowColor: COLORS.textPrimary,
            shadowOpacity: 0.06,
            shadowRadius: 12,
            shadowOffset: { width: 0, height: 4 },
            elevation: 2,
          }
        : {}),
    },
    cardHeader: {
      flexDirection: "row",
      alignItems: "flex-start",
      justifyContent: "space-between",
      gap: 12,
    },
    cardTitle: {
      flex: 1,
      fontSize: 16,
      fontWeight: "700",
      color: COLORS.textPrimary,
    },
    cardMeta: {
      fontSize: 13,
      color: COLORS.textMuted,
    },
    metaRow: {
      flexDirection: "row",
      flexWrap: "wrap",
      gap: 8,
    },
    chip: {
      paddingHorizontal: 10,
      paddingVertical: 4,
      borderRadius: 999,
      backgroundColor: COLORS.inputFill,
    },
    chipText: {
      fontSize: 12,
      fontWeight: "600",
      color: COLORS.label,
    },
    statRow: {
      flexDirection: "row",
      gap: 8,
    },
    stat: {
      flex: 1,
      minWidth: 0,
      paddingVertical: 8,
      paddingHorizontal: 10,
      borderRadius: 10,
      backgroundColor: COLORS.inputFill,
    },
    statLabel: {
      fontSize: 11,
      fontWeight: "600",
      color: COLORS.textMuted,
      textTransform: "uppercase",
      letterSpacing: 0.5,
    },
    statValue: {
      marginTop: 2,
      fontSize: 15,
      fontWeight: "700",
      color: COLORS.textPrimary,
    },

    /* ---------- table (desktop) ---------- */
    table: {
      flex: 1,
      minHeight: 0,
      backgroundColor: COLORS.surface,
      borderRadius: 12,
      overflow: "hidden",
      shadowColor: COLORS.textPrimary,
      shadowOpacity: 0.06,
      shadowRadius: 12,
      shadowOffset: { width: 0, height: 4 },
      elevation: 2,
    },
    tableHead: {
      flexDirection: "row",
      alignItems: "center",
      backgroundColor: COLORS.navy,
      paddingHorizontal: 12,
      paddingVertical: 12,
    },
    th: {
      paddingHorizontal: 8,
      fontSize: 14,
      fontWeight: "700",
      color: "#FFFFFF",
      textAlign: "center",
    },
    tr: {
      flexDirection: "row",
      alignItems: "center",
      paddingHorizontal: 12,
      paddingVertical: 12,
      borderBottomWidth: 1,
      borderBottomColor: COLORS.border,
    },
    td: {
      paddingHorizontal: 8,
      fontSize: 14,
      color: COLORS.textPrimary,
      textAlign: "center",
    },

    /* ---------- values ---------- */
    positive: {
      color: COLORS.positive,
      fontWeight: "700",
    },
    negative: {
      color: COLORS.negative,
      fontWeight: "700",
    },
    muted: {
      color: COLORS.placeholder,
    },
  };
}
