import { StyleSheet } from "react-native";
import { COLORS } from "../../constants/colors";

export const styles = StyleSheet.create({
  field: {
    height: 50,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.inputFill,
  },
  fieldOpen: {
    borderColor: COLORS.navy,
  },
  fieldText: {
    flex: 1,
    fontSize: 16,
    fontWeight: "600",
    color: COLORS.textPrimary,
  },
  placeholder: {
    fontWeight: "400",
    color: COLORS.placeholder,
  },

  list: {
    marginTop: 6,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surface,
    overflow: "hidden",
  },
  option: {
    minHeight: 48,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  optionDivider: {
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  optionActive: {
    backgroundColor: COLORS.inputFill,
  },
  optionPressed: {
    opacity: 0.7,
  },
  optionText: {
    flex: 1,
    minWidth: 0,
  },
  optionLabel: {
    fontSize: 15,
    color: COLORS.textPrimary,
  },
  optionLabelActive: {
    fontWeight: "700",
    color: COLORS.navy,
  },
  optionDetail: {
    marginTop: 2,
    fontSize: 12,
    color: COLORS.textMuted,
  },
});
