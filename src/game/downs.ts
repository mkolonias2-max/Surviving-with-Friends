export type DownId =
  | "pinch"
  | "slack"
  | "short"
  | "plate"
  | "mag"
  | "hands"
  | "shoulder"
  | "aversion"
  | "voice"
  | "chamber"
  | "cloth";

export type DownDef = {
  id: DownId;
  name: string;
  blurb: string;
  note: string;
  base: number;
  max: number;
  dream?: boolean;
};

export const DOWNS: DownDef[] = [
  {
    id: "pinch",
    name: "Pinch the barrel",
    blurb: "Bend it narrower. Fewer shots leave the gun.",
    note: "One less barrel",
    base: 30,
    max: 2,
  },
  {
    id: "slack",
    name: "Slack trigger",
    blurb: "The sear is worn. It forgets to fire.",
    note: "Fires slower",
    base: 28,
    max: 5,
  },
  {
    id: "short",
    name: "Short powder",
    blurb: "Rounds die in the air, short of a body.",
    note: "Shorter range",
    base: 34,
    max: 4,
  },
  {
    id: "plate",
    name: "Drop the plate",
    blurb: "Armor on the ground. You are lighter.",
    note: "Move faster",
    base: 26,
    max: 5,
  },
  {
    id: "mag",
    name: "Throw the spare",
    blurb: "Hurl the extra magazine and slip the gap.",
    note: "Dash returns sooner",
    base: 36,
    max: 3,
  },
  {
    id: "hands",
    name: "Open hands",
    blurb: "For a moment you lead with your palms, not the gun.",
    note: "A shove, on a rhythm",
    base: 42,
    max: 4,
  },
  {
    id: "shoulder",
    name: "Bare shoulder",
    blurb: "You stop bracing. The bites still land. You last.",
    note: "More time on your feet",
    base: 32,
    max: 4,
  },
  {
    id: "aversion",
    name: "Bent sight",
    blurb: "The barrel flinches from faces you know.",
    note: "Shots drift off friends",
    base: 64,
    max: 4,
  },
  {
    id: "voice",
    name: "Say their names",
    blurb: "Some of them hesitate when you speak.",
    note: "They follow more slowly",
    base: 58,
    max: 3,
  },
  {
    id: "chamber",
    name: "One in the chamber",
    blurb: "Empty it. The reload is the quiet part.",
    note: "Long quiet reloads",
    base: 72,
    max: 2,
  },
  {
    id: "cloth",
    name: "Cloth rounds",
    blurb: "Rags instead of lead. It can only push.",
    note: "Nothing you fire can kill",
    base: 140,
    max: 1,
    dream: true,
  },
];

const BY_ID = Object.fromEntries(DOWNS.map((d) => [d.id, d])) as Record<DownId, DownDef>;

export function defOf(id: DownId) {
  return BY_ID[id];
}

export function emptyStacks(): Record<DownId, number> {
  return {
    pinch: 0,
    slack: 0,
    short: 0,
    plate: 0,
    mag: 0,
    hands: 0,
    shoulder: 0,
    aversion: 0,
    voice: 0,
    chamber: 0,
    cloth: 0,
  };
}

export function priceFor(id: DownId, stack: number) {
  return Math.round(defOf(id).base * Math.pow(1.4, stack));
}

export type Stats = {
  bulletCount: number;
  spread: number;
  fireInterval: number;
  bulletLife: number;
  bulletSpeed: number;
  aversion: number;
  cloth: boolean;
  mag: number;
  reload: number;
  speed: number;
  dashCd: number;
  pulseInterval: number;
  pulseRadius: number;
  maxHp: number;
  seek: number;
  lethality: number;
  label: string;
};

export function derive(s: Record<DownId, number>): Stats {
  const bulletCount = Math.max(1, 3 - s.pinch);
  const spread = bulletCount === 1 ? 0 : 0.52 - s.pinch * 0.12;
  const fireInterval = 0.22 * Math.pow(1.34, s.slack);
  const bulletLife = 0.5 * Math.pow(0.74, s.short);
  const bulletSpeed = 440 * Math.pow(0.9, s.short);
  const aversion = s.aversion * 2.6;
  const cloth = s.cloth > 0;
  const mag = s.chamber === 0 ? 0 : Math.max(1, 4 - s.chamber);
  const reload = 0.85 + s.chamber * 0.6;
  const speed = 158 * (1 + s.plate * 0.11);
  const dashCd = Math.max(0.62, 1.85 - s.mag * 0.32);
  const pulseInterval = s.hands === 0 ? 0 : Math.max(1.05, 2.45 - s.hands * 0.3);
  const pulseRadius = 64 + s.hands * 16;
  const maxHp = 100 + s.shoulder * 22;
  const seek = Math.max(0.5, 1 - s.voice * 0.14);
  let L = 1;
  L *= Math.pow(0.72, s.slack);
  L *= Math.pow(0.78, s.short);
  L *= Math.pow(0.62, s.pinch);
  L *= Math.pow(0.74, s.aversion);
  L *= Math.pow(0.62, s.chamber);
  if (cloth) L = 0;
  const label =
    L === 0
      ? "Harmless"
      : L < 0.28
        ? "Reluctant"
        : L < 0.5
          ? "Worn"
          : L < 0.78
            ? "Still armed"
            : "A perfect gun";
  return {
    bulletCount,
    spread,
    fireInterval,
    bulletLife,
    bulletSpeed,
    aversion,
    cloth,
    mag,
    reload,
    speed,
    dashCd,
    pulseInterval,
    pulseRadius,
    maxHp,
    seek,
    lethality: L,
    label,
  };
}

export function cheapestBase() {
  return Math.min(...DOWNS.map((d) => d.base));
}
