import { useEffect, useState } from "react";
import { ActivityIndicator, Pressable, Text, TextInput, useWindowDimensions } from "react-native";

import { claimStock, fetchClaimProducts } from "../../api/supervisorApi";
import { COLORS, getBreakpoints } from "../../constants/colors";
import useQuantityInput from "../../hooks/useQuantityInput";
import { confirmAction, notify } from "../../utility/feedback";
import { formatQuantity, UNIT_LABEL } from "../../utility/units";
import Dropdown from "../common/Dropdown";
import Icon from "../common/Icon";
import ModalSheet from "./ModalSheet";
import QuantityField from "./QuantityField";
import { makeStyles } from "./StockActionModal.styles";

// Claim: add stock to own inventory without taking it from a store or another supervisor (lands in stock)
export default function ClaimModal({ onClose, onDone }) {
  const { width } = useWindowDimensions();
  const styles = makeStyles(getBreakpoints(width));

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [productId, setProductId] = useState(null);
  const [packingId, setPackingId] = useState(null);
  const [remark, setRemark] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let alive = true;
    fetchClaimProducts()
      .then((response) => alive && setProducts(response?.payload || []))
      .catch((error) => notify("Error", error.message || "Failed to load products"))
      .finally(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
  }, []);

  const product = products.find((p) => p.productId === productId);
  const packing = product?.packingList?.find((p) => p.packingId === packingId);
  const q = useQuantityInput(packing?.packingUnit, packing?.packingSize);

  const selectProduct = (id) => {
    const next = products.find((p) => p.productId === id);
    setProductId(id);
    setPackingId(next?.packingList?.length === 1 ? next.packingList[0].packingId : null);
  };

  const submit = async () => {
    if (!packing) {
      notify("Validation", "Select product and packing");
      return;
    }
    if (!(q.quantity > 0)) {
      notify("Validation", "Enter a quantity");
      return;
    }
    const confirmed = await confirmAction(
      "Claim stock",
      `Claim ${formatQuantity(q.quantity, packing.packingUnit)} of ${product.productName} into your stock?`,
      { confirmText: "Claim" },
    );
    if (!confirmed) return;

    try {
      setSubmitting(true);
      const response = await claimStock({
        remark: remark.trim() || null,
        claimList: [{ packingId: packing.packingId, quantity: q.quantity, transferMetadata: q.metadata }],
      });
      notify("Success", response?.message || "Stock claimed");
      await onDone();
    } catch (error) {
      notify("Error", error.message);
    } finally {
      setSubmitting(false);
    }
  };

  const footer = (
    <>
      <Pressable style={[styles.cancelBtn, submitting && styles.disabled]} onPress={onClose} disabled={submitting} accessibilityRole="button">
        <Text style={styles.cancelText}>Cancel</Text>
      </Pressable>
      <Pressable style={[styles.submitBtn, submitting && styles.disabled]} onPress={submit} disabled={submitting} accessibilityRole="button">
        {submitting ? (
          <ActivityIndicator color="#FFFFFF" />
        ) : (
          <>
            <Icon name="add" size={18} color="#FFFFFF" />
            <Text style={styles.submitText}>Claim</Text>
          </>
        )}
      </Pressable>
    </>
  );

  return (
    <ModalSheet
      title="Claim Stock"
      meta="Adds stock to your inventory without taking it from anyone"
      busy={submitting}
      onClose={onClose}
      footer={footer}
    >
      <Text style={styles.label}>Product</Text>
      <Dropdown
        value={productId}
        onChange={selectProduct}
        options={products.map((p) => ({
          value: p.productId,
          label: p.productName,
          detail: [`#${p.productId}`, p.categoryName].filter(Boolean).join(" • "),
        }))}
        placeholder="Select product"
        loading={loading}
        emptyText="No products found"
      />

      {product && (
        <>
          <Text style={styles.label}>Packing</Text>
          <Dropdown
            value={packingId}
            onChange={setPackingId}
            options={(product.packingList || []).map((p) => ({
              value: p.packingId,
              label: `${p.packingSize} ${UNIT_LABEL[p.packingUnit]}`,
            }))}
            placeholder="Select packing"
            emptyText="Product has no packing"
          />
        </>
      )}

      {packing && <QuantityField q={q} styles={styles} />}

      <Text style={styles.label}>Remark (optional)</Text>
      <TextInput
        style={styles.input}
        placeholder="e.g. where the stock came from"
        placeholderTextColor={COLORS.placeholder}
        value={remark}
        onChangeText={setRemark}
        returnKeyType="done"
      />
    </ModalSheet>
  );
}
