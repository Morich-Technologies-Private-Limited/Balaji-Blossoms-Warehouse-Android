import { Pressable, TextInput, useWindowDimensions, View } from "react-native";
import { COLORS, getBreakpoints } from "../../constants/colors";
import Icon from "./Icon";
import { makeStyles } from "./SearchBar.styles";

export default function SearchBar({ value, onChangeText, placeholder }) {
  const { width } = useWindowDimensions();
  const styles = makeStyles(getBreakpoints(width));

  return (
    <View style={styles.wrap}>
      <Icon name="search" size={styles.iconSize} color={COLORS.placeholder} />
      <TextInput
        style={styles.input}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={COLORS.placeholder}
        autoCapitalize="none"
        autoCorrect={false}
        returnKeyType="search"
      />
      {!!value && (
        <Pressable
          onPress={() => onChangeText("")}
          hitSlop={8}
          accessibilityRole="button"
          accessibilityLabel="Clear search"
        >
          <Icon name="close" size={styles.iconSize} color={COLORS.placeholder} />
        </Pressable>
      )}
    </View>
  );
}
