import { useRouter } from "expo-router";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Animated,
  BackHandler,
  KeyboardAvoidingView,
  PanResponder,
  Platform,
  Pressable,
  Text,
  useWindowDimensions,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { getBreakpoints } from "../../constants/colors";
import { logout } from "../../utility/secureStorage";
import Icon from "../common/Icon";
import makeStyles, { COLORS } from "./SupervisorLayout.styles";
import SupervisorSidebar from "./SupervisorSidebar";
import makeSidebarStyles from "./SupervisorSidebar.styles";

/** How far in from the left screen edge a swipe can start the open gesture. */
const EDGE_ZONE = 28;
/** Horizontal travel required before we claim the gesture from a ScrollView. */
const DRAG_THRESHOLD = 8;
/** Fling speed (px/ms) that decides direction regardless of distance. */
const VELOCITY_THRESHOLD = 0.4;

/**
 * SupervisorLayout — the shell for the whole /supervisor section.
 * Mounted once from app/supervisor/_layout.jsx, so sidebar state survives navigation.
 *
 * Phone   (<600)  drawer overlay, opened from the header hamburger or an
 *                 edge swipe; swipe left on the drawer to close
 * Tablet  (600+)  same drawer, wider
 * Desktop (1024+) docked sidebar, collapsible to an icon rail, no gestures
 */
