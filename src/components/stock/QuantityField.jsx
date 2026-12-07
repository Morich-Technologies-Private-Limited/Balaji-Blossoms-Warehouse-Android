import { forwardRef } from "react";
import { Pressable, Text, TextInput, View } from "react-native";

import { COLORS } from "../../constants/colors";
import { formatQuantity } from "../../utility/units";

/**
 * Quantity input + unit chips for a value from useQuantityInput.
 * limit (optional) shows an error when the quantity is more than what is available.
 */
const QuantityField = forwardRef(function QuantityField({ q, styles, label = "Quantity", limit }, ref) {
  const over = limit !== undefined && q.quantity > limit + 0.0005;

  return (
    <>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        ref={ref}
        style={[styles.input, styles.qtyInput, over && styles.inputError]}
        placeholder="0"
        placeholderTextColor={COLORS.placeholder}
        value={q.value}
        onChangeText={q.onChangeValue}
        keyboardType={q.wholeOnly ? "number-pad" : "decimal-pad"}
      />

      {q.units.length > 1 && (
        <View style={styles.units}>
          {q.units.map((u) => {
            const active = u === q.unit;
            return (
              <Pressable
                key={u}
                onPress={() => q.onChangeUnit(u)}
                accessibilityRole="button"
                accessibilityState={{ selected: active }}
                style={[styles.unitChip, active && styles.unitChipActive]}
              >
                <Text style={[styles.unitText, active && styles.unitTextActive]}>
                  {q.unitLabel(u)}
                </Text>
              </Pressable>
            );
          })}
        </View>
      )}

      {q.value !== "" && (
        <Text style={over ? styles.errorText : styles.hint}>
          {q.unit !== q.packingUnit && `= ${formatQuantity(q.quantity, q.packingUnit)} `}
          {over && `(only ${formatQuantity(limit, q.packingUnit)} available)`}
        </Text>
      )}
    </>
  );
});

export default QuantityField;
