export const INK = "#f4efe6";
export const GOLD = "#e7b15a";
export const BLOOD = "#c4493a";
export const BG = "#14110e";
export const PANEL = "#1c1814";
export const SKIN_SICK = "#b7c4a4";
export const SKIN_WARM = "#e4cbb8";
export const COATS = [
  "#6e4b3a",
  "#3d4f62",
  "#7a3e3a",
  "#4e5a3a",
  "#c4a574",
  "#2f3a44",
  "#8a5a44",
  "#5c4d68",
];
export const HAIR = ["#1a1410", "#4a3428", "#cbbfa8", "#241e1a", "#6b3a2a", "#3a332e"];

export function coatOf(look: number) {
  return COATS[Math.abs(look) % COATS.length]!;
}

export function hairOf(look: number) {
  return HAIR[Math.abs(look >> 3) % HAIR.length]!;
}
