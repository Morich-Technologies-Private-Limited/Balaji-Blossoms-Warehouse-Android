// Rules for the three columns of a supervisor stock row (stock / used / damaged).
// Same rules as the backend and the web supervisor portal.

export const qty = (value) => Number(value) || 0;

export const SOURCE_LABEL = {
  STOCK: "Stock",
  USED: "Used",
  DAMAGED: "Damaged",
  PARTIAL: "Partial",
};

// actions on one stock row and the columns each one may take from
export const MODES = {
  use: { title: "Log Usage", sources: ["STOCK"], button: "Log Usage", icon: "use" },
  regenerate: { title: "Regenerate", sources: ["USED"], button: "Regenerate", icon: "regenerate" },
  damage: { title: "Mark Damaged", sources: ["STOCK", "USED", "PARTIAL"], button: "Mark Damaged", icon: "damage" },
  return: { title: "Return to Store", sources: ["STOCK", "USED", "DAMAGED", "PARTIAL"], button: "Return", icon: "undo" },
  transfer: { title: "Transfer to Supervisor", sources: ["STOCK", "USED", "PARTIAL"], button: "Transfer", icon: "transfer" },
  fetch: { title: "Fetch from Supervisor", sources: ["STOCK", "USED", "PARTIAL"], button: "Fetch", icon: "download" },
};

// damaged quantity not already waiting for the store manager
export const freeDamaged = (item) =>
  Math.max(qty(item.damagedQuantity) - qty(item.pendingDamageReturnQuantity), 0);

/**
 * Why a column can't be used for an action (null when it can). Anything handed to a store /
 * supervisor lands in their free stock, so used items of a single time use category can only be damaged.
 */
export const sourceState = (item, mode, source) => {
  const toStock = ["return", "transfer", "fetch"].includes(mode);
  switch (source) {
    case "STOCK":
      return qty(item.stockQuantity) > 0 ? null : "Nothing in stock";
    case "USED":
      if (!(qty(item.usedQuantity) > 0)) return "Nothing used";
      if (toStock && !item.regenerable) return "Single time use";
      return null;
    case "DAMAGED":
      if (!item.damageReturnToStore) return "Not allowed for category";
      return freeDamaged(item) > 0 ? null : "Nothing to request";
    case "PARTIAL":
      if (!(qty(item.stockQuantity) > 0 && qty(item.usedQuantity) > 0)) return "Needs stock and used";
      if (toStock && !item.regenerable) return "Single time use";
      return null;
    default:
      return "Not allowed";
  }
};

export const sourceLimit = (item, source) => {
  if (source === "STOCK") return qty(item.stockQuantity);
  if (source === "USED") return qty(item.usedQuantity);
  if (source === "DAMAGED") return freeDamaged(item);
  return qty(item.stockQuantity) + qty(item.usedQuantity);
};

// whether the row button for an action makes sense
export const canDo = (item, mode) =>
  MODES[mode].sources.some((source) => !sourceState(item, mode, source)) &&
  (mode !== "use" || item.usable !== false) &&
  (mode !== "regenerate" || !!item.regenerable);

export const MOVEMENT_LABEL = {
  RECEIVED_FROM_STORE: "Received from Store",
  RETURNED_TO_STORE: "Returned to Store",
  RETURN_REQUESTED: "Return Requested (awaiting store)",
  RETURN_REJECTED: "Return Rejected by Store",
  TRANSFER_OUT: "Sent to Supervisor",
  TRANSFER_IN: "Received from Supervisor",
  CLAIM: "Claimed",
  USED: "Used",
  REGENERATED: "Regenerated",
  DAMAGED: "Marked Damaged",
  DAMAGE_RETURN_REQUESTED: "Damage Return Requested",
  DAMAGE_RETURN_ACCEPTED: "Damage Return Accepted",
  DAMAGE_RETURN_REJECTED: "Damage Return Rejected",
};

// stock added to the supervisor (green) vs taken away (red); the rest is neutral
export const MOVEMENT_TONE = {
  RECEIVED_FROM_STORE: "in",
  TRANSFER_IN: "in",
  CLAIM: "in",
  REGENERATED: "in",
  RETURNED_TO_STORE: "out",
  TRANSFER_OUT: "out",
  USED: "out",
  DAMAGED: "out",
  DAMAGE_RETURN_ACCEPTED: "out",
};
