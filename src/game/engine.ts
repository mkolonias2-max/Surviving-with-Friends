import { takeIdentity } from "./cast";
import {
  cheapestBase,
  derive,
  defOf,
  emptyStacks,
  priceFor,
  type DownId,
  type Stats,
} from "./downs";
import { coatOf } from "./palette";

export type Mode = "title" | "play" | "shop" | "dead";

export type Friend = {
  id: number;
  name: string;
  line: string;
  x: number;
  y: number;
  px: number;
  py: number;
  r: number;
  pace: number;
  look: number;
  bob: number;
  alive: boolean;
};

export type Bullet = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  r: number;
  cloth: boolean;
  aversion: number;
  alive: boolean;
};

export type Particle = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  max: number;
  r: number;
  color: string;
  alive: boolean;
};

export type Decal = { x: number; y: number; look: number; life: number };

export type Toast = { name: string; line: string; t: number };

export type Save = {
  version: 1;
  bestSpared: number;
  bestTime: number;
  cleanDawns: number;
};

export type OfferView = {
  id: DownId;
  name: string;
  blurb: string;
  note: string;
  price: number;
  stack: number;
  max: number;
  afford: boolean;
  dream: boolean;
};

export type View = {
  mode: Mode;
  time: number;
  timeLabel: string;
  kills: number;
  scrap: number;
  score: number;
  hp: number;
  maxHp: number;
  label: string;
  harmless: boolean;
  armed: boolean;
  offers: OfferView[];
  toast: { name: string; line: string } | null;
  showDawn: boolean;
  cleanDawn: boolean;
  bestSpared: number;
  bestTime: number;
  bestTimeLabel: string;
  cleanDawns: number;
  lastName: string;
  owned: string[];
  flash: string | null;
  shopPulse: boolean;
  canReroll: boolean;
  rerollCost: number;
};

const SAVE_KEY = "survivors-mercy-v1";
const REROLL = 12;

export type Player = {
  x: number;
  y: number;
  px: number;
  py: number;
  facingX: number;
  facingY: number;
  r: number;
  dashT: number;
  dashCd: number;
  iframe: number;
  fireCd: number;
  mag: number;
  reload: number;
  pulseCd: number;
  bob: number;
  recoil: number;
};

export type Game = {
  mode: Mode;
  time: number;
  kills: number;
  scrap: number;
  score: number;
  hp: number;
  maxHp: number;
  player: Player;
  friends: Friend[];
  bullets: Bullet[];
  particles: Particle[];
  decals: Decal[];
  stacks: Record<DownId, number>;
  stats: Stats;
  offers: DownId[];
  owned: DownId[];
  toast: Toast | null;
  toastQ: { name: string; line: string }[];
  shake: number;
  hitstop: number;
  dawn: boolean;
  dawnT: number;
  cleanDawn: boolean;
  lastName: string;
  grace: number;
  spawnCd: number;
  nextId: number;
  castI: number;
  seed: number;
  keys: Set<string>;
  qaKeys: Set<string> | null;
  stickX: number;
  stickY: number;
  dashQueued: boolean;
  dashBuffer: number;
  best: Save;
  bestDirty: boolean;
  lastSave: number;
  flash: string | null;
  flashT: number;
  hurt: number;
  biteCd: number;
  ringR: number;
  ringMax: number;
  ringA: number;
  sfx: string[];
  viewW: number;
  viewH: number;
  dpr: number;
  reduce: boolean;
};

