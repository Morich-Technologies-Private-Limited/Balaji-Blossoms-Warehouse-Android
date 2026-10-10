// Same unit rules as the web frontend (frontend/src/component/utils/units.js).

export const UNIT_LABEL = {
  KILOGRAM: "KG",
  GRAM: "G",
  LITER: "L",
  MILLILITER: "ML",
  NOS: "NOS",
  BUNDLE: "BUNDLE",
  PACKET: "PACKET",
  BOX: "BOX",
};

const WEIGHT_UNITS = ["KILOGRAM", "GRAM"];
const VOLUME_UNITS = ["LITER", "MILLILITER"];

// Count units have nothing to do with KG / G / L / ML and are never converted to another unit
export const COUNT_UNITS = ["NOS", "BUNDLE", "PACKET", "BOX"];
export const isCountUnit = (unit) => COUNT_UNITS.includes(unit);

/*
 * Count unit stock is kept in PACKETS (not pieces). Packing size = pieces in one packet (25 PACKET = 25 pens).
 *   - packets entered directly: 2.5 packets                  -> 2.5 PACKET
 *   - loose pieces: 20 pens of a 25 packet -> 20 / 25        -> 0.8 PACKET (0.2 left)
 * KG / L stock is the opposite: bags x packing size.
 */
export const PIECES_LABEL = "PCS";

// loose pieces only exist when one packet holds more than one piece
export const hasLoosePieces = (packingUnit, packingSize) =>
  isCountUnit(packingUnit) && Number(packingSize) > 1;

// loose pieces of a count unit -> stock quantity (in packets)
export const piecesToStock = (pieces, packingSize) =>
  (Number(pieces) || 0) / (Number(packingSize) || 1);

// stock quantity -> bags / bottles / packets
export const stockToPacks = (quantity, packingUnit, packingSize) =>
  isCountUnit(packingUnit) || !Number(packingSize)
    ? Number(quantity) || 0
    : (Number(quantity) || 0) / Number(packingSize);

// What one packing is called: bags (solid), bottles (liquid), or the count unit itself
const PACK_NAMES = { NOS: "Nos", BUNDLE: "Bundles", PACKET: "Packets", BOX: "Boxes" };
export const packLabel = (packingUnit) => {
  if (isCountUnit(packingUnit)) return PACK_NAMES[packingUnit];
  return VOLUME_UNITS.includes(packingUnit) ? "Bottles" : "Bags";
};

// Units a quantity can be entered in for a packing
export const unitsFor = (currentUnit) => {
  if (isCountUnit(currentUnit)) return [currentUnit];
  if (WEIGHT_UNITS.includes(currentUnit)) return WEIGHT_UNITS;
  if (VOLUME_UNITS.includes(currentUnit)) return VOLUME_UNITS;
  return [...WEIGHT_UNITS, ...VOLUME_UNITS];
};

// Convert between KG/G and L/ML; other combinations are returned unchanged
export const convertUnit = (value, fromUnit, toUnit) => {
  const qty = parseFloat(value) || 0;
  if (!fromUnit || !toUnit || fromUnit === toUnit) return qty;
  if (
    (fromUnit === "GRAM" && toUnit === "KILOGRAM") ||
    (fromUnit === "MILLILITER" && toUnit === "LITER")
  )
    return qty / 1000;
  if (
    (fromUnit === "KILOGRAM" && toUnit === "GRAM") ||
    (fromUnit === "LITER" && toUnit === "MILLILITER")
  )
    return qty * 1000;
  return qty;
};

// All quantities use max 3 decimal places (fixes values like 0.30000000000000027)
export const round3 = (value) => {
  const number = Number(value);
  if (
    value === null ||
    value === undefined ||
    value === "" ||
    Number.isNaN(number)
  )
    return 0;
  return Math.round((number + Number.EPSILON) * 1000) / 1000;
};

export const formatQuantity = (quantity, unit) =>
  `${round3(quantity)} ${UNIT_LABEL[unit] || unit || ""}`.trim();
