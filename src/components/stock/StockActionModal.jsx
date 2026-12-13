import { useEffect, useRef, useState } from "react";
import { ActivityIndicator, Pressable, Text, TextInput, useWindowDimensions, View } from "react-native";

import {
  fetchFromSupervisor,
  fetchManagers,
  fetchStores,
  fetchSupervisors,
  logMyUsage,
  markDamaged,
  regenerateStock,
  requestDamageReturn,
  returnToStore,
  transferToSupervisor,
} from "../../api/supervisorApi";
import { COLORS, getBreakpoints } from "../../constants/colors";
import useQuantityInput from "../../hooks/useQuantityInput";
import { confirmAction, notify } from "../../utility/feedback";
import { getCurrentUser } from "../../utility/secureStorage";
import { MODES, qty, SOURCE_LABEL, sourceLimit, sourceState } from "../../utility/stockRules";
import { formatQuantity, round3, stockToPacks, UNIT_LABEL } from "../../utility/units";
import Dropdown from "../common/Dropdown";
import Icon from "../common/Icon";
import ModalSheet from "./ModalSheet";
import QuantityField from "./QuantityField";
import { makeStyles } from "./StockActionModal.styles";

/**
 * One stock row: use, regenerate (used -> stock), mark damaged, return to store,
 * transfer to / fetch from another supervisor. The "Take from" chips choose the column
 * (stock / used / damaged / partial) the quantity comes from.
 * sourceSupervisor: only for fetch, the supervisor the row belongs to.
 */
