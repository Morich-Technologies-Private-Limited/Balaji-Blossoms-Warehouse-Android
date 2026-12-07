import { SymbolView } from "expo-symbols";

// One name per icon used in the app -> SF Symbol (iOS) + Material Symbol (Android / web).
const ICONS = {
  person: { ios: "person", android: "person" },
  phone: { ios: "iphone", android: "smartphone" },
  lock: { ios: "lock", android: "lock" },
  eye: { ios: "eye", android: "visibility" },
  eyeOff: { ios: "eye.slash", android: "visibility_off" },
  menu: { ios: "line.3.horizontal", android: "menu" },
  close: { ios: "xmark", android: "close" },
  logout: { ios: "rectangle.portrait.and.arrow.right", android: "logout" },
  stock: { ios: "shippingbox", android: "inventory_2" },
  history: { ios: "clock.arrow.circlepath", android: "history" },
  search: { ios: "magnifyingglass", android: "search" },
  use: { ios: "list.clipboard", android: "assignment" },
  undo: { ios: "arrow.uturn.backward", android: "undo" },
  transfer: { ios: "arrow.left.arrow.right", android: "swap_horiz" },
  empty: { ios: "tray", android: "inbox" },
  chevronBack: { ios: "chevron.left", android: "chevron_left" },
  chevronForward: { ios: "chevron.right", android: "chevron_right" },
  chevronDown: { ios: "chevron.down", android: "expand_more" },
  chevronUp: { ios: "chevron.up", android: "expand_less" },
  check: { ios: "checkmark", android: "check" },
  regenerate: { ios: "arrow.triangle.2.circlepath", android: "autorenew" },
  damage: { ios: "exclamationmark.triangle", android: "warning" },
  download: { ios: "tray.and.arrow.down", android: "download" },
  add: { ios: "plus.circle", android: "add_circle" },
};

export default function Icon({ name, size = 20, color }) {
  const symbol = ICONS[name];
  return (
    <SymbolView
      name={{ ios: symbol.ios, android: symbol.android, web: symbol.android }}
      size={size}
      tintColor={color}
    />
  );
}
