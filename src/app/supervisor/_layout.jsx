import { Stack, useGlobalSearchParams, usePathname } from "expo-router";
import { useStockCategories } from "../../utility/stockCategories";
import RequireAuth from "../../components/auth/RequireAuth";
import SupervisorLayout from "../../components/sidebars/SupervisorLayout";
import { SUPERVISOR_MENU } from "../../components/sidebars/SupervisorSidebar";

/**
 * SupervisorLayout lives here rather than inside each screen, so the sidebar
 * mounts once for the whole /supervisor section.
 *
 * RequireAuth wraps the layout, so a signed-out (or expired) supervisor never
 * sees the sidebar — they're redirected to login before it renders.
 */
export default function SupervisorStackLayout() {
  const pathname = usePathname();
  const active = SUPERVISOR_MENU.find((item) => item.route === pathname);
  // My Stock filtered from the drawer's category sub-list
  const { category } = useGlobalSearchParams();
  const categories = useStockCategories();
  const activeCategory = active?.key === "stock" ? categories.find((c) => c.key === category) : null;

  return (
    <RequireAuth>
      <SupervisorLayout
        title={active?.label ?? "Warehouse"}
        subtitle={activeCategory ? `Category: ${activeCategory.name}` : active?.hint}
      >
        <Stack
          screenOptions={{
            headerShown: false,
            animation: "fade",
            contentStyle: { backgroundColor: "transparent" },
          }}
        />
      </SupervisorLayout>
    </RequireAuth>
  );
}
