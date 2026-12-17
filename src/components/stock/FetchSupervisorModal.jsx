import { useEffect, useState } from "react";
import { ActivityIndicator, Pressable, Text, useWindowDimensions, View } from "react-native";

import { fetchOtherSupervisorInventory, fetchStores, fetchSupervisors } from "../../api/supervisorApi";
import { COLORS, getBreakpoints } from "../../constants/colors";
import { notify } from "../../utility/feedback";
import { getCurrentUser } from "../../utility/secureStorage";
import { canDo, qty } from "../../utility/stockRules";
import { formatQuantity, UNIT_LABEL } from "../../utility/units";
import Dropdown from "../common/Dropdown";
import Icon from "../common/Icon";
import SearchBar from "../common/SearchBar";
import ModalSheet from "./ModalSheet";
import { makeStyles } from "./StockActionModal.styles";

const matches = (key, item) =>
  !key ||
  String(item.productId).includes(key) ||
  item.productName?.toLowerCase().includes(key);

/**
 * Fetch Supervisor: pick a store and supervisor, see what they hold and pick the item to pull.
 * onPick(item, supervisor) opens the fetch quantity sheet for that row.
 */
export default function FetchSupervisorModal({ onClose, onPick }) {
  const { width } = useWindowDimensions();
  const styles = makeStyles(getBreakpoints(width));

  const [stores, setStores] = useState([]);
  const [loadingStores, setLoadingStores] = useState(true);
  const [storeId, setStoreId] = useState(null);
  const [supervisors, setSupervisors] = useState([]);
  const [loadingSupervisors, setLoadingSupervisors] = useState(false);
  const [supervisorId, setSupervisorId] = useState(null);
  const [stock, setStock] = useState([]);
  const [loadingStock, setLoadingStock] = useState(false);
  const [search, setSearch] = useState("");

  useEffect(() => {
    let alive = true;
    Promise.all([getCurrentUser(), fetchStores()])
      .then(([user, response]) => {
        if (!alive) return;
        const ownStoreId = user?.storeId ?? null;
        setStores(response?.payload || []);
        setStoreId(ownStoreId);
        setLoadingSupervisors(ownStoreId !== null);
      })
      .catch((error) => notify("Error", error.message || "Failed to load stores"))
      .finally(() => alive && setLoadingStores(false));
    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    if (storeId === null) return;
    let alive = true;
    fetchSupervisors(storeId)
      .then((response) => alive && setSupervisors(response?.payload || []))
      .catch((error) => notify("Error", error.message || "Failed to load supervisors"))
      .finally(() => alive && setLoadingSupervisors(false));
    return () => {
      alive = false;
    };
  }, [storeId]);

  useEffect(() => {
    if (supervisorId === null) return;
    let alive = true;
    fetchOtherSupervisorInventory(supervisorId)
      .then((response) => alive && setStock(response?.payload || []))
      .catch((error) => notify("Error", error.message || "Failed to load stock"))
      .finally(() => alive && setLoadingStock(false));
    return () => {
      alive = false;
    };
  }, [supervisorId]);

  const selectStore = (id) => {
    if (id === storeId) return;
    setStoreId(id);
    setSupervisorId(null);
    setStock([]);
    setLoadingSupervisors(id !== null);
  };

  const selectSupervisor = (id) => {
    if (id === supervisorId) return;
    setSupervisorId(id);
    setStock([]);
    setSearch("");
    setLoadingStock(id !== null);
  };

  const source = supervisors.find((s) => s.supervisorId === supervisorId);
  const fetchable = stock.filter((item) => canDo(item, "fetch"));
  const key = search.trim().toLowerCase();
  const visible = fetchable.filter((item) => matches(key, item));

  return (
    <ModalSheet title="Fetch from Supervisor" meta="Pick a supervisor and the item to pull into your stock" onClose={onClose}>
      <Text style={styles.label}>Store</Text>
      <Dropdown
        value={storeId}
        onChange={selectStore}
        options={stores.map((store) => ({ value: store.storeId, label: store.storeName }))}
        placeholder="Select store"
        loading={loadingStores}
        emptyText="No stores found"
      />

      <Text style={styles.label}>Supervisor</Text>
      <Dropdown
        value={supervisorId}
        onChange={selectSupervisor}
        options={supervisors.map((s) => ({ value: s.supervisorId, label: s.name, detail: s.phoneNumber }))}
        placeholder="Select supervisor"
        loading={loadingSupervisors}
        emptyText={storeId === null ? "Select a store first" : "No other supervisors in this store"}
      />

      {supervisorId !== null && (
        <>
          <Text style={styles.label}>Their stock</Text>
          {!loadingStock && fetchable.length > 0 && (
            <SearchBar value={search} onChangeText={setSearch} placeholder="Search by item code or name" />
          )}
          {loadingStock ? (
            <ActivityIndicator color={COLORS.navy} />
          ) : !fetchable.length ? (
            <Text style={styles.hint}>Nothing to fetch from this supervisor.</Text>
          ) : visible.length ? (
            visible.map((item) => (
              <Pressable
                key={item.supervisorInventoryId}
                onPress={() => onPick(item, source)}
                accessibilityRole="button"
                accessibilityLabel={`Fetch ${item.productName}`}
                style={({ pressed }) => ({
                  flexDirection: "row",
                  alignItems: "center",
                  gap: 10,
                  padding: 12,
                  borderRadius: 12,
                  borderWidth: 1,
                  borderColor: COLORS.border,
                  backgroundColor: pressed ? COLORS.inputFill : COLORS.surface,
                })}
              >
                <View style={{ flex: 1, minWidth: 0 }}>
                  <Text style={{ fontWeight: "700", color: COLORS.textPrimary }} numberOfLines={2}>
                    {item.productName}
                  </Text>
                  <Text style={styles.hint}>
                    {item.packingSize} {UNIT_LABEL[item.packingUnit]} • Stock {formatQuantity(qty(item.stockQuantity), item.packingUnit)} • Used{" "}
                    {formatQuantity(qty(item.usedQuantity), item.packingUnit)}
                  </Text>
                </View>
                <Icon name="download" size={20} color={COLORS.navy} />
              </Pressable>
            ))
          ) : (
            <Text style={styles.hint}>{`No items match "${search.trim()}".`}</Text>
          )}
        </>
      )}
    </ModalSheet>
  );
}
