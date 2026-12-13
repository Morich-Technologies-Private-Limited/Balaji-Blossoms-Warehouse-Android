import { useGlobalSearchParams, usePathname, useRouter } from "expo-router";
import { Fragment, useEffect, useMemo, useState } from "react";
import {
  Image,
  Pressable,
  ScrollView,
  Text,
  useWindowDimensions,
  View,
} from "react-native";
import { getBreakpoints } from "../../constants/colors";
import { getCurrentUser } from "../../utility/secureStorage";
import { refreshStockCategories, useStockCategories } from "../../utility/stockCategories";
import Icon from "../common/Icon";
import makeStyles, { COLORS } from "./SupervisorSidebar.styles";

const logo = require("../../../assets/images/balaji_logo.png");

const STOCK_ROUTE = "/supervisor/stock";

export const SUPERVISOR_MENU = [
  {
    key: "stock",
    label: "My Stock",
    hint: "Log usage or return to store",
    icon: "stock",
    route: "/supervisor/stock",
  },
  {
    key: "history",
    label: "History",
    hint: "Usage and returns",
    icon: "history",
    route: "/supervisor/history",
  },
];

/**
 * SupervisorSidebar
 * @param {boolean} collapsed   icon-only rail (desktop)
 * @param {boolean} floating    rendered as an overlay drawer (phone / tablet)
 */
