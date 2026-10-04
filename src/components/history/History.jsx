import { useEffect, useState } from "react";
import {
  FlatList,
  RefreshControl,
  Text,
  useWindowDimensions,
  View,
} from "react-native";

import {
  fetchMyInventory,
  fetchMyTransferHistory,
  fetchMyUsage,
} from "../../api/supervisorApi";
import { COLORS, getBreakpoints } from "../../constants/colors";
import { formatDate } from "../../utility/dates";
import { notify } from "../../utility/feedback";
import { isGridSpacer, padGrid } from "../../utility/grid";
import { getCurrentUser } from "../../utility/secureStorage";
import { formatQuantity, round3, UNIT_LABEL } from "../../utility/units";
import EmptyState from "../common/EmptyState";
import SearchBar from "../common/SearchBar";
import { makeStyles } from "./History.styles";

// Every kind of entry on the supervisor's account. `incoming` = stock added to the supervisor.
const KINDS = {
  received: { label: "Received from Store", incoming: true },
  receivedSupervisor: { label: "Received from Supervisor", incoming: true },
  used: { label: "Used", incoming: false },
  returned: { label: "Returned to Store", incoming: false },
  sent: { label: "Sent to Supervisor", incoming: false },
};

const fetchHistory = async () => {
  const [usageRes, transferRes, inventoryRes, user] = await Promise.all([
    fetchMyUsage(),
    fetchMyTransferHistory(),
    fetchMyInventory(),
    getCurrentUser(),
  ]);
  const entries = toEntries(
    usageRes?.payload || [],
    transferRes?.payload || [],
    user,
  );
  return withBalances(entries, inventoryRes?.payload || []);
};

const stockKey = (item) =>
  `${item.productId}|${item.packingSize}|${item.packingUnit}`;

// Transfer records only store the store's balance, not the supervisor's, so the
// supervisor's own balance is rebuilt here: start from today's stock and walk
// back through the entries (newest first), undoing each one.
function withBalances(entries, inventory) {
  const running = new Map(
    inventory.map((item) => [stockKey(item), item.availableQuantity || 0]),
  );

  return entries.map((entry) => {
    const incoming = KINDS[entry.kind].incoming;
    const lines = entry.lines.map((line) => {
      const key = stockKey(line);
      const remaining = round3(running.get(key) ?? 0);
      const quantity = line.quantity || 0;
      const balance = round3(incoming ? remaining - quantity : remaining + quantity);
      running.set(key, balance);
      return { ...line, balance, remaining };
    });
    return { ...entry, lines };
  });
}

const isSupervisor = (party) => party?.role === "SUPERVISOR";

const partyText = (party) =>
  [party?.name, party?.storeName].filter(Boolean).join(" · ") || "-";

const stockQuantity = (stock) =>
  stock.transferType === "IN" ? stock.incomingQuantity : stock.outgoingQuantity;

// Usage + all transfer records -> one list of entries, newest first.
function toEntries(usageList, transferList, user) {
  const me = String(user?.supervisorId ?? "");

  const usage = usageList.map((u) => ({
    key: `usage-${u.id}`,
    kind: "used",
    time: new Date(u.date).getTime() || 0,
    dateLabel: formatDate(u.date),
    reference: u.usageReferenceId,
    party: null,
    remark: u.remark,
    lines: [
      {
        productId: u.productId,
        productName: u.productName,
        packingSize: u.packingSize,
        packingUnit: u.packingUnit,
        quantity: u.usageQuantity,
      },
    ],
  }));

  const transfers = transferList.map((t) => {
    const sentByMe =
      isSupervisor(t.senderDetails) && String(t.senderDetails.userId) === me;
    const betweenSupervisors =
      isSupervisor(t.senderDetails) && isSupervisor(t.receiverDetails);

    const kind = betweenSupervisors
      ? sentByMe
        ? "sent"
        : "receivedSupervisor"
      : sentByMe
        ? "returned"
        : "received";

    return {
      key: `transfer-${t.transferId}`,
      kind,
      time: new Date(t.transferDate).getTime() || 0,
      dateLabel: `${formatDate(t.transferDate)} ${t.transferTime || ""}`.trim(),
      reference: t.transferId,
      party: partyText(sentByMe ? t.receiverDetails : t.senderDetails),
      remark: null,
      lines: (t.stockDetails || []).map((s) => ({
        productId: s.productId,
        productName: s.productName,
        packingSize: s.packingSize,
        packingUnit: s.packingUnit,
        quantity: stockQuantity(s),
      })),
    };
  });

  return [...usage, ...transfers].sort((a, b) => b.time - a.time);
}

const matches = (key, entry) =>
  !key ||
  String(entry.reference || "").toLowerCase().includes(key) ||
  entry.party?.toLowerCase().includes(key) ||
  KINDS[entry.kind].label.toLowerCase().includes(key) ||
  entry.lines.some(
    (line) =>
      String(line.productId).includes(key) ||
      line.productName?.toLowerCase().includes(key),
  );

// History: one page with everything on the supervisor's account — stock received
// (from the store or another supervisor), used, returned to the store and sent on.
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
    const incoming = KINDS[entry.kind].incoming;
    return (
      <View style={[styles.badge, incoming ? styles.badgeIn : styles.badgeOut]}>
        <Text
          style={[styles.badgeText, incoming ? styles.positive : styles.negative]}
          numberOfLines={1}
        >
          {KINDS[entry.kind].label}
        </Text>
      </View>
    );
  };

  // one block per item: name, then Current → Incoming (green) / Outgoing (red) → Remaining
  const renderLines = (entry) => {
    const { incoming } = KINDS[entry.kind];
    const stats = (line) => [
      ["Current", line.balance],
      [
        incoming ? "Incoming" : "Outgoing",
        line.quantity,
        incoming ? styles.positive : styles.negative,
        incoming ? "+" : "−",
      ],
      ["Remaining", line.remaining],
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
          {stats(line).map(([label, quantity, tone, sign = ""]) => (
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
                {formatQuantity(quantity, line.packingUnit)}
              </Text>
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
