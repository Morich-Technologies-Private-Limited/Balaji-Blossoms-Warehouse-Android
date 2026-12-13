import { useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import {
  FlatList,
  Pressable,
  RefreshControl,
  Text,
  useWindowDimensions,
  View,
} from "react-native";

import { fetchMyInventory } from "../../api/supervisorApi";
import { COLORS, getBreakpoints } from "../../constants/colors";
import { notify } from "../../utility/feedback";
import { isGridSpacer, padGrid } from "../../utility/grid";
import { categoryKey, isHeld, publishStockCategories } from "../../utility/stockCategories";
import { canDo, qty } from "../../utility/stockRules";
import { formatQuantity, UNIT_LABEL } from "../../utility/units";
import EmptyState from "../common/EmptyState";
import Icon from "../common/Icon";
import SearchBar from "../common/SearchBar";
import ClaimModal from "./ClaimModal";
import FetchSupervisorModal from "./FetchSupervisorModal";
import { makeStyles } from "./MyStock.styles";
import StockActionModal from "./StockActionModal";

const fetchStock = async () => (await fetchMyInventory())?.payload || [];

const matches = (key, item) =>
  !key ||
  String(item.productId).includes(key) ||
  item.productName?.toLowerCase().includes(key);

// My Stock: what the supervisor holds in three columns (stock / used / damaged) with the row actions,
// plus Fetch Supervisor and Claim to bring stock in.
export default function MyStock() {
  const { width } = useWindowDimensions();
  const breakpoints = getBreakpoints(width);
  const styles = makeStyles(breakpoints);

  // phone: cards · tablet: 2-column grid · desktop: table
  const mode = breakpoints.isDesktop
    ? "table"
    : breakpoints.isTablet
      ? "grid"
      : "list";

  const { category } = useLocalSearchParams();
  const [inventory, setInventory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [search, setSearch] = useState("");
  const [modal, setModal] = useState(null); // { item, mode, sourceSupervisor? }
  const [panel, setPanel] = useState(null); // 'fetch' | 'claim'

  const load = async () => {
    try {
      setInventory(await fetchStock());
    } catch (error) {
      notify("Error", error.message || "Failed to load stock");
    }
  };

  useEffect(() => {
    let alive = true;
    fetchStock()
      .then((stock) => alive && setInventory(stock))
      .catch((error) => notify("Error", error.message || "Failed to load stock"))
      .finally(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
  }, []);

  const onRefresh = async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  };

  const done = async () => {
    setModal(null);
    setPanel(null);
    await load();
  };

  // drawer sub-list: categories of what is held right now
  useEffect(() => {
    if (!loading) publishStockCategories(inventory);
  }, [inventory, loading]);

  const key = search.trim().toLowerCase();
  // only items that still hold something (the backend already leaves the rest out)
  const held = inventory.filter(isHeld);
  // a category picked in the drawer; ignored once nothing of it is held any more
  const activeCategory = category && held.some((item) => categoryKey(item) === category) ? category : null;
  const visible = held.filter(
    (item) => matches(key, item) && (!activeCategory || categoryKey(item) === activeCategory),
  );

  const ACTIONS = [
    { mode: "use", label: "Use", icon: "use", style: "useBtn", text: "useText", color: "#FFFFFF", show: (item) => item.usable !== false },
    { mode: "regenerate", label: "Regenerate", icon: "regenerate", style: "transferBtn", text: "transferText", color: COLORS.navy, show: (item) => !!item.regenerable },
    { mode: "damage", label: "Damage", icon: "damage", style: "damageBtn", text: "damageText", color: COLORS.orange, show: () => true },
    { mode: "return", label: "Return", icon: "undo", style: "returnBtn", text: "returnText", color: COLORS.negative, show: () => true },
    { mode: "transfer", label: "Transfer", icon: "transfer", style: "transferBtn", text: "transferText", color: COLORS.navy, show: () => true },
  ];

  const renderActions = (item, inTable) => (
    <View style={inTable ? styles.actionsTable : styles.actions}>
      {ACTIONS.filter((action) => action.show(item)).map((action) => {
        const enabled = canDo(item, action.mode);
        return (
          <Pressable
            key={action.mode}
            onPress={() => setModal({ item, mode: action.mode })}
            disabled={!enabled}
            accessibilityRole="button"
            accessibilityLabel={`${action.label} ${item.productName}`}
            style={({ pressed }) => [
              styles[action.style],
              pressed && styles.btnPressed,
              !enabled && styles.btnDisabled,
            ]}
          >
            <Icon name={action.icon} size={styles.btnIconSize} color={action.color} />
            <Text style={styles[action.text]} numberOfLines={1}>
              {action.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );

  const columns = (item) => [
    ["Stock", qty(item.stockQuantity), styles.positive],
    ["Used", qty(item.usedQuantity), styles.used],
    ["Damaged", qty(item.damagedQuantity), styles.negative],
  ];

  const renderCard = ({ item }) => {
    if (isGridSpacer(item)) return <View style={styles.gridSpacer} />;
    return (
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <Text style={styles.cardTitle}>{item.productName}</Text>
        </View>

        <View style={styles.metaRow}>
          <View style={styles.chip}>
            <Text style={styles.chipText}>#{item.productId}</Text>
          </View>
          <View style={styles.chip}>
            <Text style={styles.chipText}>
              {item.packingSize} {UNIT_LABEL[item.packingUnit]}
            </Text>
          </View>
          <View style={styles.chip}>
            <Text style={styles.chipText}>
              {item.categoryName || "No category"} • {item.regenerable ? "Reusable" : "Single use"}
            </Text>
          </View>
        </View>

        <View style={styles.statRow}>
          {columns(item).map(([label, value, tone]) => (
            <View key={label} style={styles.stat}>
              <Text style={styles.statLabel}>{label}</Text>
              <Text style={[styles.statValue, value > 0 ? tone : styles.muted]} numberOfLines={1} adjustsFontSizeToFit>
                {formatQuantity(value, item.packingUnit)}
              </Text>
            </View>
          ))}
        </View>
        {qty(item.pendingDamageReturnQuantity) > 0 && (
          <Text style={styles.cardMeta}>
            {formatQuantity(item.pendingDamageReturnQuantity, item.packingUnit)} damaged awaiting store approval
          </Text>
        )}

        {renderActions(item, false)}
      </View>
    );
  };

  const renderRow = ({ item }) => (
    <View style={styles.tr}>
      <Text style={[styles.td, styles.colCode]}>{item.productId}</Text>
      <Text style={[styles.td, styles.colName]}>
        {item.productName}
        {"\n"}
        <Text style={styles.cardMeta}>{item.categoryName || "No category"}</Text>
      </Text>
      <Text style={[styles.td, styles.colPacking]}>
        {item.packingSize} {UNIT_LABEL[item.packingUnit]}
      </Text>
      {columns(item).map(([label, value, tone]) => (
        <Text key={label} style={[styles.td, styles.colQty, value > 0 ? tone : styles.muted]}>
          {formatQuantity(value, item.packingUnit)}
        </Text>
      ))}
      <View style={styles.colAction}>{renderActions(item, true)}</View>
    </View>
  );

  const empty = (
    <EmptyState
      loading={loading}
      text={held.length ? (activeCategory ? "No matching stock in this category." : "No matching stock.") : "No stock available."}
    />
  );

  const refreshControl = (
    <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[COLORS.navy]} tintColor={COLORS.navy} />
  );

  return (
    <View style={styles.screen}>
      <View style={styles.toolbar}>
        <SearchBar value={search} onChangeText={setSearch} placeholder="Search by item code or name" />
        <View style={styles.importRow}>
          <Pressable
            onPress={() => setPanel("fetch")}
            accessibilityRole="button"
            style={({ pressed }) => [styles.transferBtn, styles.importBtn, pressed && styles.btnPressed]}
          >
            <Icon name="download" size={styles.btnIconSize} color={COLORS.navy} />
            <Text style={styles.transferText} numberOfLines={1}>
              Fetch Supervisor
            </Text>
          </Pressable>
          <Pressable
            onPress={() => setPanel("claim")}
            accessibilityRole="button"
            style={({ pressed }) => [styles.transferBtn, styles.importBtn, pressed && styles.btnPressed]}
          >
            <Icon name="add" size={styles.btnIconSize} color={COLORS.navy} />
            <Text style={styles.transferText} numberOfLines={1}>
              Claim
            </Text>
          </Pressable>
        </View>
      </View>

      {mode === "table" ? (
        <View style={styles.table}>
          <View style={styles.tableHead}>
            <Text style={[styles.th, styles.colCode]}>Item Code</Text>
            <Text style={[styles.th, styles.colName]}>Item Name</Text>
            <Text style={[styles.th, styles.colPacking]}>Packing</Text>
            <Text style={[styles.th, styles.colQty]}>Stock</Text>
            <Text style={[styles.th, styles.colQty]}>Used</Text>
            <Text style={[styles.th, styles.colQty]}>Damaged</Text>
            <Text style={[styles.th, styles.colAction]}>Action</Text>
          </View>
          <FlatList
            data={visible}
            keyExtractor={(item) => String(item.supervisorInventoryId)}
            renderItem={renderRow}
            ListEmptyComponent={empty}
            refreshControl={refreshControl}
          />
        </View>
      ) : (
        <FlatList
          // numColumns can't change on the fly — remount when the layout flips
          key={mode}
          data={mode === "grid" ? padGrid(visible, 2) : visible}
          numColumns={mode === "grid" ? 2 : 1}
          columnWrapperStyle={mode === "grid" ? styles.gridRow : undefined}
          keyExtractor={(item) => item.spacerKey ?? String(item.supervisorInventoryId)}
          renderItem={renderCard}
          contentContainerStyle={styles.listContent}
          ListEmptyComponent={empty}
          refreshControl={refreshControl}
          keyboardShouldPersistTaps="handled"
        />
      )}

      {modal && (
        <StockActionModal
          item={modal.item}
          mode={modal.mode}
          sourceSupervisor={modal.sourceSupervisor}
          onClose={() => setModal(null)}
          onDone={done}
        />
      )}

      {panel === "fetch" && !modal && (
        <FetchSupervisorModal
          onClose={() => setPanel(null)}
          onPick={(item, sourceSupervisor) => setModal({ item, mode: "fetch", sourceSupervisor })}
        />
      )}

      {panel === "claim" && <ClaimModal onClose={() => setPanel(null)} onDone={done} />}
    </View>
  );
}
