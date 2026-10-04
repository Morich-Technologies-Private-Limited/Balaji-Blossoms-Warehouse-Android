// Balaji Blossoms brand palette — same values as the sqa-app.
export const COLORS = {
  /* brand */
  navy: "#0F4776",
  navyDeep: "#0C3A61", // logo header block
  navyBody: "#124A7A", // sidebar body
  green: "#8CC63F",
  orange: "#E8622C",

  /* sidebar surfaces */
  itemActive: "rgba(255,255,255,0.16)",
  itemHover: "rgba(255,255,255,0.08)",
  divider: "rgba(255,255,255,0.10)",
  toggleHover: "#0A3253",

  /* sidebar text */
  onNavy: "#FFFFFF",
  onNavyMuted: "rgba(255,255,255,0.72)",
  onNavyFaint: "rgba(255,255,255,0.45)",

  /* app surfaces */
  bgPhone: "#FFFFFF",
  bgLarge: "#F1F5F9",
  surface: "#FFFFFF",
  inputFill: "#F5F7FA",
  border: "#E2E8F0",
  textPrimary: "#0F172A",
  textMuted: "#64748B",
  placeholder: "#94A3B8",
  label: "#475569",

  /* status */
  positive: "#2E7D32",
  positiveBg: "#E8F5E9",
  negative: "#C62828",
  negativeBg: "#FFEBEE",
  disabled: "#CFD8DC",
};

// Screen-size tiers shared by every responsive stylesheet.
export function getBreakpoints(width) {
  return {
    isTablet: width >= 600 && width < 1024,
    isDesktop: width >= 1024,
  };
}
