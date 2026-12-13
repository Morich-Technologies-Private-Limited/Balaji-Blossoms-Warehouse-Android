import { useEffect, useRef, useState } from "react";
import {
  Keyboard,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  useWindowDimensions,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { COLORS, getBreakpoints } from "../../constants/colors";
import Icon from "../common/Icon";
import { makeStyles } from "./StockActionModal.styles";

const IS_ANDROID = Platform.OS === "android";
const FIELD_MARGIN = 24; // space kept between the focused field and the keyboard / sheet edge

/**
 * Keyboard top (screen y) while the keyboard is open on Android, null when closed.
 * Android is edge-to-edge, so the window is not always resized for the keyboard;
 * the sheet lifts itself by however much the keyboard really overlaps the modal.
 */
function useAndroidKeyboardTop() {
  const [keyboardTop, setKeyboardTop] = useState(null);
  useEffect(() => {
    if (!IS_ANDROID) return undefined;
    const show = Keyboard.addListener("keyboardDidShow", (e) => setKeyboardTop(e.endCoordinates.screenY));
    const hide = Keyboard.addListener("keyboardDidHide", () => setKeyboardTop(null));
    return () => {
      show.remove();
      hide.remove();
    };
  }, []);
  return keyboardTop;
}

// Scrolls the sheet so the focused input is fully inside the visible part of the ScrollView
function revealFocusedInput(scrollRef, scrollY) {
  const input = TextInput.State.currentlyFocusedInput();
  const scroll = scrollRef.current;
  if (!input || !scroll || typeof input.measureInWindow !== "function" || typeof scroll.measureInWindow !== "function") return;
  input.measureInWindow((_x, inputY, _w, inputHeight) => {
    scroll.measureInWindow((_sx, viewY, _sw, viewHeight) => {
      const inputBottom = inputY + inputHeight + FIELD_MARGIN;
      const viewBottom = viewY + viewHeight;
      if (inputBottom > viewBottom) {
        scroll.scrollTo({ y: scrollY.current + (inputBottom - viewBottom), animated: true });
      } else if (inputY < viewY) {
        scroll.scrollTo({ y: Math.max(0, scrollY.current - (viewY - inputY) - FIELD_MARGIN), animated: true });
      }
    });
  });
}

/**
 * Phone: bottom sheet · tablet / desktop: centered dialog. Shared by the stock action,
 * fetch-from-supervisor and claim screens. footer is rendered in the sticky bottom bar.
 * While the keyboard is open the sheet sits above it and the focused field is scrolled into view.
 */
export default function ModalSheet({ title, itemName, meta, danger = false, busy = false, onClose, onShow, footer, children }) {
  const { width } = useWindowDimensions();
  const styles = makeStyles(getBreakpoints(width));
  const insets = useSafeAreaInsets();

  const keyboardTop = useAndroidKeyboardTop();
  const [overlayHeight, setOverlayHeight] = useState(0);
  // the modal covers the whole screen from y = 0, so anything below keyboardTop is hidden;
  // when Android did resize the window, overlayHeight already ends at the keyboard and this is 0
  const overlap = keyboardTop === null || !overlayHeight ? 0 : Math.max(0, overlayHeight - keyboardTop);
  const keyboardOpen = overlap > 0;

  const scrollRef = useRef(null);
  const scrollY = useRef(0);

  // after the keyboard opens wait for the sheet to re-layout, then reveal the focused field
  useEffect(() => {
    const event = IS_ANDROID ? "keyboardDidShow" : "keyboardWillShow";
    let timer;
    const subscription = Keyboard.addListener(event, () => {
      clearTimeout(timer);
      timer = setTimeout(() => revealFocusedInput(scrollRef, scrollY), 120);
    });
    return () => {
      clearTimeout(timer);
      subscription.remove();
    };
  }, []);

  const close = () => {
    if (!busy) onClose();
  };

  const sheetStyle = [
    styles.sheet,
    keyboardOpen && {
      marginBottom: overlap,
      maxHeight: Math.max(220, overlayHeight - overlap - insets.top - 12),
    },
  ];

  return (
    <Modal
      visible
      transparent
      animationType={styles.isLarge ? "fade" : "slide"}
      onRequestClose={close}
      onShow={onShow}
      statusBarTranslucent
    >
      {/* iOS: KeyboardAvoidingView. Android: the measured overlap above, so there is
          no double adjustment (that made the sheet bounce when the keyboard closed) */}
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
        <Pressable
          style={styles.overlay}
          onPress={close}
          onLayout={(e) => setOverlayHeight(e.nativeEvent.layout.height)}
        >
          {/* Inner Pressable swallows taps so they don't reach the overlay */}
          <Pressable style={sheetStyle} onPress={() => {}} accessibilityViewIsModal>
            {!styles.isLarge && !keyboardOpen && <View style={styles.grabber} />}

            <View style={styles.header}>
              <View style={styles.headerText}>
                <Text style={[styles.title, danger && styles.titleReturn]}>{title}</Text>
                {!!itemName && (
                  <Text style={styles.itemName} numberOfLines={2}>
                    {itemName}
                  </Text>
                )}
                {/* the details make room for the fields while typing */}
                {!!meta && !keyboardOpen && <Text style={styles.meta}>{meta}</Text>}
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

            <ScrollView
              ref={scrollRef}
              contentContainerStyle={styles.body}
              keyboardShouldPersistTaps="handled"
              keyboardDismissMode="none"
              automaticallyAdjustKeyboardInsets={false}
              scrollEventThrottle={16}
              onScroll={(e) => {
                scrollY.current = e.nativeEvent.contentOffset.y;
              }}
              // tapping another field while the keyboard stays open still brings it into view
              onTouchEnd={() => keyboardOpen && setTimeout(() => revealFocusedInput(scrollRef, scrollY), 150)}
            >
              {children}
            </ScrollView>

            {footer && (
              <View style={[styles.footer, !styles.isLarge && !keyboardOpen && { paddingBottom: 14 + insets.bottom }]}>
                {footer}
              </View>
            )}
          </Pressable>
        </Pressable>
      </KeyboardAvoidingView>
    </Modal>
  );
}
