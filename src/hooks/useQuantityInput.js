import { useState } from "react";

import {
  convertUnit,
  hasLoosePieces,
  isCountUnit,
  packLabel,
  PIECES_LABEL,
  piecesToStock,
  round3,
  stockToPacks,
  UNIT_LABEL,
  unitsFor,
} from "../utility/units";

// Extra "unit" for KG / L: count of bags / bottles (x packing size)
export const PACK = "PACK";
// Extra "unit" for count units: loose pieces (/ packing size), e.g. 20 pens of a 25 packet = 0.8 PACKET
export const PIECES = "PIECES";
export const SMALL_UNITS = ["GRAM", "MILLILITER"];

/**
 * Quantity typed in any compatible unit (or bags / bottles / loose pieces), converted to the packing unit.
 * Returns the typed value, the chosen unit, the quantity in the packing unit and the transfer metadata.
 */
export default function useQuantityInput(packingUnit, packingSize) {
  const [value, setValue] = useState("");
  const [unit, setUnit] = useState(packingUnit);

  // another packing picked (claim): start over in its unit
  const packingKey = `${packingUnit}|${packingSize}`;
  const [lastPackingKey, setLastPackingKey] = useState(packingKey);
  if (packingKey !== lastPackingKey) {
    setLastPackingKey(packingKey);
    setUnit(packingUnit);
    setValue("");
  }

  const isCount = isCountUnit(packingUnit);
  const loosePieces = hasLoosePieces(packingUnit, packingSize);
  const units = !packingUnit
    ? []
    : isCount
      ? [packingUnit, ...(loosePieces ? [PIECES] : [])]
      : [...unitsFor(packingUnit), PACK];

  const unitLabel = (u) => {
    if (u === PACK) return packLabel(packingUnit);
    if (u === PIECES) return PIECES_LABEL;
    return isCount && loosePieces ? packLabel(u) : UNIT_LABEL[u];
  };

  const quantity =
    value === "" || !packingUnit
      ? 0
      : round3(
          unit === PACK
            ? parseFloat(value) * parseFloat(packingSize)
            : unit === PIECES
              ? piecesToStock(value, packingSize)
              : convertUnit(value, unit, packingUnit),
        );

  const metadata =
    unit === PACK
      ? {
          transferType: "bags",
          transferUnit: packingUnit,
          weight: `${quantity.toFixed(2)} ${packingUnit}`,
          unit: String(Number(value).toFixed(2)),
        }
      : {
          transferType: "weight",
          transferUnit: unit === PIECES ? packingUnit : unit,
          weight: `${Number(value || 0).toFixed(2)} ${unit === PIECES ? PIECES_LABEL : unit}`,
          // equivalent bags / bottles / packets
          unit: String(stockToPacks(quantity, packingUnit, packingSize).toFixed(2)),
        };

  const onChangeValue = (text) => {
    const normalized = text.replace(",", ".");
    const pattern = SMALL_UNITS.includes(unit) ? /^\d*$/ : /^\d*\.?\d{0,3}$/;
    if (normalized === "" || pattern.test(normalized)) setValue(normalized);
  };

  const onChangeUnit = (next) => {
    setUnit(next);
    if (SMALL_UNITS.includes(next) && value.includes(".")) setValue("");
  };

  return {
    value,
    unit,
    units,
    unitLabel,
    quantity,
    metadata,
    packingUnit,
    wholeOnly: SMALL_UNITS.includes(unit),
    onChangeValue,
    onChangeUnit,
  };
}
