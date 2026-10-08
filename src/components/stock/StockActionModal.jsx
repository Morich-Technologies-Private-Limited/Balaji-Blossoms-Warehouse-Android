import { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  useWindowDimensions,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import {
  fetchManagers,
  fetchStores,
  fetchSupervisors,
  logMyUsage,
  returnToStore,
  transferToSupervisor,
} from "../../api/supervisorApi";
import { COLORS, getBreakpoints } from "../../constants/colors";
import { confirmAction, notify } from "../../utility/feedback";
import { getCurrentUser } from "../../utility/secureStorage";
import {
  convertUnit,
  formatQuantity,
  hasLoosePieces,
  isCountUnit,
  packLabel,
  PIECES_LABEL,
  piecesToStock,
  round3,
  stockToPacks,
  UNIT_LABEL,
  unitsFor,
} from "../../utility/units";
import Dropdown from "../common/Dropdown";
import Icon from "../common/Icon";
import { makeStyles } from "./StockActionModal.styles";

// Extra "unit" for KG / L: count of bags / bottles (x packing size)
const PACK = "PACK";
// Extra "unit" for count units: loose pieces (/ packing size), e.g. 20 pens of a 25 packet = 0.8 PACKET
const PIECES = "PIECES";
const SMALL_UNITS = ["GRAM", "MILLILITER"];

const TITLES = {
  use: "Log Usage",
  return: "Return to Store",
  transfer: "Transfer to Supervisor",
};
const ICON_BY_MODE = { use: "use", return: "undo", transfer: "transfer" };

/**
 * Log usage of, return to store, or transfer to another supervisor (own or any other store),
 * one stock item. Same quantity / metadata rules as the web supervisor portal.
 */
export default function StockActionModal({ item, mode, onClose, onDone }) {
  const isReturn = mode === "return";
  const isTransfer = mode === "transfer";

  const { width } = useWindowDimensions();
  const styles = makeStyles(getBreakpoints(width));
  const insets = useSafeAreaInsets();

  const qtyRef = useRef(null);
  const [value, setValue] = useState("");
  const [unit, setUnit] = useState(item.packingUnit);
  const [remark, setRemark] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // transfer only: receiver store + supervisor
  const [stores, setStores] = useState([]);
  const [loadingStores, setLoadingStores] = useState(isTransfer);
  const [storeId, setStoreId] = useState(null);
  const [supervisors, setSupervisors] = useState([]);
  const [loadingSupervisors, setLoadingSupervisors] = useState(false);
  const [receiverId, setReceiverId] = useState(null);

  // picking a store clears the chosen supervisor and reloads the list below
  const selectStore = (id) => {
    if (id === storeId) return; // same store: the effect won't refire
    setStoreId(id);
    setReceiverId(null);
    setLoadingSupervisors(id !== null);
  };

  // stores list, own store preselected
  useEffect(() => {
    if (!isTransfer) return;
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
  }, [isTransfer]);

  // supervisors of the selected store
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

  // return only: manager of own store receiving the stock
  const [managers, setManagers] = useState([]);
  const [loadingManagers, setLoadingManagers] = useState(isReturn);
  const [managerId, setManagerId] = useState(null);

  useEffect(() => {
    if (!isReturn) return;
    let alive = true;
    fetchManagers()
      .then((response) => {
        if (!alive) return;
        const list = response?.payload || [];
        setManagers(list);
        // only one manager: nothing to choose
        if (list.length === 1) setManagerId(list[0].userId);
      })
      .catch((error) => notify("Error", error.message || "Failed to load managers"))
      .finally(() => alive && setLoadingManagers(false));
    return () => {
      alive = false;
    };
  }, [isReturn]);

  const manager = managers.find((m) => m.userId === managerId);

  // KG / L: any compatible unit, or bags / bottles (x packing size).
  // Count units: packets directly (2.5 packets), or loose pieces when a packet holds more than one.
  const isCount = isCountUnit(item.packingUnit);
  const loosePieces = hasLoosePieces(item.packingUnit, item.packingSize);
  const units = isCount
    ? [item.packingUnit, ...(loosePieces ? [PIECES] : [])]
    : [...unitsFor(item.packingUnit), PACK];
  const unitLabel = (u) => {
    if (u === PACK) return packLabel(item.packingUnit);
    if (u === PIECES) return PIECES_LABEL;
    return isCount && loosePieces ? packLabel(u) : UNIT_LABEL[u];
  };
  const wholeOnly = SMALL_UNITS.includes(unit);

  // entered value in the packing unit
  const quantity =
    value === ""
      ? 0
      : round3(
          unit === PACK
            ? parseFloat(value) * parseFloat(item.packingSize)
            : unit === PIECES
              ? piecesToStock(value, item.packingSize)
              : convertUnit(value, unit, item.packingUnit),
        );
  const overStock = quantity > (item.availableQuantity || 0);

  const close = () => {
    if (!submitting) onClose();
  };

  const onChangeValue = (text) => {
    const normalized = text.replace(",", ".");
    const pattern = wholeOnly ? /^\d*$/ : /^\d*\.?\d{0,3}$/;
    if (normalized === "" || pattern.test(normalized)) setValue(normalized);
  };

  const onChangeUnit = (next) => {
    setUnit(next);
    if (SMALL_UNITS.includes(next) && value.includes(".")) setValue("");
  };

  const buildEntry = () => {
    const metadata =
      unit === PACK
        ? {
            transferType: "bags",
            transferUnit: item.packingUnit,
            weight: `${quantity.toFixed(2)} ${item.packingUnit}`,
            unit: String(Number(value).toFixed(2)),
          }
        : {
            transferType: "weight",
            transferUnit: unit === PIECES ? item.packingUnit : unit,
            weight: `${Number(value).toFixed(2)} ${unit === PIECES ? PIECES_LABEL : unit}`,
            // equivalent bags / bottles / packets
            unit: String(
              stockToPacks(quantity, item.packingUnit, item.packingSize).toFixed(2),
            ),
          };
    return {
      supervisorInventoryId: item.supervisorInventoryId,
      quantity,
      metadata,
    };
  };

  const validate = () => {
    if (isTransfer && !receiver) {
      notify("Validation", "Select the supervisor to transfer to");
      return false;
    }
    if (isReturn && !manager) {
      notify("Validation", "Select the manager receiving the stock");
      return false;
    }
    if (!quantity || quantity <= 0) {
      notify("Validation", "Enter a quantity");
      return false;
    }
    if (overStock) {
      notify(
        "Validation",
        `Only ${formatQuantity(item.availableQuantity, item.packingUnit)} available`,
      );
      return false;
    }
    return true;
  };

  const submit = async () => {
    if (!validate()) return;
    const entry = buildEntry();

    if (isReturn) {
      const confirmed = await confirmAction(
        "Return to store",
        `Return ${formatQuantity(quantity, item.packingUnit)} of ${item.productName} to ${manager.name}?`,
        { confirmText: "Return", danger: true },
      );
      if (!confirmed) return;
    }

    if (isTransfer) {
      const confirmed = await confirmAction(
        "Transfer to supervisor",
        `Transfer ${formatQuantity(quantity, item.packingUnit)} of ${item.productName} to ${receiver.name}` +
          (receiverStore ? ` (${receiverStore.storeName})` : "") +
          "?",
        { confirmText: "Transfer" },
      );
      if (!confirmed) return;
    }

    try {
      setSubmitting(true);
      const response = isTransfer
        ? await transferToSupervisor({
            receiverSupervisorId: receiver.supervisorId,
            transferList: [
              {
                supervisorInventoryId: entry.supervisorInventoryId,
                quantity: entry.quantity,
                transferMetadata: entry.metadata,
              },
            ],
          })
        : isReturn
        ? await returnToStore({
            managerUserId: manager.userId,
            remark: remark.trim() || null,
            returnList: [
              {
                supervisorInventoryId: entry.supervisorInventoryId,
                quantity: entry.quantity,
                transferMetadata: entry.metadata,
              },
            ],
          })
        : await logMyUsage({
            remark: remark.trim() || null,
            usageList: [
              {
                supervisorInventoryId: entry.supervisorInventoryId,
                quantity: entry.quantity,
                usageMetadata: entry.metadata,
              },
            ],
          });
      notify(
        "Success",
        response?.message ||
          (isTransfer
            ? "Stock transferred"
            : isReturn
              ? "Stock returned to store"
              : "Usage logged"),
      );
      await onDone();
    } catch (error) {
      notify("Error", error.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      visible
      transparent
      animationType={styles.isLarge ? "fade" : "slide"}
      onRequestClose={close}
      // focus only once the slide-in has finished — opening the keyboard
      // mid-animation made the sheet jump and flicker
      onShow={() => mode === "use" && qtyRef.current?.focus()}
      statusBarTranslucent
    >
      {/* Android already resizes the window for the keyboard; adjusting again
          here made the sheet bounce / flicker when the keyboard closed */}
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <Pressable style={styles.overlay} onPress={close}>
          {/* Inner Pressable swallows taps so they don't reach the overlay */}
          <Pressable
            style={styles.sheet}
            onPress={() => {}}
            accessibilityViewIsModal
          >
            {!styles.isLarge && <View style={styles.grabber} />}

            <View style={styles.header}>
              <View style={styles.headerText}>
                <Text style={[styles.title, isReturn && styles.titleReturn]}>
                  {TITLES[mode]}
                </Text>
                <Text style={styles.itemName} numberOfLines={2}>
                  {item.productName}
                </Text>
                <Text style={styles.meta}>
                  #{item.productId} • {item.packingSize}{" "}
                  {UNIT_LABEL[item.packingUnit]} • Available{" "}
                  <Text style={styles.available}>
                    {formatQuantity(item.availableQuantity, item.packingUnit)}
                  </Text>
                </Text>
              </View>
              <Pressable
                style={styles.closeBtn}
                onPress={close}
                disabled={submitting}
                hitSlop={8}
                accessibilityRole="button"
                accessibilityLabel="Close"
              >
                <Icon name="close" size={18} color={COLORS.textMuted} />
              </Pressable>
            </View>

            <ScrollView
              contentContainerStyle={styles.body}
              keyboardShouldPersistTaps="handled"
            >
              {isTransfer && (
                <>
                  <Text style={styles.label}>To Store</Text>
                  <Dropdown
                    value={storeId}
                    onChange={selectStore}
                    options={stores.map((store) => ({
                      value: store.storeId,
                      label: store.storeName,
                    }))}
                    placeholder="Select store"
                    loading={loadingStores}
                    emptyText="No stores found"
                  />

                  <Text style={styles.label}>To Supervisor</Text>
                  <Dropdown
                    value={receiverId}
                    onChange={setReceiverId}
                    options={supervisors.map((supervisor) => ({
                      value: supervisor.supervisorId,
                      label: supervisor.name,
                      detail: supervisor.phoneNumber,
                    }))}
                    placeholder="Select supervisor"
                    loading={loadingSupervisors}
                    emptyText={
                      storeId === null
                        ? "Select a store first"
                        : "No other supervisors in this store"
                    }
                  />
                </>
              )}

              {isReturn && (
                <>
                  <Text style={styles.label}>Hand Over To (Manager)</Text>
                  <Dropdown
                    value={managerId}
                    onChange={setManagerId}
                    options={managers.map((m) => ({
                      value: m.userId,
                      label: m.name,
                    }))}
                    placeholder="Select manager"
                    loading={loadingManagers}
                    emptyText="No active manager in your store"
                  />
                </>
              )}

              <Text style={styles.label}>Quantity</Text>
              <TextInput
                style={[
                  styles.input,
                  styles.qtyInput,
                  overStock && styles.inputError,
                ]}
                placeholder="0"
                placeholderTextColor={COLORS.placeholder}
                value={value}
                onChangeText={onChangeValue}
                keyboardType={wholeOnly ? "number-pad" : "decimal-pad"}
                ref={qtyRef}
              />

              <Text style={styles.label}>Unit</Text>
              <View style={styles.units}>
                {units.map((u) => {
                  const active = u === unit;
                  return (
                    <Pressable
                      key={u}
                      onPress={() => onChangeUnit(u)}
                      accessibilityRole="button"
                      accessibilityState={{ selected: active }}
                      style={[styles.unitChip, active && styles.unitChipActive]}
                    >
                      <Text
                        style={[styles.unitText, active && styles.unitTextActive]}
                      >
                        {unitLabel(u)}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>

              {value !== "" && (
                <Text style={overStock ? styles.errorText : styles.hint}>
                  {unit !== item.packingUnit &&
                    `= ${formatQuantity(quantity, item.packingUnit)} `}
                  {overStock &&
                    `(only ${formatQuantity(item.availableQuantity, item.packingUnit)} available)`}
                </Text>
              )}

              {!isTransfer && (
                <>
                  <Text style={styles.label}>Remark (optional)</Text>
                  <TextInput
                    style={styles.input}
                    placeholder={
                      isReturn ? "e.g. reason for return" : "e.g. site / work name"
                    }
                    placeholderTextColor={COLORS.placeholder}
                    value={remark}
                    onChangeText={setRemark}
                    returnKeyType="done"
                  />
                </>
              )}
            </ScrollView>

            <View
              style={[
                styles.footer,
                !styles.isLarge && { paddingBottom: 14 + insets.bottom },
              ]}
            >
              <Pressable
                style={[styles.cancelBtn, submitting && styles.disabled]}
                onPress={close}
                disabled={submitting}
                accessibilityRole="button"
              >
                <Text style={styles.cancelText} numberOfLines={1}>
                  Cancel
                </Text>
              </Pressable>

              <Pressable
                style={[
                  styles.submitBtn,
                  isReturn && styles.submitReturn,
                  submitting && styles.disabled,
                ]}
                onPress={submit}
                disabled={submitting}
                accessibilityRole="button"
              >
                {submitting ? (
                  <ActivityIndicator color="#FFFFFF" />
                ) : (
                  <>
                    <Icon name={ICON_BY_MODE[mode]} size={18} color="#FFFFFF" />
                    <Text
                      style={styles.submitText}
                      numberOfLines={1}
                      adjustsFontSizeToFit
                    >
                      {isTransfer ? "Transfer" : TITLES[mode]}
                    </Text>
                  </>
                )}
              </Pressable>
            </View>
          </Pressable>
        </Pressable>
      </KeyboardAvoidingView>
    </Modal>
  );
}
