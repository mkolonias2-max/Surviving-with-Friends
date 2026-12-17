import type { Friend, Game } from "./engine";
import { BG, GOLD, INK, SKIN_SICK, SKIN_WARM, coatOf, hairOf } from "./palette";

function hash(n: number) {
  n = Math.imul(n ^ (n >>> 16), 0x7feb352d);
  n = Math.imul(n ^ (n >>> 15), 0x846ca68b);
  return (n ^ (n >>> 16)) >>> 0;
}

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

function drawStreet(
  ctx: CanvasRenderingContext2D,
  camX: number,
  camY: number,
  w: number,
  h: number,
) {
  ctx.fillStyle = BG;
  ctx.fillRect(-40, -40, w + 80, h + 80);
  const tile = 72;
  const left = camX - w / 2 - tile;
  const top = camY - h / 2 - tile;
  const x0 = Math.floor(left / tile);
  const y0 = Math.floor(top / tile);
  const x1 = Math.floor((camX + w / 2 + tile) / tile);
  const y1 = Math.floor((camY + h / 2 + tile) / tile);
  for (let ty = y0; ty <= y1; ty++) {
    for (let tx = x0; tx <= x1; tx++) {
      const hsh = hash(tx * 374761393 + ty * 668265263);
      const sx = w / 2 + (tx * tile - camX);
      const sy = h / 2 + (ty * tile - camY);
      ctx.fillStyle = (hsh & 7) === 0 ? "#1a1612" : (hsh & 3) === 0 ? "#17140f" : "#14110e";
      ctx.fillRect(sx, sy, tile + 0.6, tile + 0.6);
      ctx.strokeStyle = "rgba(244,239,230,0.035)";
      ctx.strokeRect(sx + 0.5, sy + 0.5, tile - 1, tile - 1);
      if ((hsh & 15) === 0) {
        ctx.fillStyle = "rgba(244,239,230,0.03)";
        ctx.fillRect(sx + 14, sy + 18, 8, 2);
        ctx.fillRect(sx + 40, sy + 46, 14, 2);
      }
    }
  }

  const lamp = 340;
  const lx0 = Math.floor(left / lamp);
  const ly0 = Math.floor(top / lamp);
  const lx1 = Math.floor((camX + w / 2 + lamp) / lamp);
  const ly1 = Math.floor((camY + h / 2 + lamp) / lamp);
  for (let ly = ly0; ly <= ly1; ly++) {
    for (let lx = lx0; lx <= lx1; lx++) {
      const sx = w / 2 + (lx * lamp + 48 - camX);
      const sy = h / 2 + (ly * lamp + 36 - camY);
      const glow = ctx.createRadialGradient(sx, sy - 18, 4, sx, sy - 10, 120);
      glow.addColorStop(0, "rgba(231,177,90,0.22)");
      glow.addColorStop(1, "rgba(231,177,90,0)");
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(sx, sy - 10, 120, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#2a241c";
      ctx.fillRect(sx - 2, sy - 28, 4, 34);
      ctx.fillStyle = GOLD;
      ctx.beginPath();
      ctx.arc(sx, sy - 30, 3.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function drawPerson(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  look: number,
  bob: number,
  fx: number,
  fy: number,
  alpha: number,
  you: boolean,
  recoil: number,
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(1.32, 1.32);
  ctx.globalAlpha = alpha;
  ctx.fillStyle = "rgba(0,0,0,0.38)";
  ctx.beginPath();
  ctx.ellipse(0, 2, r * 0.95, r * 0.38, 0, 0, Math.PI * 2);
  ctx.fill();

  const bobY = Math.sin(bob) * 1.6;
  const swing = Math.sin(bob) * 3.2;
  const tall = r * 2.55;
  const coat = you ? "#241c16" : coatOf(look);
  const skin = you ? SKIN_WARM : SKIN_SICK;
  const hair = you ? "#241812" : hairOf(look);
  const style = you ? 1 : Math.abs(look) % 5;

  ctx.strokeStyle = you ? "#3a3228" : "#2a241c";
  ctx.lineWidth = 3;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(-3.5, -6 + bobY);
  ctx.lineTo(-4.5 + swing, 2);
  ctx.moveTo(3.5, -6 + bobY);
  ctx.lineTo(4.5 - swing, 2);
  ctx.stroke();

  const bodyTop = -tall * 0.62 + bobY;
  ctx.fillStyle = coat;
  roundRect(ctx, -r * 0.78, bodyTop, r * 1.56, tall * 0.58, 7);
  ctx.fill();
  if (!you) {
    ctx.fillStyle = "rgba(20,17,14,0.18)";
    ctx.fillRect(-r * 0.78, bodyTop + tall * 0.34, r * 1.56, 3);
  } else {
    ctx.fillStyle = GOLD;
    ctx.fillRect(-r * 0.22, bodyTop + 4, r * 0.44, 8);
  }

  const headY = bodyTop + 2;
  const headR = r * 0.5;
  ctx.fillStyle = skin;
  ctx.beginPath();
  ctx.arc(fx * 1.4, headY, headR, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = hair;
  ctx.beginPath();
  if (style === 2) {
    ctx.arc(fx * 1.4, headY - 1, headR * 1.05, Math.PI, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(fx * 1.4 - headR, headY - 1, headR * 0.45, headR * 1.5);
    ctx.fillRect(fx * 1.4 + headR * 0.55, headY - 1, headR * 0.45, headR * 1.5);
  } else if (style === 3) {
    ctx.arc(fx * 1.4, headY - 2, headR, Math.PI * 1.05, Math.PI * 1.95);
    ctx.fill();
  } else if (style === 0) {
    roundRect(ctx, fx * 1.4 - headR * 0.95, headY - headR * 1.35, headR * 1.9, headR * 0.9, 4);
    ctx.fill();
  } else {
    ctx.arc(fx * 1.4, headY - 1, headR * 0.95, Math.PI * 1.15, Math.PI * 1.85);
    ctx.fill();
  }

  const eyeY = headY + 1;
  const eyeX = fx * 1.4;
  if (you) {
    ctx.fillStyle = "#2a211c";
    ctx.beginPath();
    ctx.arc(eyeX - 3.1, eyeY, 1.5, 0, Math.PI * 2);
    ctx.arc(eyeX + 3.1, eyeY, 1.5, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.fillStyle = "#e6f0dc";
    ctx.beginPath();
    ctx.arc(eyeX - 3.2, eyeY, 2.15, 0, Math.PI * 2);
    ctx.arc(eyeX + 3.2, eyeY, 2.15, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#2c3328";
    ctx.beginPath();
    ctx.arc(eyeX - 3.2 + fx * 1.3, eyeY + fy * 1.1, 0.9, 0, Math.PI * 2);
    ctx.arc(eyeX + 3.2 + fx * 1.3, eyeY + fy * 1.1, 0.9, 0, Math.PI * 2);
    ctx.fill();
  }

  if (!you && style === 4) {
    ctx.strokeStyle = "rgba(244,239,230,0.55)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(eyeX - 3.2, eyeY, 3.3, 0, Math.PI * 2);
    ctx.arc(eyeX + 3.2, eyeY, 3.3, 0, Math.PI * 2);
    ctx.moveTo(eyeX - 0.2, eyeY);
    ctx.lineTo(eyeX + 0.2, eyeY);
    ctx.stroke();
  }

  ctx.strokeStyle = skin;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(fx * r * 0.45, bodyTop + 10);
  ctx.lineTo(fx * r * 1.35, bodyTop + 8 + fy * r * 0.85);
  ctx.stroke();

  if (you) {
    ctx.save();
    ctx.translate(fx * 12, bodyTop + 12 + fy * 4);
    ctx.rotate(Math.atan2(fy, fx));
    ctx.translate(-recoil * 4, 0);
    ctx.fillStyle = "#d9d3c7";
    roundRect(ctx, 0, -1.6, 13, 3.2, 1);
    ctx.fill();
    ctx.fillStyle = "#3a342c";
    ctx.fillRect(-3, -2.4, 5, 4.8);
    if (recoil > 0.55) {
      ctx.fillStyle = "rgba(231,177,90,0.85)";
      ctx.beginPath();
      ctx.arc(15, 0, 3.2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  ctx.restore();
}

function drawNames(
  ctx: CanvasRenderingContext2D,
  friends: Friend[],
  px: number,
  py: number,
  camX: number,
  camY: number,
  w: number,
  h: number,
) {
  const near: { f: Friend; d: number }[] = [];
  for (const f of friends) {
    if (!f.alive) continue;
    const dx = f.x - px;
    const dy = f.y - py;
    const d = Math.hypot(dx, dy);
    if (d < 128) near.push({ f, d });
  }
  near.sort((a, b) => a.d - b.d);
  ctx.font = "600 13px Fraunces, Georgia, serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  const shown = near.slice(0, 3);
  for (const { f } of shown) {
    const sx = w / 2 + (f.x - camX);
    const sy = h / 2 + (f.y - camY) - f.r * 2.55 * 1.32 - 12;
    const tw = ctx.measureText(f.name).width;
    ctx.fillStyle = "rgba(20,17,14,0.78)";
    roundRect(ctx, sx - tw / 2 - 6, sy - 9, tw + 12, 18, 8);
    ctx.fill();
    ctx.fillStyle = INK;
    ctx.fillText(f.name, sx, sy);
  }
}

export function draw(ctx: CanvasRenderingContext2D, g: Game, clock: number) {
  const w = g.viewW;
  const h = g.viewH;
  if (w < 2 || h < 2) return;
  ctx.setTransform(g.dpr, 0, 0, g.dpr, 0, 0);
  ctx.clearRect(0, 0, w, h);

  const shake = g.reduce ? 0 : g.shake;
  const ox = Math.sin(clock * 0.047) * shake * 0.4;
  const oy = Math.cos(clock * 0.039) * shake * 0.4;
  ctx.save();
  ctx.translate(ox, oy);

  if (g.mode === "title") {
    drawStreet(ctx, 0, 40, w, h);
    const cx = w * 0.5;
    const cy = h * 0.34;
    for (let i = 0; i < 9; i++) {
      const ang = (i / 9) * Math.PI * 2 - Math.PI / 2;
      const dist = 108 + (i % 3) * 26;
      const x = cx + Math.cos(ang) * dist + Math.sin(clock * 0.001 + i) * 3;
      const y = cy + Math.sin(ang) * dist * 0.92;
      const look = hash(i * 99 + 4);
      const toX = cx - x;
      const toY = cy - y;
      const d = Math.hypot(toX, toY) || 1;
      drawPerson(ctx, x, y, 13, look, clock * 0.004 + i, toX / d, toY / d, 1, false, 0);
    }
    drawPerson(ctx, cx, cy, 12, 1, clock * 0.003, 0, -1, 1, true, 0);
    vignette(ctx, w, h, 0);
    ctx.restore();
    return;
  }

  const camX = g.player.x;
  const camY = g.player.y + Math.min(70, h * 0.06);
  drawStreet(ctx, camX, camY, w, h);

  for (const decal of g.decals) {
    if (decal.life <= 0) continue;
    const sx = w / 2 + (decal.x - camX);
    const sy = h / 2 + (decal.y - camY);
    ctx.save();
    ctx.globalAlpha = Math.min(0.55, decal.life / 6) * 0.7;
    ctx.fillStyle = coatOf(decal.look);
    roundRect(ctx, sx - 8, sy - 4, 16, 10, 3);
    ctx.fill();
    ctx.restore();
  }

  const order: { y: number; friend?: Friend; you?: boolean }[] = [];
  for (const f of g.friends) {
    if (f.alive) order.push({ y: f.y, friend: f });
  }
  order.push({ y: g.player.y, you: true });
  order.sort((a, b) => a.y - b.y);

  for (const item of order) {
    if (item.you) {
      const sx = w / 2 + (g.player.x - camX);
      const sy = h / 2 + (g.player.y - camY);
      const flicker = g.player.iframe > 0 && Math.sin(clock * 0.04) > 0 ? 0.55 : 1;
      drawPerson(
        ctx,
        sx,
        sy,
        12,
        1,
        g.player.bob,
        g.player.facingX,
        g.player.facingY,
        flicker,
        true,
        g.player.recoil,
      );
    } else if (item.friend) {
      const f = item.friend;
      const dx = g.player.x - f.x;
      const dy = g.player.y - f.y;
      const dist = Math.hypot(dx, dy) || 1;
      const alpha = Math.max(0.2, Math.min(1, 1.15 - (dist - 40) / 520));
      const sx = w / 2 + (f.x - camX);
      const sy = h / 2 + (f.y - camY);
      drawPerson(ctx, sx, sy, f.r, f.look, f.bob, dx / dist, dy / dist, alpha, false, 0);
    }
  }

  if (g.ringA > 0) {
    const sx = w / 2 + (g.player.x - camX);
    const sy = h / 2 + (g.player.y - camY);
    ctx.strokeStyle = `rgba(231,177,90,${Math.max(0, g.ringA)})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(sx, sy, g.ringR, 0, Math.PI * 2);
    ctx.stroke();
  }

  for (const b of g.bullets) {
    if (!b.alive) continue;
    const sx = w / 2 + (b.x - camX);
    const sy = h / 2 + (b.y - camY);
    const fade = Math.min(1, b.life / 0.1);
    if (b.cloth) {
      ctx.fillStyle = `rgba(231,177,90,${0.8 * fade})`;
      ctx.beginPath();
      ctx.arc(sx, sy, b.r, 0, Math.PI * 2);
      ctx.fill();
    } else {
      const spd = Math.hypot(b.vx, b.vy) || 1;
      ctx.strokeStyle = `rgba(244,239,230,${0.92 * fade})`;
      ctx.lineWidth = 2;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(sx - (b.vx / spd) * 16, sy - (b.vy / spd) * 16);
      ctx.stroke();
    }
  }

  for (const particle of g.particles) {
    if (!particle.alive) continue;
    const sx = w / 2 + (particle.x - camX);
    const sy = h / 2 + (particle.y - camY);
    ctx.globalAlpha = Math.max(0, particle.life / particle.max);
    ctx.fillStyle = particle.color;
    ctx.beginPath();
    ctx.arc(sx, sy, particle.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
  }

  const pool = ctx.createRadialGradient(
    w / 2 + (g.player.x - camX),
    h / 2 + (g.player.y - camY),
    20,
    w / 2 + (g.player.x - camX),
    h / 2 + (g.player.y - camY),
    210,
  );
  pool.addColorStop(0, "rgba(244,239,230,0.05)");
  pool.addColorStop(1, "rgba(244,239,230,0)");
  ctx.fillStyle = pool;
  ctx.fillRect(0, 0, w, h);

  drawNames(ctx, g.friends, g.player.x, g.player.y, camX, camY, w, h);
  vignette(ctx, w, h, g.hurt);
  ctx.restore();
}

function vignette(ctx: CanvasRenderingContext2D, w: number, h: number, hurt: number) {
  const v = ctx.createRadialGradient(w / 2, h / 2, w * 0.22, w / 2, h / 2, Math.max(w, h) * 0.68);
  v.addColorStop(0, "rgba(0,0,0,0)");
  v.addColorStop(1, "rgba(0,0,0,0.62)");
  ctx.fillStyle = v;
  ctx.fillRect(0, 0, w, h);
  if (hurt > 0.04) {
    ctx.fillStyle = `rgba(196,73,58,${hurt * 0.28})`;
    ctx.fillRect(0, 0, w, h);
  }
}
