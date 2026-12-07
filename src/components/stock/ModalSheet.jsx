import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  Text,
  useWindowDimensions,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { COLORS, getBreakpoints } from "../../constants/colors";
import Icon from "../common/Icon";
import { makeStyles } from "./StockActionModal.styles";

/**
 * Phone: bottom sheet · tablet / desktop: centered dialog. Shared by the stock action,
 * fetch-from-supervisor and claim screens. footer is rendered in the sticky bottom bar.
 */
export default function ModalSheet({ title, itemName, meta, danger = false, busy = false, onClose, onShow, footer, children }) {
  const { width } = useWindowDimensions();
  const styles = makeStyles(getBreakpoints(width));
  const insets = useSafeAreaInsets();

  const close = () => {
    if (!busy) onClose();
  };

  return (
    <Modal
      visible
      transparent
      animationType={styles.isLarge ? "fade" : "slide"}
      onRequestClose={close}
      onShow={onShow}
      statusBarTranslucent
    >
      {/* Android already resizes the window for the keyboard; adjusting again
          here made the sheet bounce / flicker when the keyboard closed */}
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
        <Pressable style={styles.overlay} onPress={close}>
          {/* Inner Pressable swallows taps so they don't reach the overlay */}
          <Pressable style={styles.sheet} onPress={() => {}} accessibilityViewIsModal>
            {!styles.isLarge && <View style={styles.grabber} />}

            <View style={styles.header}>
              <View style={styles.headerText}>
                <Text style={[styles.title, danger && styles.titleReturn]}>{title}</Text>
                {!!itemName && (
                  <Text style={styles.itemName} numberOfLines={2}>
                    {itemName}
                  </Text>
                )}
                {!!meta && <Text style={styles.meta}>{meta}</Text>}
              </View>
              <Pressable
                style={styles.closeBtn}
                onPress={close}
                disabled={busy}
                hitSlop={8}
                accessibilityRole="button"
                accessibilityLabel="Close"
              >
                <Icon name="close" size={18} color={COLORS.textMuted} />
              </Pressable>
            </View>

            <ScrollView contentContainerStyle={styles.body} keyboardShouldPersistTaps="handled">
              {children}
            </ScrollView>

            {footer && (
              <View style={[styles.footer, !styles.isLarge && { paddingBottom: 14 + insets.bottom }]}>
                {footer}
              </View>
            )}
          </Pressable>
        </Pressable>
      </KeyboardAvoidingView>
    </Modal>
  );
}
