import { Alert, Platform } from "react-native";

// Alert.alert is a no-op on react-native-web, so the web build falls back to
// the browser dialogs.
const isWeb = Platform.OS === "web";

export const notify = (title, message) => {
  if (isWeb) {
    window.alert(message ? `${title}\n\n${message}` : title);
    return;
  }
  Alert.alert(title, message);
};

// Resolves true when the user confirms.
export const confirmAction = (
  title,
  message,
  { confirmText = "OK", danger = false } = {},
) => {
  if (isWeb) {
    return Promise.resolve(window.confirm(`${title}\n\n${message}`));
  }

  return new Promise((resolve) => {
    Alert.alert(
      title,
      message,
      [
        { text: "Cancel", style: "cancel", onPress: () => resolve(false) },
        {
          text: confirmText,
          style: danger ? "destructive" : "default",
          onPress: () => resolve(true),
        },
      ],
      { cancelable: true, onDismiss: () => resolve(false) },
    );
  });
};
