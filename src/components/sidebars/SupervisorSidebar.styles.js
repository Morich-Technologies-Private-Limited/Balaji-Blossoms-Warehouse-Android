import { StyleSheet } from "react-native";
import { COLORS } from "../../constants/colors";

export { COLORS };

export default function makeStyles({ width, isTablet, isDesktop }) {
  const isLarge = isTablet || isDesktop;

  const sidebarWidth = isDesktop
    ? 268
    : isTablet
      ? 300
      : Math.min(320, width * 0.86);
  const railWidth = 76;
  const iconSize = isDesktop ? 22 : 20;
  const rowHeight = isLarge ? 56 : 54;
  const markSize = isLarge ? 64 : 56;

  const styles = StyleSheet.create({
    /* ---------- shell ---------- */
    sidebar: {
      width: sidebarWidth,
      height: "100%",
      backgroundColor: COLORS.navyBody,
      paddingBottom: 12,
      // Own stacking context so the absolutely-positioned toggles are
      // painted above the main content area instead of under it.
      position: "relative",
      zIndex: 20,
      overflow: "visible",
    },
    sidebarCollapsed: {
      width: railWidth,
    },
    sidebarFloating: {
      position: "absolute",
      top: 0,
      bottom: 0,
      left: 0,
      zIndex: 40,
      shadowColor: COLORS.textPrimary,
      shadowOpacity: 0.25,
      shadowRadius: 24,
      shadowOffset: { width: 4, height: 0 },
      elevation: 8,
    },
    scrim: {
      position: "absolute",
      top: 0,
      right: 0,
      bottom: 0,
      left: 0,
      backgroundColor: "rgba(15,23,42,0.45)",
      zIndex: 30,
    },

    /* ---------- brand ---------- */
    brandRow: {
      backgroundColor: COLORS.navyDeep,
      flexDirection: "row",
      alignItems: "center",
      paddingVertical: isLarge ? 18 : 14,
      paddingHorizontal: 16,
    },
    brandRowCollapsed: {
      justifyContent: "center",
      paddingHorizontal: 0,
    },
    mark: {
      width: markSize,
      height: markSize,
    },
    markCollapsed: {
      width: 40,
      height: 40,
    },
    brandText: {
      flex: 1,
      marginLeft: 10,
    },
    brandTitle: {
      fontSize: isDesktop ? 22 : 20,
      fontWeight: "800",
      letterSpacing: 1,
      color: COLORS.onNavy,
    },
    brandSubtitle: {
      fontSize: isDesktop ? 14 : 13,
      fontWeight: "600",
      letterSpacing: 1.5,
      color: COLORS.green,
      marginTop: 1,
    },

    /* ---------- toggles ---------- */
    edgeToggle: {
      position: "absolute",
      top: "50%",
      right: 0,
      marginTop: -32,
      width: 32,
      height: 64,
      borderTopLeftRadius: 12,
      borderBottomLeftRadius: 12,
      backgroundColor: COLORS.navyDeep,
      alignItems: "center",
      justifyContent: "center",
      zIndex: 50,
      cursor: "pointer", // web only, ignored on native
    },
    edgeToggleActive: {
      backgroundColor: COLORS.toggleHover,
    },
    closeBtn: {
      position: "absolute",
      top: 10,
      right: 10,
      width: 40,
      height: 40,
      borderRadius: 999,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: "rgba(255,255,255,0.14)",
      zIndex: 60,
      cursor: "pointer",
    },
    closeBtnActive: {
      backgroundColor: "rgba(255,255,255,0.26)",
    },

    /* ---------- sections ---------- */
    sectionLabel: {
      fontSize: 11,
      fontWeight: "700",
      letterSpacing: 1,
      color: COLORS.onNavyFaint,
      textTransform: "uppercase",
      paddingHorizontal: 20,
      paddingTop: 16,
      paddingBottom: 8,
    },
    menu: {
      paddingHorizontal: 10,
      paddingTop: 8,
      // keeps the last row clear of the edge tab
      paddingRight: 12,
    },

    /* ---------- nav item ---------- */
    item: {
      minHeight: rowHeight,
      flexDirection: "row",
      alignItems: "center",
      paddingHorizontal: 14,
      borderRadius: 10,
      backgroundColor: "transparent",
      overflow: "hidden",
      cursor: "pointer",
    },
    itemCollapsed: {
      justifyContent: "center",
      paddingHorizontal: 0,
    },
    itemActive: {
      backgroundColor: COLORS.itemActive,
    },
    itemHovered: {
      backgroundColor: COLORS.itemHover,
    },
    itemDivider: {
      height: 1,
      marginLeft: 14,
      backgroundColor: COLORS.divider,
    },
    activeBar: {
      position: "absolute",
      left: 0,
      top: 8,
      bottom: 8,
      width: 4,
      borderRadius: 999,
      backgroundColor: COLORS.green,
    },
    itemIcon: {
      width: 28,
      alignItems: "center",
    },
    itemTextWrap: {
      flex: 1,
      marginLeft: 12,
    },
    itemLabel: {
      fontSize: isDesktop ? 16 : 15,
      fontWeight: "600",
      color: COLORS.onNavyMuted,
    },
    itemLabelActive: {
      color: COLORS.onNavy,
      fontWeight: "700",
    },

    /* ---------- My Stock sub-list (categories) ---------- */
    subList: {
      marginLeft: 26,
      marginTop: 2,
      marginBottom: 6,
      paddingLeft: 10,
      borderLeftWidth: 1,
      borderLeftColor: COLORS.divider,
      gap: 2,
    },
    subItem: {
      minHeight: isLarge ? 42 : 40,
      flexDirection: "row",
      alignItems: "center",
      paddingHorizontal: 10,
      borderRadius: 8,
      cursor: "pointer",
    },
    subItemActive: {
      backgroundColor: COLORS.itemActive,
    },
    subDot: {
      width: 6,
      height: 6,
      borderRadius: 999,
      backgroundColor: COLORS.onNavyFaint,
      marginRight: 10,
    },
    subDotActive: {
      backgroundColor: COLORS.green,
    },
    subLabel: {
      flex: 1,
      fontSize: isDesktop ? 14 : 13.5,
      fontWeight: "500",
      color: COLORS.onNavyMuted,
    },
    subLabelActive: {
      color: COLORS.onNavy,
      fontWeight: "700",
    },
    subCount: {
      minWidth: 24,
      paddingHorizontal: 6,
      paddingVertical: 1,
      borderRadius: 999,
      overflow: "hidden",
      textAlign: "center",
      fontSize: 11,
      fontWeight: "700",
      color: COLORS.onNavyMuted,
      backgroundColor: "rgba(255,255,255,0.10)",
    },
    subCountActive: {
      color: COLORS.onNavy,
      backgroundColor: "rgba(255,255,255,0.22)",
    },

    /* ---------- footer ---------- */
    footer: {
      marginTop: "auto",
      paddingTop: 14,
      paddingHorizontal: 14,
    },
    logoutBtn: {
      minHeight: rowHeight,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      paddingHorizontal: 14,
      borderRadius: 10,
      backgroundColor: COLORS.orange,
      cursor: "pointer",
    },
    logoutBtnCollapsed: {
      paddingHorizontal: 0,
    },
    logoutBtnPressed: {
      backgroundColor: "#CF5324",
    },
    logoutLabel: {
      fontSize: isDesktop ? 16 : 15,
      fontWeight: "700",
      color: "#FFFFFF",
      marginLeft: 10,
    },
    footerMeta: {
      alignItems: "center",
      paddingTop: 16,
      paddingBottom: 4,
    },
    footerName: {
      fontSize: 14,
      fontWeight: "700",
      color: COLORS.onNavy,
    },
    footerStore: {
      fontSize: 12,
      color: COLORS.onNavyMuted,
      marginTop: 2,
    },
    footerCopy: {
      fontSize: 11,
      color: COLORS.onNavyFaint,
      marginTop: 6,
    },
  });

  return Object.assign(styles, {
    sidebarWidth,
    railWidth,
    iconSize,
    rowHeight,
    markSize,
    isLarge,
  });
}
