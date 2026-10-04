// Same unit rules as the web frontend (frontend/src/component/utils/units.js).

export const UNIT_LABEL = {
  KILOGRAM: "KG",
  GRAM: "G",
  LITER: "L",
  MILLILITER: "ML",
  NOS: "NOS",
  BUNDLE: "BUNDLE",
  PACKET: "PACKET",
};

const WEIGHT_UNITS = ["KILOGRAM", "GRAM"];
const VOLUME_UNITS = ["LITER", "MILLILITER"];

// Count units are never converted to another unit
export const COUNT_UNITS = ["NOS", "BUNDLE", "PACKET"];
export const isCountUnit = (unit) => COUNT_UNITS.includes(unit);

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
