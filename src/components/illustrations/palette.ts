/** Palet ilustrasi storybook — satu sumber warna untuk semua SVG. */
export const INK = "#3f3557";
export const STROKE = 2.5;

export const C = {
  ink: INK,
  inkSoft: "#6c5f86",
  white: "#ffffff",
  cream: "#fff4de",
  creamDeep: "#fae6c3",
  peach: "#ffc2a3",
  peachDeep: "#f6a07f",
  coral: "#f28a7a",
  coralDeep: "#d96a5c",
  lilac: "#c8b5ee",
  lilacDeep: "#a98fdd",
  lilacPale: "#e9e0f8",
  seafoam: "#bfeadb",
  teal: "#5dbdb0",
  tealDeep: "#2e817c",
  gold: "#ffd873",
  goldDeep: "#e0a72b",
  goldPale: "#fff1c4",
  skin: "#f7d2b8",
  skinShade: "#eab597",
  blush: "#f49b9b",
  hair: "#3b2622",
  hairLight: "#5a3a30",
  denim: "#9bb6e4",
  denimDeep: "#7896cf",
  wood: "#d9a679",
  woodDeep: "#b9825a",
  stone: "#d8d0e6",
  stoneDeep: "#b6aacb",
  leaf: "#8fcf9e",
  leafDeep: "#5fae7a",
  sand: "#f6e3bd",
  sandDeep: "#ebcd97",
  rose: "#f2a0b6",
  roseDeep: "#d8668a",
} as const;

export const line = {
  stroke: INK,
  strokeWidth: STROKE,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
};
