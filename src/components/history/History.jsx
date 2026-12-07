import { useEffect, useState } from "react";
import {
  FlatList,
  RefreshControl,
  Text,
  useWindowDimensions,
  View,
} from "react-native";

import { fetchMyMovements } from "../../api/supervisorApi";
import { COLORS, getBreakpoints } from "../../constants/colors";
import { formatDate } from "../../utility/dates";
import { notify } from "../../utility/feedback";
import { isGridSpacer, padGrid } from "../../utility/grid";
import { MOVEMENT_LABEL, MOVEMENT_TONE, qty } from "../../utility/stockRules";
import { formatQuantity, UNIT_LABEL } from "../../utility/units";
import EmptyState from "../common/EmptyState";
import SearchBar from "../common/SearchBar";
import { makeStyles } from "./History.styles";

const kindLabel = (type) => MOVEMENT_LABEL[type] || type;

const fetchHistory = async () => toEntries((await fetchMyMovements())?.payload || []);

const partyText = (m) =>
  [m.counterpartyName, m.counterpartyStoreName].filter(Boolean).join(" · ") || null;

// Stock history rows (one per product line, newest first) -> entries: lines of the same
// action share a reference and type. Each line carries its stock / used / damaged change and balances.
function toEntries(movements) {
  const entries = [];
  const byKey = new Map();
  for (const m of movements) {
    const key = `${m.referenceId || `row-${m.id}`}|${m.movementType}`;
    let entry = byKey.get(key);
    if (!entry) {
      entry = {
        key,
        kind: m.movementType,
        dateLabel: formatDate(m.date),
        reference: m.referenceId,
        party: partyText(m),
        remark: m.remark,
        lines: [],
      };
      byKey.set(key, entry);
      entries.push(entry);
    }
    entry.lines.push(m);
  }
  return entries;
}

const matches = (key, entry) =>
  !key ||
  String(entry.reference || "").toLowerCase().includes(key) ||
  entry.party?.toLowerCase().includes(key) ||
  kindLabel(entry.kind).toLowerCase().includes(key) ||
  entry.lines.some(
    (line) =>
      String(line.productId).includes(key) ||
      line.productName?.toLowerCase().includes(key),
  );

