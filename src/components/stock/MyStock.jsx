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
import { formatQuantity, UNIT_LABEL } from "../../utility/units";
import EmptyState from "../common/EmptyState";
import Icon from "../common/Icon";
import SearchBar from "../common/SearchBar";
import { makeStyles } from "./MyStock.styles";
import StockActionModal from "./StockActionModal";

const fetchStock = async () => (await fetchMyInventory())?.payload || [];

const matches = (key, item) =>
  !key ||
  String(item.productId).includes(key) ||
  item.productName?.toLowerCase().includes(key);

// My Stock: everything the supervisor holds, with Use / Return / Transfer per item.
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

  const [inventory, setInventory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [search, setSearch] = useState("");
  const [modal, setModal] = useState(null); // { item, mode: 'use' | 'return' | 'transfer' }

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

  const key = search.trim().toLowerCase();
  // items with nothing left are hidden
  const inStock = inventory.filter((item) => item.availableQuantity > 0);
  const visible = inStock.filter((item) => matches(key, item));

  const renderActions = (item, inTable) => (
    <View style={inTable ? styles.actionsTable : styles.actions}>
      <Pressable
        onPress={() => setModal({ item, mode: "use" })}
        accessibilityRole="button"
        accessibilityLabel={`Log usage for ${item.productName}`}
        style={({ pressed }) => [styles.useBtn, pressed && styles.btnPressed]}
      >
        <Icon name="use" size={styles.btnIconSize} color="#FFFFFF" />
        <Text style={styles.useText} numberOfLines={1}>
          Use
        </Text>
      </Pressable>

      <Pressable
        onPress={() => setModal({ item, mode: "return" })}
        accessibilityRole="button"
        accessibilityLabel={`Return ${item.productName} to store`}
        style={({ pressed }) => [styles.returnBtn, pressed && styles.btnPressed]}
      >
        <Icon name="undo" size={styles.btnIconSize} color={COLORS.negative} />
        <Text style={styles.returnText} numberOfLines={1}>
          Return
        </Text>
      </Pressable>

      <Pressable
        onPress={() => setModal({ item, mode: "transfer" })}
        accessibilityRole="button"
        accessibilityLabel={`Transfer ${item.productName} to another supervisor`}
        style={({ pressed }) => [styles.transferBtn, pressed && styles.btnPressed]}
      >
        <Icon name="transfer" size={styles.btnIconSize} color={COLORS.navy} />
        <Text style={styles.transferText} numberOfLines={1}>
          Transfer
        </Text>
      </Pressable>
    </View>
  );

  const renderCard = ({ item }) => {
    if (isGridSpacer(item)) return <View style={styles.gridSpacer} />;
    return renderStockCard(item);
  };

  const renderStockCard = (item) => (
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
      </View>

      <View style={styles.stat}>
        <Text style={styles.statLabel}>Available</Text>
        <Text style={[styles.statValue, styles.positive]} numberOfLines={1}>
          {formatQuantity(item.availableQuantity, item.packingUnit)}
        </Text>
      </View>

      {renderActions(item, false)}
    </View>
  );

  const renderRow = ({ item }) => (
    <View style={styles.tr}>
      <Text style={[styles.td, styles.colCode]}>{item.productId}</Text>
      <Text style={[styles.td, styles.colName]}>{item.productName}</Text>
      <Text style={[styles.td, styles.colPacking]}>
        {item.packingSize} {UNIT_LABEL[item.packingUnit]}
      </Text>
      <Text style={[styles.td, styles.colAvailable, styles.positive]}>
        {formatQuantity(item.availableQuantity, item.packingUnit)}
      </Text>
      <View style={styles.colAction}>{renderActions(item, true)}</View>
    </View>
  );

  const empty = (
    <EmptyState
      loading={loading}
      text={inStock.length ? "No matching stock." : "No stock available."}
    />
  );

  const refreshControl = (
    <RefreshControl
      refreshing={refreshing}
      onRefresh={onRefresh}
      colors={[COLORS.navy]}
      tintColor={COLORS.navy}
    />
  );

  return (
    <View style={styles.screen}>
      <View style={styles.toolbar}>
        <SearchBar
          value={search}
          onChangeText={setSearch}
          placeholder="Search by item code or name"
        />
      </View>

      {mode === "table" ? (
        <View style={styles.table}>
          <View style={styles.tableHead}>
            <Text style={[styles.th, styles.colCode]}>Item Code</Text>
            <Text style={[styles.th, styles.colName]}>Item Name</Text>
            <Text style={[styles.th, styles.colPacking]}>Packing</Text>
            <Text style={[styles.th, styles.colAvailable]}>Available</Text>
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
          keyExtractor={(item) =>
            item.spacerKey ?? String(item.supervisorInventoryId)
          }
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
          onClose={() => setModal(null)}
          onDone={async () => {
            setModal(null);
            await load();
          }}
        />
      )}
    </View>
  );
}
