export const GRID_SPACER = "__grid_spacer__";

// Pads a list so the last row of a multi-column FlatList is full — otherwise a
// lone last card stretches across every column.
export const padGrid = (data, columns) => {
  const remainder = data.length % columns;
  if (columns < 2 || remainder === 0) return data;
  return [
    ...data,
    ...Array.from({ length: columns - remainder }, (_, i) => ({
      [GRID_SPACER]: true,
      spacerKey: `${GRID_SPACER}${i}`,
    })),
  ];
};

export const isGridSpacer = (item) => !!item?.[GRID_SPACER];