export default function StockActionModal({ item, mode, sourceSupervisor, onClose, onDone }) {
  const config = MODES[mode];
  const isReturn = mode === "return";
  const isTransfer = mode === "transfer";
  const danger = isReturn || mode === "damage";

  const { width } = useWindowDimensions();
  const styles = makeStyles(getBreakpoints(width));

  const qtyRef = useRef(null);
  const firstSource = config.sources.find((s) => !sourceState(item, mode, s)) || config.sources[0];
  const [source, setSource] = useState(firstSource);
  const main = useQuantityInput(item.packingUnit, item.packingSize);
  const usedPart = useQuantityInput(item.packingUnit, item.packingSize);
  const [remark, setRemark] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const isPartial = source === "PARTIAL";
  const isDamageReturn = isReturn && source === "DAMAGED";
  const needsManager = isReturn && !isDamageReturn;

  // return: manager of the selected store receiving the stock (declared early, the store picker resets it)
  const [managers, setManagers] = useState([]);
  const [loadingManagers, setLoadingManagers] = useState(isReturn);
  const [managerId, setManagerId] = useState(null);

  /* ---------- transfer: receiver store + supervisor · return: target store + manager ---------- */
  const needsStore = isTransfer || isReturn;
  const [stores, setStores] = useState([]);
  const [loadingStores, setLoadingStores] = useState(needsStore);
  const [storeId, setStoreId] = useState(null);
  const [supervisors, setSupervisors] = useState([]);
  const [loadingSupervisors, setLoadingSupervisors] = useState(false);
  const [receiverId, setReceiverId] = useState(null);

  // picking a store clears the chosen supervisor / manager and reloads the list below
  const selectStore = (id) => {
    if (id === storeId) return;
    setStoreId(id);
    setReceiverId(null);
    setManagerId(null);
    if (isTransfer) setLoadingSupervisors(id !== null);
    if (isReturn) setLoadingManagers(id !== null);
  };

  // own store is preselected
  useEffect(() => {
    if (!needsStore) return;
    let alive = true;
    Promise.all([getCurrentUser(), fetchStores()])
      .then(([user, response]) => {
        if (!alive) return;
        const ownStoreId = user?.storeId != null ? Number(user.storeId) : null;
        setStores(response?.payload || []);
        setStoreId(ownStoreId);
        if (isTransfer) setLoadingSupervisors(ownStoreId !== null);
        if (isReturn) setLoadingManagers(ownStoreId !== null);
      })
      .catch((error) => notify("Error", error.message || "Failed to load stores"))
      .finally(() => alive && setLoadingStores(false));
    return () => {
      alive = false;
    };
  }, [needsStore, isTransfer, isReturn]);

  useEffect(() => {
    if (!isTransfer || storeId === null) return;
    let alive = true;
    fetchSupervisors(storeId)
      .then((response) => alive && setSupervisors(response?.payload || []))
      .catch((error) => {
        if (alive) setSupervisors([]);
        notify("Error", error.message || "Failed to load supervisors");
      })
      .finally(() => alive && setLoadingSupervisors(false));
    return () => {
      alive = false;
    };
  }, [isTransfer, storeId]);

  const receiver = supervisors.find((s) => s.supervisorId === receiverId);
  const receiverStore = stores.find((s) => s.storeId === storeId);

  // managers of the selected store; the first one is preselected and can be changed
  useEffect(() => {
    if (!isReturn || storeId === null) return;
    let alive = true;
    fetchManagers(storeId)
      .then((response) => {
        if (!alive) return;
        const list = response?.payload || [];
        setManagers(list);
        setManagerId(list.length ? list[0].userId : null);
      })
      .catch((error) => {
        if (alive) setManagers([]);
        notify("Error", error.message || "Failed to load managers");
      })
      .finally(() => alive && setLoadingManagers(false));
    return () => {
      alive = false;
    };
  }, [isReturn, storeId]);

  const manager = managers.find((m) => m.userId === managerId);

  /* ---------- quantity ---------- */
  const stockLimit = qty(item.stockQuantity);
  const usedLimit = qty(item.usedQuantity);
  const total = isPartial ? round3(main.quantity + usedPart.quantity) : main.quantity;
  const limit = sourceLimit(item, source);

  const validate = () => {
    if (isTransfer && !receiver) return "Select the supervisor to transfer to";
    if (needsManager && !manager) return "Select the manager receiving the stock";
    if (!(total > 0)) return "Enter a quantity";
    if (isPartial) {
      if (main.quantity > stockLimit + 0.0005) return `Only ${formatQuantity(stockLimit, item.packingUnit)} in stock`;
      if (usedPart.quantity > usedLimit + 0.0005) return `Only ${formatQuantity(usedLimit, item.packingUnit)} used`;
    } else if (total > limit + 0.0005) {
      return `Only ${formatQuantity(limit, item.packingUnit)} available`;
    }
    return null;
  };

  const buildLine = () => ({
    supervisorInventoryId: item.supervisorInventoryId,
    source,
    quantity: total,
    stockQuantity: isPartial ? main.quantity : null,
    usedQuantity: isPartial ? usedPart.quantity : null,
    transferMetadata: isPartial
      ? {
          transferType: "weight",
          transferUnit: item.packingUnit,
          weight: `${total.toFixed(2)} ${item.packingUnit}`,
          unit: String(stockToPacks(total, item.packingUnit, item.packingSize).toFixed(2)),
        }
      : main.metadata,
  });

  const confirmMessage = () => {
    const amount = `${formatQuantity(total, item.packingUnit)} of ${item.productName}`;
    switch (mode) {
      case "return":
        return isDamageReturn
          ? `Ask the store to take back ${amount} (damaged)? The store manager must accept.`
          : `Send a return request for ${amount} to ${manager.name}${receiverStore ? ` (${receiverStore.storeName})` : ""}? Your stock changes only after the store accepts it.`;
      case "transfer":
        return `Transfer ${amount} to ${receiver.name}${receiverStore ? ` (${receiverStore.storeName})` : ""}?`;
      case "fetch":
        return `Fetch ${amount} from ${sourceSupervisor?.name}?`;
      case "damage":
        return `Mark ${amount} as damaged?`;
      default:
        return null;
    }
  };

  const submit = async () => {
    const error = validate();
    if (error) {
      notify("Validation", error);
      return;
    }

    const message = confirmMessage();
    if (message) {
      const confirmed = await confirmAction(config.title, message, {
        confirmText: isDamageReturn ? "Request" : config.button,
        danger,
      });
      if (!confirmed) return;
    }

    const line = buildLine();
    const note = remark.trim() || null;

    try {
      setSubmitting(true);
      let response;
      if (mode === "use") {
        response = await logMyUsage({
          remark: note,
          usageList: [{ supervisorInventoryId: line.supervisorInventoryId, quantity: line.quantity, usageMetadata: line.transferMetadata }],
        });
      } else if (mode === "regenerate") {
        response = await regenerateStock({ remark: note, itemList: [line] });
      } else if (mode === "damage") {
        response = await markDamaged({ remark: note, itemList: [line] });
      } else if (isDamageReturn) {
        response = await requestDamageReturn({ remark: note, itemList: [line] });
      } else if (isReturn) {
        response = await returnToStore({ targetStoreId: storeId, managerUserId: manager.userId, remark: note, returnList: [line] });
      } else if (isTransfer) {
        response = await transferToSupervisor({ receiverSupervisorId: receiver.supervisorId, remark: note, transferList: [line] });
      } else {
        response = await fetchFromSupervisor({ sourceSupervisorId: sourceSupervisor.supervisorId, remark: note, transferList: [line] });
      }
      notify("Success", response?.message || "Done");
      await onDone();
    } catch (err) {
      notify("Error", err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const meta = (
    <>
      #{item.productId} • {item.packingSize} {UNIT_LABEL[item.packingUnit]}
      {"\n"}Stock <Text style={styles.available}>{formatQuantity(qty(item.stockQuantity), item.packingUnit)}</Text>
      {"  "}Used <Text style={{ color: COLORS.orange, fontWeight: "700" }}>{formatQuantity(qty(item.usedQuantity), item.packingUnit)}</Text>
      {"  "}Damaged <Text style={{ color: COLORS.negative, fontWeight: "700" }}>{formatQuantity(qty(item.damagedQuantity), item.packingUnit)}</Text>
      {sourceSupervisor ? `\nFrom ${sourceSupervisor.name}` : ""}
    </>
  );

  const footer = (
    <>
      <Pressable style={[styles.cancelBtn, submitting && styles.disabled]} onPress={onClose} disabled={submitting} accessibilityRole="button">
        <Text style={styles.cancelText} numberOfLines={1}>
          Cancel
        </Text>
      </Pressable>
      <Pressable
        style={[styles.submitBtn, danger && styles.submitReturn, submitting && styles.disabled]}
        onPress={submit}
        disabled={submitting}
        accessibilityRole="button"
      >
        {submitting ? (
          <ActivityIndicator color="#FFFFFF" />
        ) : (
          <>
            <Icon name={config.icon} size={18} color="#FFFFFF" />
            <Text style={styles.submitText} numberOfLines={1} adjustsFontSizeToFit>
              {isDamageReturn ? "Request Return" : config.button}
            </Text>
          </>
        )}
      </Pressable>
    </>
  );

  return (
    <ModalSheet
      title={config.title}
      itemName={item.productName}
      meta={meta}
      danger={danger}
      busy={submitting}
      onClose={onClose}
      // focus only once the slide-in has finished — opening the keyboard mid-animation made the sheet flicker
      onShow={() => mode === "use" && qtyRef.current?.focus()}
      footer={footer}
    >
      {config.sources.length > 1 && (
        <>
          <Text style={styles.label}>{mode === "damage" ? "Damage from" : "Take from"}</Text>
          <View style={styles.units}>
            {config.sources.map((s) => {
              const reason = sourceState(item, mode, s);
              const active = s === source;
              return (
                <Pressable
                  key={s}
                  onPress={() => setSource(s)}
                  disabled={!!reason}
                  accessibilityRole="button"
                  accessibilityState={{ selected: active, disabled: !!reason }}
                  style={[styles.unitChip, active && styles.unitChipActive, !!reason && styles.disabled]}
                >
                  <Text style={[styles.unitText, active && styles.unitTextActive]}>{SOURCE_LABEL[s]}</Text>
                </Pressable>
              );
            })}
          </View>
          {!!sourceState(item, mode, source) && (
            <Text style={styles.errorText}>{sourceState(item, mode, source)}</Text>
          )}
          {["return", "transfer", "fetch"].includes(mode) && !isDamageReturn && (
            <Text style={styles.hint}>Received quantity always goes into the receiver&apos;s free stock.</Text>
          )}
          {isDamageReturn && (
            <Text style={styles.hint}>
              The store manager must accept. Accepted damaged items are removed from you; store stock does not change.
            </Text>
          )}
        </>
      )}

      {isTransfer && (
        <>
          <Text style={styles.label}>To Store</Text>
          <Dropdown
            value={storeId}
            onChange={selectStore}
            options={stores.map((store) => ({ value: store.storeId, label: store.storeName }))}
            placeholder="Select store"
            loading={loadingStores}
            emptyText="No stores found"
          />

          <Text style={styles.label}>To Supervisor</Text>
          <Dropdown
            value={receiverId}
            onChange={setReceiverId}
            options={supervisors.map((s) => ({ value: s.supervisorId, label: s.name, detail: s.phoneNumber }))}
            placeholder="Select supervisor"
            loading={loadingSupervisors}
            emptyText={storeId === null ? "Select a store first" : "No other supervisors in this store"}
          />
        </>
      )}

      {needsManager && (
        <>
          <Text style={styles.label}>Return To Store</Text>
          <Dropdown
            value={storeId}
            onChange={selectStore}
            options={stores.map((store) => ({ value: store.storeId, label: store.storeName }))}
            placeholder="Select store"
            loading={loadingStores}
            emptyText="No stores found"
          />

          <Text style={styles.label}>Hand Over To (Manager)</Text>
          <Dropdown
            value={managerId}
            onChange={setManagerId}
            options={managers.map((m) => ({ value: m.userId, label: m.name, detail: m.contactNumber }))}
            placeholder="Select manager"
            loading={loadingManagers}
            emptyText={storeId === null ? "Select a store first" : "No active manager in this store"}
          />
          <Text style={styles.hint}>
            A return request is sent to the store. Your stock moves only after the store accepts it.
          </Text>
        </>
      )}

      {isPartial ? (
        <>
          <QuantityField q={main} styles={styles} label="From Stock" limit={stockLimit} ref={qtyRef} />
          <QuantityField q={usedPart} styles={styles} label="From Used" limit={usedLimit} />
          {total > 0 && <Text style={styles.hint}>Total {formatQuantity(total, item.packingUnit)}</Text>}
        </>
      ) : (
        <QuantityField q={main} styles={styles} limit={limit} ref={qtyRef} />
      )}

      <Text style={styles.label}>Remark (optional)</Text>
      <TextInput
        style={styles.input}
        placeholder={isReturn ? "e.g. reason for return" : "e.g. site / work name"}
        placeholderTextColor={COLORS.placeholder}
        value={remark}
        onChangeText={setRemark}
        returnKeyType="done"
      />
    </ModalSheet>
  );
}