export default function SupervisorSidebar({
  collapsed = false,
  floating = false,
  onNavigate,
  onToggleCollapse,
  onClose,
  onLogout,
}) {
  const { width } = useWindowDimensions();
  const styles = useMemo(
    () => makeStyles({ width, ...getBreakpoints(width) }),
    [width],
  );

  const router = useRouter();
  const pathname = usePathname();

  const [currentUser, setCurrentUser] = useState(null);

  useEffect(() => {
    let alive = true;
    getCurrentUser().then((user) => alive && setCurrentUser(user));
    return () => {
      alive = false;
    };
  }, []);

  // categories with stock (empty ones are never listed); loaded here too so the
  // sub-list is there even before My Stock has been opened
  const categories = useStockCategories();
  const categoryTotal = categories.reduce((sum, c) => sum + c.count, 0);
  const { category: categoryParam } = useGlobalSearchParams();
  const selectedCategory = categories.some((c) => c.key === categoryParam) ? categoryParam : null;

  useEffect(() => {
    refreshStockCategories();
  }, []);

  const go = (route) => {
    if (pathname !== route) router.push(route);
    // "My Stock" itself means all categories
    else if (route === STOCK_ROUTE && selectedCategory) router.replace(route);
    onNavigate?.(route);
  };

  const goCategory = (key) => {
    const href = { pathname: STOCK_ROUTE, params: key ? { category: key } : {} };
    // stay one screen deep while switching categories
    if (pathname === STOCK_ROUTE) router.replace(href);
    else router.push(href);
    onNavigate?.(STOCK_ROUTE);
  };

  const showLabels = !collapsed;

  return (
    <View
      style={[
        styles.sidebar,
        collapsed && styles.sidebarCollapsed,
        floating && styles.sidebarFloating,
      ]}
    >
      {/* Brand: flower mark + wordmark (wordmark hidden when collapsed) */}
      <View style={[styles.brandRow, collapsed && styles.brandRowCollapsed]}>
        <Image
          source={logo}
          resizeMode="contain"
          style={[styles.mark, collapsed && styles.markCollapsed]}
          accessibilityLabel="Balaji Blossoms"
        />

        {showLabels && (
          <View style={styles.brandText}>
            <Text style={styles.brandTitle} numberOfLines={1}>
              BALAJI
            </Text>
            <Text style={styles.brandSubtitle} numberOfLines={1}>
              BLOSSOMS
            </Text>
          </View>
        )}
      </View>

      {/* Toggle: edge tab on desktop, X when floating */}
      {floating ? (
        <Pressable
          onPress={onClose}
          accessibilityRole="button"
          accessibilityLabel="Close menu"
          hitSlop={10}
          style={({ pressed, hovered }) => [
            styles.closeBtn,
            (pressed || hovered) && styles.closeBtnActive,
          ]}
        >
          <Icon name="close" size={22} color={COLORS.onNavy} />
        </Pressable>
      ) : (
        <Pressable
          onPress={onToggleCollapse}
          accessibilityRole="button"
          accessibilityLabel={collapsed ? "Expand menu" : "Collapse menu"}
          hitSlop={10}
          style={({ pressed, hovered }) => [
            styles.edgeToggle,
            (pressed || hovered) && styles.edgeToggleActive,
          ]}
        >
          <Icon
            name={collapsed ? "chevronForward" : "chevronBack"}
            size={18}
            color={COLORS.onNavy}
          />
        </Pressable>
      )}

      {showLabels && <Text style={styles.sectionLabel}>Warehouse</Text>}

      <ScrollView
        contentContainerStyle={styles.menu}
        showsVerticalScrollIndicator={false}
      >
        {SUPERVISOR_MENU.map((item, i) => {
          const active = pathname === item.route;
          return (
            <Fragment key={item.key}>
              <Pressable
                onPress={() => go(item.route)}
                accessibilityRole="button"
                accessibilityState={{ selected: active }}
                accessibilityLabel={item.label}
                style={({ pressed, hovered }) => [
                  styles.item,
                  collapsed && styles.itemCollapsed,
                  (pressed || hovered) && !active && styles.itemHovered,
                  active && styles.itemActive,
                ]}
              >
                {active && <View style={styles.activeBar} />}

                <View style={styles.itemIcon}>
                  <Icon
                    name={item.icon}
                    size={styles.iconSize}
                    color={active ? COLORS.onNavy : COLORS.onNavyMuted}
                  />
                </View>

                {showLabels && (
                  <View style={styles.itemTextWrap}>
                    <Text
                      style={[styles.itemLabel, active && styles.itemLabelActive]}
                      numberOfLines={1}
                    >
                      {item.label}
                    </Text>
                  </View>
                )}
              </Pressable>

              {/* My Stock sub-list: All + categories of products held right now */}
              {showLabels && item.key === "stock" && categories.length > 0 && (
                <View style={styles.subList}>
                  {[{ key: null, name: "All", count: categoryTotal }, ...categories].map((sub) => {
                    const subActive = active && (sub.key ?? null) === (selectedCategory ?? null);
                    return (
                      <Pressable
                        key={sub.key ?? "all"}
                        onPress={() => goCategory(sub.key)}
                        accessibilityRole="button"
                        accessibilityState={{ selected: subActive }}
                        accessibilityLabel={`My Stock: ${sub.name}`}
                        style={({ pressed, hovered }) => [
                          styles.subItem,
                          (pressed || hovered) && !subActive && styles.itemHovered,
                          subActive && styles.subItemActive,
                        ]}
                      >
                        <View style={[styles.subDot, subActive && styles.subDotActive]} />
                        <Text
                          style={[styles.subLabel, subActive && styles.subLabelActive]}
                          numberOfLines={1}
                        >
                          {sub.name}
                        </Text>
                        <Text style={[styles.subCount, subActive && styles.subCountActive]}>
                          {sub.count}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              )}

              {showLabels && i < SUPERVISOR_MENU.length - 1 && (
                <View style={styles.itemDivider} />
              )}
            </Fragment>
          );
        })}
      </ScrollView>

      {/* Footer */}
      <View style={styles.footer}>
        <Pressable
          onPress={onLogout}
          accessibilityRole="button"
          accessibilityLabel="Log out"
          style={({ pressed, hovered }) => [
            styles.logoutBtn,
            collapsed && styles.logoutBtnCollapsed,
            (pressed || hovered) && styles.logoutBtnPressed,
          ]}
        >
          <Icon name="logout" size={styles.iconSize} color="#FFF" />
          {showLabels && <Text style={styles.logoutLabel}>Log out</Text>}
        </Pressable>

        {showLabels && (
          <View style={styles.footerMeta}>
            {!!currentUser?.name && (
              <Text style={styles.footerName} numberOfLines={1}>
                {currentUser.name}
              </Text>
            )}
            {!!currentUser?.storeName && (
              <Text style={styles.footerStore} numberOfLines={1}>
                {currentUser.storeName}
              </Text>
            )}
            <Text style={styles.footerCopy}>
              © {new Date().getFullYear()} All Rights Reserved
            </Text>
          </View>
        )}
      </View>
    </View>
  );
}
