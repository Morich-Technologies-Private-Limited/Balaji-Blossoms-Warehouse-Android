import { ActivityIndicator, Text, View } from "react-native";
import { COLORS } from "../../constants/colors";
import { styles } from "./EmptyState.styles";
import Icon from "./Icon";

export default function EmptyState({ loading, text }) {
  return (
    <View style={styles.wrap}>
      {loading ? (
        <ActivityIndicator size="large" color={COLORS.navy} />
      ) : (
        <>
          <Icon name="empty" size={40} color={COLORS.placeholder} />
          <Text style={styles.text}>{text}</Text>
        </>
      )}
    </View>
  );
}
