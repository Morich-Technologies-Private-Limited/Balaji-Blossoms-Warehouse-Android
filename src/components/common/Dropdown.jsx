import { useState } from "react";
import { ActivityIndicator, Pressable, Text, View } from "react-native";

import { COLORS } from "../../constants/colors";
import { styles } from "./Dropdown.styles";
import Icon from "./Icon";

/**
 * Select field that opens its options inline, below the field. Inline rather
 * than a second Modal so it works inside the stock action sheet.
 *
 * options: [{ value, label, detail? }]
 */
export default function Dropdown({
  value,
  options,
  onChange,
  placeholder = "Select",
  loading = false,
  emptyText = "Nothing to select",
}) {
  const [open, setOpen] = useState(false);
  const selected = options.find((option) => option.value === value);
  const disabled = loading || options.length === 0;

  const pick = (option) => {
    setOpen(false);
    if (option.value !== value) onChange(option.value);
  };

  return (
    <View>
      <Pressable
        onPress={() => setOpen((o) => !o)}
        disabled={disabled}
        accessibilityRole="button"
        accessibilityState={{ expanded: open, disabled }}
        style={[styles.field, open && styles.fieldOpen]}
      >
        <Text
          style={[styles.fieldText, !selected && styles.placeholder]}
          numberOfLines={1}
        >
          {loading
            ? "Loading…"
            : selected
              ? selected.label
              : options.length === 0
                ? emptyText
                : placeholder}
        </Text>
        {loading ? (
          <ActivityIndicator size="small" color={COLORS.navy} />
        ) : (
          <Icon
            name={open ? "chevronUp" : "chevronDown"}
            size={20}
            color={disabled ? COLORS.placeholder : COLORS.navy}
          />
        )}
      </Pressable>

      {open && (
        <View style={styles.list}>
          {options.map((option, index) => {
            const active = option.value === value;
            return (
              <Pressable
                key={String(option.value)}
                onPress={() => pick(option)}
                accessibilityRole="button"
                accessibilityState={{ selected: active }}
                style={({ pressed }) => [
                  styles.option,
                  index > 0 && styles.optionDivider,
                  active && styles.optionActive,
                  pressed && styles.optionPressed,
                ]}
              >
                <View style={styles.optionText}>
                  <Text
                    style={[styles.optionLabel, active && styles.optionLabelActive]}
                    numberOfLines={1}
                  >
                    {option.label}
                  </Text>
                  {!!option.detail && (
                    <Text style={styles.optionDetail} numberOfLines={1}>
                      {option.detail}
                    </Text>
                  )}
                </View>
                {active && <Icon name="check" size={18} color={COLORS.navy} />}
              </Pressable>
            );
          })}
        </View>
      )}
    </View>
  );
}