// History: everything that changed the supervisor's stock — received (store / supervisor / claim),
// used, regenerated, damaged, returned, sent on and damage returns.
export default function History() {
  const { width } = useWindowDimensions();
  const breakpoints = getBreakpoints(width);
  const styles = makeStyles(breakpoints);

  // phone: cards · tablet: 2-column grid · desktop: table
  const mode = breakpoints.isDesktop
    ? "table"
    : breakpoints.isTablet
      ? "grid"
      : "list";

  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [search, setSearch] = useState("");

  const load = async () => {
    try {
      setEntries(await fetchHistory());
    } catch (error) {
      notify("Error", error.message || "Failed to load history");
    }
  };

  useEffect(() => {
    let alive = true;
    fetchHistory()
      .then((list) => alive && setEntries(list))
      .catch((error) =>
        notify("Error", error.message || "Failed to load history"),
      )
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
  const visible = entries.filter((entry) => matches(key, entry));

  /* ---------------- pieces ---------------- */

  const renderKindBadge = (entry) => {
    const tone = MOVEMENT_TONE[entry.kind];
    return (
      <View style={[styles.badge, tone === "in" ? styles.badgeIn : tone === "out" ? styles.badgeOut : null]}>
        <Text
          style={[styles.badgeText, tone === "in" ? styles.positive : tone === "out" ? styles.negative : null]}
          numberOfLines={1}
        >
          {kindLabel(entry.kind)}
        </Text>
      </View>
    );
  };

  // one block per item: name, then per column the change (+ / −) and the balance after it
  const renderLines = (entry) => {
    const column = (label, change, after) => {
      const n = qty(change);
      return [
        label,
        n === 0 ? after : change,
        n > 0 ? styles.positive : n < 0 ? styles.negative : null,
        n > 0 ? "+" : n < 0 ? "−" : "",
        n === 0 ? null : after,
      ];
    };
    const stats = (line) => [
      column("Stock", line.stockChange, line.stockAfter),
      column("Used", line.usedChange, line.usedAfter),
      column("Damaged", line.damagedChange, line.damagedAfter),
    ];

    return entry.lines.map((line, index) => (
      <View key={index} style={styles.line}>
        <Text style={styles.lineName}>
          {line.productName}{" "}
          <Text style={styles.linePacking}>
            ({line.packingSize} {UNIT_LABEL[line.packingUnit]})
          </Text>
        </Text>

        <View style={styles.statRow}>
          {stats(line).map(([label, quantity, tone, sign, after]) => (
            <View key={label} style={styles.stat}>
              <Text style={styles.statLabel} numberOfLines={1}>
                {label}
              </Text>
              <Text
                style={[styles.statValue, tone]}
                numberOfLines={1}
                adjustsFontSizeToFit
              >
                {sign}
                {formatQuantity(Math.abs(qty(quantity)), line.packingUnit)}
              </Text>
              {after !== null && (
                <Text style={styles.statLabel} numberOfLines={1}>
                  → {formatQuantity(qty(after), line.packingUnit)}
                </Text>
              )}
            </View>
          ))}
        </View>
      </View>
    ));
  };

  const renderEntryCard = (entry) => (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        {renderKindBadge(entry)}
        <Text style={styles.date}>{entry.dateLabel}</Text>
      </View>

      <View style={styles.metaRow}>
        {!!entry.reference && (
          <View style={styles.chip}>
            <Text style={styles.chipText}>#{entry.reference}</Text>
          </View>
        )}
        {!!entry.party && (
          <View style={styles.chip}>
            <Text style={styles.chipText}>{entry.party}</Text>
          </View>
        )}
      </View>

      {renderLines(entry)}

      {!!entry.remark && <Text style={styles.remark}>“{entry.remark}”</Text>}
    </View>
  );

  const renderCard = ({ item }) =>
    isGridSpacer(item) ? (
      <View style={styles.gridSpacer} />
    ) : (
      renderEntryCard(item)
    );

  const renderRow = ({ item }) => (
    <View style={styles.tr}>
      <Text style={[styles.td, styles.colDate]}>{item.dateLabel}</Text>
      <View style={styles.colType}>{renderKindBadge(item)}</View>
      <Text style={[styles.td, styles.colRef]}>{item.reference || "-"}</Text>
      <Text style={[styles.td, styles.colParty]}>
        {item.party || item.remark || "-"}
      </Text>
      <View style={styles.colItems}>{renderLines(item)}</View>
    </View>
  );

  const empty = (
    <EmptyState
      loading={loading}
      text={key ? "No matching entries." : "No entries yet."}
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
          placeholder="Search by item, reference, store or person"
        />
      </View>

      {mode === "table" ? (
        <View style={styles.table}>
          <View style={styles.tableHead}>
            <Text style={[styles.th, styles.colDate]}>Date</Text>
            <Text style={[styles.th, styles.colType]}>Type</Text>
            <Text style={[styles.th, styles.colRef]}>Reference</Text>
            <Text style={[styles.th, styles.colParty]}>From / To</Text>
            <Text style={[styles.th, styles.colItems, { textAlign: "left" }]}>
              Items
            </Text>
          </View>
          <FlatList
            data={visible}
            keyExtractor={(item) => item.key}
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
          keyExtractor={(item) => item.spacerKey ?? item.key}
          renderItem={renderCard}
          contentContainerStyle={styles.listContent}
          ListEmptyComponent={empty}
          refreshControl={refreshControl}
          keyboardShouldPersistTaps="handled"
        />
      )}
    </View>
  );
}