export function formatTime(t: number) {
  const s = Math.max(0, Math.floor(t));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${m}:${r.toString().padStart(2, "0")}`;
}

function freshPlayer(): Player {
  return {
    x: 0,
    y: 0,
    px: 0,
    py: 0,
    facingX: 0,
    facingY: -1,
    r: 10,
    dashT: 0,
    dashCd: 0,
    iframe: 0,
    fireCd: 0.25,
    mag: 0,
    reload: 0,
    pulseCd: 0,
    bob: 0,
    recoil: 0,
  };
}

function blankSave(): Save {
  return { version: 1, bestSpared: 0, bestTime: 0, cleanDawns: 0 };
}

export function createGame(): Game {
  const stacks = emptyStacks();
  return {
    mode: "title",
    time: 0,
    kills: 0,
    scrap: 0,
    score: 0,
    hp: 100,
    maxHp: 100,
    player: freshPlayer(),
    friends: [],
    bullets: [],
    particles: [],
    decals: [],
    stacks,
    stats: derive(stacks),
    offers: [],
    owned: [],
    toast: null,
    toastQ: [],
    shake: 0,
    hitstop: 0,
    dawn: false,
    dawnT: 0,
    cleanDawn: false,
    lastName: "",
    grace: 0,
    spawnCd: 0,
    nextId: 1,
    castI: 0,
    seed: 1,
    keys: new Set(),
    qaKeys: null,
    stickX: 0,
    stickY: 0,
    dashQueued: false,
    dashBuffer: 0,
    best: blankSave(),
    bestDirty: false,
    lastSave: -10,
    flash: null,
    flashT: 0,
    hurt: 0,
    biteCd: 0,
    ringR: 0,
    ringMax: 0,
    ringA: 0,
    sfx: [],
    viewW: 390,
    viewH: 844,
    dpr: 1,
    reduce: false,
  };
}

export function loadBest(g: Game) {
  if (typeof localStorage === "undefined") return;
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return;
    const parsed = JSON.parse(raw) as Partial<Save>;
    if (parsed.version !== 1) return;
    g.best = {
      version: 1,
      bestSpared: Number(parsed.bestSpared) || 0,
      bestTime: Number(parsed.bestTime) || 0,
      cleanDawns: Number(parsed.cleanDawns) || 0,
    };
  } catch {
    /* ignore broken saves */
  }
}

function persist(g: Game) {
  g.bestDirty = false;
  if (typeof localStorage === "undefined") return;
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(g.best));
  } catch {
    /* private mode */
  }
}

function rng(g: Game) {
  g.seed = (Math.imul(g.seed, 1664525) + 1013904223) >>> 0;
  return g.seed / 4294967296;
}

function noteBest(g: Game) {
  if (g.score > g.best.bestSpared) {
    g.best.bestSpared = g.score;
    g.bestDirty = true;
  }
  if (g.time > g.best.bestTime) {
    g.best.bestTime = g.time;
    g.bestDirty = true;
  }
  if (g.bestDirty && g.time - g.lastSave > 2) {
    g.lastSave = g.time;
    persist(g);
  }
}

function spawnFriend(g: Game, x: number, y: number) {
  const id = g.nextId++;
  const who = takeIdentity(g.castI++);
  const look = (id * 97 + Math.floor(rng(g) * 1000)) >>> 0;
  const roll = look % 7;
  const pace = roll === 0 ? 1.42 : roll === 1 ? 0.8 : 1;
  const r = roll === 0 ? 11 : roll === 1 ? 15 : 13;
  g.friends.push({
    id,
    name: who.name,
    line: who.line,
    x,
    y,
    px: 0,
    py: 0,
    r,
    pace,
    look,
    bob: rng(g) * 6,
    alive: true,
  });
}

function ringSpawn(g: Game) {
  const base = Math.atan2(g.player.facingY, g.player.facingX);
  const gap = 1.05;
  for (let i = 0; i < 6; i++) {
    const a = base + gap + (i / 5) * (Math.PI * 2 - gap * 2);
    const dist = 240 + rng(g) * 50;
    spawnFriend(g, Math.cos(a) * dist, Math.sin(a) * dist);
  }
}

function offscreen(g: Game) {
  const w = g.viewW || 390;
  const h = g.viewH || 844;
  const m = 48;
  const edge = Math.floor(rng(g) * 4);
  if (edge === 0) return { x: g.player.x + (rng(g) - 0.5) * w, y: g.player.y - h / 2 - m };
  if (edge === 1) return { x: g.player.x + (rng(g) - 0.5) * w, y: g.player.y + h / 2 + m };
  if (edge === 2) return { x: g.player.x - w / 2 - m, y: g.player.y + (rng(g) - 0.5) * h };
  return { x: g.player.x + w / 2 + m, y: g.player.y + (rng(g) - 0.5) * h };
}

export function startRun(g: Game) {
  g.mode = "play";
  g.time = 0;
  g.kills = 0;
  g.scrap = 0;
  g.score = 0;
  g.stacks = emptyStacks();
  g.stats = derive(g.stacks);
  g.maxHp = g.stats.maxHp;
  g.hp = g.maxHp;
  g.player = freshPlayer();
  g.friends = [];
  g.bullets = [];
  g.particles = [];
  g.decals = [];
  g.offers = [];
  g.owned = [];
  g.toast = null;
  g.toastQ = [];
  g.shake = 0;
  g.hitstop = 0;
  g.dawn = false;
  g.dawnT = 0;
  g.cleanDawn = false;
  g.lastName = "";
  g.grace = 0.65;
  g.spawnCd = 2.4;
  g.flash = null;
  g.flashT = 0;
  g.hurt = 0;
  g.biteCd = 0;
  g.ringA = 0;
  g.dashQueued = false;
  g.sfx.length = 0;
  ringSpawn(g);
}

export function toTitle(g: Game) {
  g.mode = "title";
  g.toast = null;
  g.flashT = 0;
}

export function rollOffers(g: Game) {
  const pool = DOWNS_POOL(g);
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(rng(g) * (i + 1));
    const a = pool[i]!;
    pool[i] = pool[j]!;
    pool[j] = a;
  }
  g.offers = pool.slice(0, 3);
}

function DOWNS_POOL(g: Game) {
  const ids: DownId[] = [];
  for (const d of [
    "pinch",
    "slack",
    "short",
    "plate",
    "mag",
    "hands",
    "shoulder",
    "aversion",
    "voice",
    "chamber",
    "cloth",
  ] as const) {
    if (g.stacks[d] < defOf(d).max) ids.push(d);
  }
  return ids;
}

export function openShop(g: Game) {
  if (g.mode !== "play") return;
  if (g.offers.length === 0) rollOffers(g);
  g.mode = "shop";
}

export function closeShop(g: Game) {
  if (g.mode === "shop") g.mode = "play";
}

export function reroll(g: Game) {
  if (g.scrap < REROLL) return false;
  if (DOWNS_POOL(g).length === 0) return false;
  g.scrap -= REROLL;
  rollOffers(g);
  g.sfx.push("roll");
  return true;
}

export function buy(g: Game, id: DownId) {
  const def = defOf(id);
  if (g.stacks[id] >= def.max) return false;
  const price = priceFor(id, g.stacks[id]);
  if (g.scrap < price) return false;
  g.scrap -= price;
  g.stacks[id] += 1;
  g.owned.push(id);
  const prevMax = g.maxHp;
  g.stats = derive(g.stacks);
  g.maxHp = g.stats.maxHp;
  if (id === "shoulder") g.hp = Math.min(g.maxHp, g.hp + (g.maxHp - prevMax));
  if (id === "chamber") g.player.mag = g.stats.mag;
  if (id === "hands" && g.stacks.hands === 1) g.player.pulseCd = 0.3;
  if (id === "cloth") {
    g.flash = "It can't kill them anymore.";
    g.flashT = 3.4;
  }
  const idx = g.offers.indexOf(id);
  if (idx >= 0 && g.stacks[id] >= def.max) {
    const pool = DOWNS_POOL(g).filter((d) => !g.offers.includes(d));
    if (pool.length) g.offers[idx] = pool[Math.floor(rng(g) * pool.length)]!;
    else g.offers.splice(idx, 1);
  }
  g.sfx.push("buy");
  return true;
}

function shove(g: Game, radius: number, force: number) {
  for (const f of g.friends) {
    if (!f.alive) continue;
    const dx = f.x - g.player.x;
    const dy = f.y - g.player.y;
    const d = Math.hypot(dx, dy) || 1;
    const reach = radius + f.r;
    if (d < reach) {
      const k = (1 - d / reach) * force;
      f.px += (dx / d) * k;
      f.py += (dy / d) * k;
    }
  }
  g.ringR = 12;
  g.ringMax = radius;
  g.ringA = 0.7;
}

function burst(g: Game, x: number, y: number, color: string, n: number, speed: number) {
  for (let i = 0; i < n; i++) {
    if (g.particles.length > 180) return;
    const a = rng(g) * Math.PI * 2;
    const s = speed * (0.4 + rng(g));
    g.particles.push({
      x,
      y,
      vx: Math.cos(a) * s,
      vy: Math.sin(a) * s,
      life: 0.35 + rng(g) * 0.4,
      max: 0.75,
      r: 1.4 + rng(g) * 1.8,
      color,
      alive: true,
    });
  }
}

function killFriend(g: Game, f: Friend) {
  if (!f.alive) return;
  f.alive = false;
  g.kills += 1;
  g.lastName = f.name;
  const item = { name: f.name, line: f.line };
  if (!g.toast) g.toast = { ...item, t: 2.5 };
  else if (g.toastQ.length < 8) g.toastQ.push(item);
  g.shake = Math.max(g.shake, 8);
  g.hitstop = 0.055;
  g.hurt = Math.min(1, g.hurt + 0.45);
  g.sfx.push("kill");
  g.decals.push({ x: f.x, y: f.y, look: f.look, life: 22 });
  if (g.decals.length > 16) g.decals.shift();
  burst(g, f.x, f.y - 14, coatOf(f.look), 12, 70);
}

function shoot(g: Game) {
  const { stats, player } = g;
  const base = Math.atan2(player.facingY, player.facingX);
  const n = stats.bulletCount;
  for (let i = 0; i < n; i++) {
    const t = n === 1 ? 0 : i / (n - 1) - 0.5;
    const a = base + t * stats.spread;
    const c = Math.cos(a);
    const s = Math.sin(a);
    g.bullets.push({
      x: player.x + c * 16,
      y: player.y + s * 16,
      vx: c * stats.bulletSpeed,
      vy: s * stats.bulletSpeed,
      life: stats.bulletLife,
      r: stats.cloth ? 7 : 3.2,
      cloth: stats.cloth,
      aversion: stats.aversion,
      alive: true,
    });
  }
  player.recoil = 1;
  g.sfx.push("shot");
  if (g.bullets.length > 90) g.bullets.splice(0, g.bullets.length - 90);
}

function sweepDead<T extends { alive: boolean }>(list: T[]) {
  for (let i = list.length - 1; i >= 0; i--) {
    if (!list[i]!.alive) {
      const last = list.pop();
      if (last && i < list.length) list[i] = last;
    }
  }
}

function nearestFriend(g: Game, x: number, y: number, range: number) {
  let best: Friend | null = null;
  let bestD = range * range;
  for (const f of g.friends) {
    if (!f.alive) continue;
    const dx = f.x - x;
    const dy = f.y - y;
    const d2 = dx * dx + dy * dy;
    if (d2 < bestD) {
      bestD = d2;
      best = f;
    }
  }
  return best;
}

function separate(g: Game) {
  const list = g.friends;
  for (let i = 0; i < list.length; i++) {
    const a = list[i]!;
    if (!a.alive) continue;
    for (let j = i + 1; j < list.length; j++) {
      const b = list[j]!;
      if (!b.alive) continue;
      let dx = b.x - a.x;
      let dy = b.y - a.y;
      const min = (a.r + b.r) * 0.92;
      const d2 = dx * dx + dy * dy;
      if (d2 < min * min && d2 > 0.0001) {
        const d = Math.sqrt(d2);
        const push = ((min - d) / d) * 0.5;
        dx *= push;
        dy *= push;
        a.x -= dx;
        a.y -= dy;
        b.x += dx;
        b.y += dy;
      }
    }
  }
}

function readMove(g: Game) {
  const keys = g.qaKeys ?? g.keys;
  let mx = g.stickX;
  let my = g.stickY;
  if (keys.has("KeyA") || keys.has("ArrowLeft")) mx -= 1;
  if (keys.has("KeyD") || keys.has("ArrowRight")) mx += 1;
  if (keys.has("KeyW") || keys.has("ArrowUp")) my -= 1;
  if (keys.has("KeyS") || keys.has("ArrowDown")) my += 1;
  let mag = Math.hypot(mx, my);
  if (mag > 1) {
    mx /= mag;
    my /= mag;
    mag = 1;
  }
  return { mx, my, mag };
}

function stepPlay(g: Game, dt: number) {
  g.time += dt;
  g.grace = Math.max(0, g.grace - dt);
  g.biteCd = Math.max(0, g.biteCd - dt);
  g.scrap += dt * 7;
  g.score = Math.floor(g.time * 8 - g.kills * 75);

  if (!g.dawn && g.time >= 180) {
    g.dawn = true;
    g.dawnT = 6.5;
    if (g.kills === 0) {
      g.cleanDawn = true;
      g.best.cleanDawns += 1;
      g.bestDirty = true;
    }
  }
  if (g.dawnT > 0) g.dawnT -= dt;
  if (g.flashT > 0) {
    g.flashT -= dt;
    if (g.flashT <= 0) g.flash = null;
  }
  if (g.toast) {
    g.toast.t -= dt;
    if (g.toast.t <= 0) {
      const next = g.toastQ.shift();
      g.toast = next ? { ...next, t: 2.35 } : null;
    }
  }
  g.shake = Math.max(0, g.shake - dt * 14);
  g.hurt = Math.max(0, g.hurt - dt * 1.4);
  if (g.ringA > 0) {
    g.ringR += dt * Math.max(80, g.ringMax * 3);
    g.ringA -= dt * 1.6;
  }
  g.player.recoil = Math.max(0, g.player.recoil - dt * 6);

  const p = g.player;
  const held = g.qaKeys ?? g.keys;
  const wantDash = g.dashQueued || held.has("Space");
  if (wantDash && p.dashCd <= 0) {
    p.dashT = 0.16;
    p.dashCd = g.stats.dashCd;
    p.iframe = Math.max(p.iframe, 0.3);
    shove(g, 58, 170);
    g.dashQueued = false;
    g.sfx.push("dash");
  } else if (g.dashQueued) {
    g.dashBuffer -= dt;
    if (g.dashBuffer <= 0) g.dashQueued = false;
  }
  if (p.dashCd > 0) p.dashCd -= dt;
  if (p.dashT > 0) p.dashT -= dt;
  if (p.iframe > 0) p.iframe -= dt;

  if (g.stats.pulseInterval > 0) {
    p.pulseCd -= dt;
    if (p.pulseCd <= 0) {
      shove(g, g.stats.pulseRadius, 230);
      p.pulseCd = g.stats.pulseInterval;
      g.sfx.push("pulse");
      burst(g, p.x, p.y, "#e7b15a", 8, 40);
    }
  }

  let { mx, my, mag } = readMove(g);
  const moving = mag > 0.18;
  if (!moving && p.dashT > 0) {
    mx = p.facingX;
    my = p.facingY;
    mag = 1;
  }
  const speed = g.stats.speed * (p.dashT > 0 ? 2.65 : 1);
  if (mag > 0.18) {
    p.facingX = mx;
    p.facingY = my;
    p.bob += dt * 10;
  }
  p.x += (mx * speed + p.px) * dt;
  p.y += (my * speed + p.py) * dt;
  p.px *= Math.exp(-7 * dt);
  p.py *= Math.exp(-7 * dt);

  const unlimited = g.stats.mag === 0;
  if (!unlimited && p.reload > 0) {
    p.reload -= dt;
    if (p.reload <= 0) p.mag = g.stats.mag;
  } else if (p.fireCd > 0) {
    p.fireCd -= dt;
  } else if (moving && g.grace <= 0) {
    shoot(g);
    p.fireCd = g.stats.fireInterval;
    if (!unlimited) {
      p.mag -= 1;
      if (p.mag <= 0) p.reload = g.stats.reload;
    }
  }

  for (const b of g.bullets) {
    if (!b.alive) continue;
    if (b.aversion > 0) {
      const f = nearestFriend(g, b.x, b.y, 150);
      if (f) {
        const dx = f.x - b.x;
        const dy = f.y - b.y;
        const cross = b.vx * dy - b.vy * dx;
        let sgn = Math.sign(cross);
        if (sgn === 0) sgn = 1;
        const theta = -sgn * b.aversion * dt;
        const c = Math.cos(theta);
        const s = Math.sin(theta);
        const nvx = b.vx * c - b.vy * s;
        const nvy = b.vx * s + b.vy * c;
        b.vx = nvx;
        b.vy = nvy;
      }
    }
    b.x += b.vx * dt;
    b.y += b.vy * dt;
    b.life -= dt;
    if (b.life <= 0) {
      b.alive = false;
      continue;
    }
    for (const f of g.friends) {
      if (!f.alive) continue;
      const dx = f.x - b.x;
      const dy = f.y - b.y;
      const rr = f.r * 0.72 + b.r;
      if (dx * dx + dy * dy <= rr * rr) {
        if (b.cloth) {
          const d = Math.hypot(dx, dy) || 1;
          f.px += (dx / d) * 240;
          f.py += (dy / d) * 240;
          b.alive = false;
        } else {
          killFriend(g, f);
          b.alive = false;
        }
        break;
      }
    }
  }
  sweepDead(g.bullets);

  const cruise = 30 + Math.min(96, g.time * 0.42);
  for (const f of g.friends) {
    if (!f.alive) continue;
    const dx = p.x - f.x;
    const dy = p.y - f.y;
    const d = Math.hypot(dx, dy) || 1;
    if (d > 1500) {
      f.alive = false;
      continue;
    }
    const sp = cruise * f.pace * g.stats.seek;
    const wob = Math.sin(g.time * 0.85 + f.id * 1.7) * sp * 0.34;
    const vx = (dx / d) * sp + (-dy / d) * wob + f.px;
    const vy = (dy / d) * sp + (dx / d) * wob + f.py;
    f.x += vx * dt;
    f.y += vy * dt;
    f.px *= Math.exp(-4.2 * dt);
    f.py *= Math.exp(-4.2 * dt);
    f.bob += dt * (5 + sp * 0.04);
  }

  separate(g);

  if (p.iframe <= 0 && g.grace <= 0) {
    for (const f of g.friends) {
      if (!f.alive) continue;
      const dx = p.x - f.x;
      const dy = p.y - f.y;
      const rr = p.r + f.r * 0.72;
      if (dx * dx + dy * dy < rr * rr) {
        g.hp -= 24 * dt;
        const d = Math.hypot(dx, dy) || 1;
        p.px += (dx / d) * 220;
        p.py += (dy / d) * 220;
        f.px -= (dx / d) * 60;
        f.py -= (dy / d) * 60;
        g.hurt = Math.min(1, g.hurt + dt * 3.2);
        g.shake = Math.max(g.shake, 2.5);
        if (g.biteCd <= 0) {
          g.sfx.push("bite");
          g.biteCd = 0.45;
        }
      }
    }
  }

  sweepDead(g.friends);

  g.spawnCd -= dt;
  const cap = Math.min(52, 8 + Math.floor(g.time / 4.5));
  const u = Math.min(1, g.time / 180);
  if (g.spawnCd <= 0 && g.friends.length < cap) {
    const spot = offscreen(g);
    spawnFriend(g, spot.x, spot.y);
    g.spawnCd = 1.28 - u * 0.72;
  }

  for (const particle of g.particles) {
    if (!particle.alive) continue;
    particle.life -= dt;
    particle.x += particle.vx * dt;
    particle.y += particle.vy * dt;
    particle.vy -= 18 * dt;
    if (particle.life <= 0) particle.alive = false;
  }
  sweepDead(g.particles);
  for (const decal of g.decals) decal.life -= dt;

  noteBest(g);

  if (g.hp <= 0) {
    g.hp = 0;
    g.mode = "dead";
    noteBest(g);
    persist(g);
  }
}

export function step(g: Game, dt: number) {
  if (g.mode !== "play") return;
  if (g.hitstop > 0) {
    g.hitstop -= dt;
    return;
  }
  stepPlay(g, dt);
}

export function view(g: Game): View {
  const offers: OfferView[] = g.offers.map((id) => {
    const def = defOf(id);
    const stack = g.stacks[id];
    const price = priceFor(id, stack);
    return {
      id,
      name: def.name,
      blurb: def.blurb,
      note: def.note,
      price,
      stack,
      max: def.max,
      afford: g.scrap >= price && stack < def.max,
      dream: Boolean(def.dream),
    };
  });
  return {
    mode: g.mode,
    time: g.time,
    timeLabel: formatTime(g.time),
    kills: g.kills,
    scrap: Math.floor(g.scrap),
    score: g.score,
    hp: g.hp,
    maxHp: g.maxHp,
    label: g.stats.label,
    harmless: g.stats.lethality === 0,
    armed: g.stats.lethality >= 0.78,
    offers,
    toast: g.toast ? { name: g.toast.name, line: g.toast.line } : null,
    showDawn: g.dawnT > 0,
    cleanDawn: g.cleanDawn,
    bestSpared: g.best.bestSpared,
    bestTime: g.best.bestTime,
    bestTimeLabel: formatTime(g.best.bestTime),
    cleanDawns: g.best.cleanDawns,
    lastName: g.lastName,
    owned: g.owned.map((id) => defOf(id).name),
    flash: g.flashT > 0 ? g.flash : null,
    shopPulse: g.mode === "play" && g.owned.length === 0 && g.scrap >= cheapestBase() && g.time > 2.5,
    canReroll: g.scrap >= REROLL && DOWNS_POOL(g).length > 0,
    rerollCost: REROLL,
  };
}

export function attachProbe(g: Game) {
  if (typeof window === "undefined") return;
  window.__controlsTest = {
    getX: () => g.player.x,
    getY: () => g.player.y,
    getSpeed: () => {
      const { mx, my, mag } = readMove(g);
      if (mag <= 0.18 && g.player.dashT <= 0) return Math.hypot(g.player.px, g.player.py);
      const speed = g.stats.speed * (g.player.dashT > 0 ? 2.65 : 1);
      return Math.hypot(mx * speed + g.player.px, my * speed + g.player.py);
    },
    getYaw: () => Math.atan2(g.player.facingY, g.player.facingX),
    setKeys: (codes: string[]) => {
      g.qaKeys = new Set(codes);
    },
  };
  (window as Window & { __survivors?: Game }).__survivors = g;
}

declare global {
  interface Window {
    __ready?: boolean;
    __controlsTest?: {
      getX: () => number;
      getY: () => number;
      getSpeed: () => number;
      getYaw: () => number;
      setKeys: (codes: string[]) => void;
    };
  }
}