export default function SupervisorLayout({ title, subtitle, right, children }) {
  const { width } = useWindowDimensions();
  const breakpoints = getBreakpoints(width);
  const docked = breakpoints.isDesktop;

  const styles = useMemo(() => makeStyles(getBreakpoints(width)), [width]);
  const sidebarStyles = useMemo(
    () => makeSidebarStyles({ width, ...getBreakpoints(width) }),
    [width],
  );

  const router = useRouter();

  const [open, setOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);

  const sidebarWidth = sidebarStyles.sidebarWidth;

  // 0 = closed, 1 = open. Driven by both the animation and the drag.
  const [anim] = useState(() => new Animated.Value(0));

  // Mirrors the PanResponder reads mid-gesture without re-creating itself.
  // Written and read only in event handlers / effects, never during render.
  const openRef = useRef(false);
  const progressRef = useRef(0);

  useEffect(() => {
    const id = anim.addListener(({ value }) => {
      progressRef.current = value;
    });
    return () => anim.removeListener(id);
  }, [anim]);

  /** Single place that opens / closes the drawer and keeps state in sync. */
  const animateTo = useCallback(
    (toOpen, velocity = 0) => {
      openRef.current = toOpen;
      Animated.spring(anim, {
        toValue: toOpen ? 1 : 0,
        velocity,
        bounciness: 0,
        speed: 14,
        useNativeDriver: Platform.OS !== "web",
      }).start();
      setOpen(toOpen);
    },
    [anim],
  );

  // Rotating to a docked width mid-session must not leave a stale drawer
  // behind. Adjusting state during render is React's recommended pattern for
  // "reset when a prop changes" (no effect, no extra commit).
  const [prevDocked, setPrevDocked] = useState(docked);
  if (docked !== prevDocked) {
    setPrevDocked(docked);
    if (docked) setOpen(false);
  }

  // ...and the drawer's position (external Animated state) follows it.
  useEffect(() => {
    if (docked) {
      openRef.current = false;
      anim.setValue(0);
    }
  }, [docked, anim]);

  // Android back closes the drawer before it pops the route.
  useEffect(() => {
    if (Platform.OS !== "android" || !open) return undefined;
    const sub = BackHandler.addEventListener("hardwareBackPress", () => {
      animateTo(false);
      return true;
    });
    return () => sub.remove();
  }, [open, animateTo]);

  // Clearing the stored session first is what makes logout stick — navigating
  // alone leaves the token in SecureStore and the next launch auto-signs in.
  const handleLogout = useCallback(async () => {
    animateTo(false);
    await logout();
    router.replace("/auth/Login");
  }, [router, animateTo]);

  /* ---------------- swipe gesture ---------------- */

  // PanResponder callbacks only run during touch events, so reading refs in
  // them is safe; the compiler can't see that through PanResponder.create.
  /* eslint-disable react-hooks/refs */
  const panResponder = useMemo(
    () =>
      PanResponder.create({
        // Never claim a plain tap — buttons and list rows must still work.
        onStartShouldSetPanResponder: () => false,

        onMoveShouldSetPanResponder: (evt, g) => {
          if (docked) return false;

          const horizontal = Math.abs(g.dx) > Math.abs(g.dy) * 1.5;
          if (!horizontal || Math.abs(g.dx) < DRAG_THRESHOLD) return false;

          // Open drawer: any leftward drag closes it.
          if (openRef.current) return g.dx < 0;

          // Closed drawer: rightward drag that began near the screen edge.
          return g.dx > 0 && evt.nativeEvent.pageX <= EDGE_ZONE;
        },

        onPanResponderGrant: () => {
          anim.stopAnimation();
        },

        onPanResponderMove: (_evt, g) => {
          const base = openRef.current ? 1 : 0;
          const next = base + g.dx / sidebarWidth;
          anim.setValue(Math.max(0, Math.min(1, next)));
        },

        onPanResponderRelease: (_evt, g) => {
          let shouldOpen;
          if (g.vx > VELOCITY_THRESHOLD) shouldOpen = true;
          else if (g.vx < -VELOCITY_THRESHOLD) shouldOpen = false;
          else shouldOpen = progressRef.current > 0.5;

          animateTo(shouldOpen, g.vx / sidebarWidth);
        },

        onPanResponderTerminate: () => animateTo(openRef.current),
        onPanResponderTerminationRequest: () => false,
      }),
    [docked, sidebarWidth, anim, animateTo],
  );
  /* eslint-enable react-hooks/refs */

  const translateX = anim.interpolate({
    inputRange: [0, 1],
    outputRange: [-sidebarWidth, 0],
    extrapolate: "clamp",
  });

  return (
    <SafeAreaView
      style={styles.root}
      edges={["top", "left", "right"]}
      {...(docked ? {} : panResponder.panHandlers)}
    >
      {docked && (
        <SupervisorSidebar
          collapsed={collapsed}
          onToggleCollapse={() => setCollapsed((c) => !c)}
          onLogout={handleLogout}
        />
      )}

      <KeyboardAvoidingView
        style={styles.main}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <View style={styles.header}>
          {!docked && (
            <Pressable
              onPress={() => animateTo(true)}
              style={styles.menuBtn}
              hitSlop={8}
              accessibilityRole="button"
              accessibilityLabel="Open menu"
            >
              <Icon name="menu" size={styles.iconSize} color={COLORS.navy} />
            </Pressable>
          )}

          <View style={styles.headerTextWrap}>
            <Text style={styles.title} numberOfLines={1}>
              {title}
            </Text>
            {!!subtitle && (
              <Text style={styles.subtitle} numberOfLines={1}>
                {subtitle}
              </Text>
            )}
          </View>

          {right}
        </View>

        <View style={styles.body}>
          <View style={styles.content}>{children}</View>
        </View>
      </KeyboardAvoidingView>

      {/* Drawer, phone and tablet only. Kept mounted so the slide animation
          runs both ways. The scrim is inert while closed; the drawer itself
          stays touchable so a half-dragged drawer responds — when closed it
          sits fully off-screen and can't be hit anyway. */}
      {!docked && (
        <>
          <Animated.View
            pointerEvents={open ? "auto" : "none"}
            style={[styles.scrimWrap, { opacity: anim }]}
          >
            <Pressable
              style={sidebarStyles.scrim}
              onPress={() => animateTo(false)}
              accessibilityRole="button"
              accessibilityLabel="Close menu"
            />
          </Animated.View>

          <Animated.View
            style={[styles.drawer, { transform: [{ translateX }] }]}
          >
            <SupervisorSidebar
              floating
              onClose={() => animateTo(false)}
              onNavigate={() => animateTo(false)}
              onLogout={handleLogout}
            />
          </Animated.View>
        </>
      )}
    </SafeAreaView>
  );
}
