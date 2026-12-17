import { useEffect, useRef, useState, type PointerEvent } from "react";
import { ShoppingBag } from "lucide-react";
import { verdict } from "@/game/cast";
import { createAudio } from "@/game/audio";
import {
  attachProbe,
  buy,
  closeShop,
  createGame,
  loadBest,
  openShop,
  reroll,
  startRun,
  step,
  toTitle,
  view,
  type Game,
  type View,
} from "@/game/engine";
import { draw } from "@/game/render";

function signature(v: View) {
  return [
    v.mode,
    v.timeLabel,
    v.kills,
    v.scrap,
    Math.ceil(v.hp),
    v.label,
    v.toast?.name ?? "",
    v.toast?.line ?? "",
    v.showDawn ? 1 : 0,
    v.flash ?? "",
    v.shopPulse ? 1 : 0,
    v.score,
    v.offers.map((o) => `${o.id}:${o.price}:${o.stack}:${o.afford}`).join(","),
    v.bestSpared,
    v.bestTimeLabel,
    v.cleanDawns,
  ].join("|");
}

export function Survivors() {
  const gameRef = useRef<Game | null>(null);
  if (!gameRef.current) gameRef.current = createGame();
  const game = gameRef.current;
  const [snap, setSnap] = useState<View>(() => view(game));
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const knobRef = useRef<HTMLDivElement>(null);
  const audioRef = useRef<ReturnType<typeof createAudio> | null>(null);
  const joy = useRef<{ id: number; ox: number; oy: number } | null>(null);

  useEffect(() => {
    const g = game;
    loadBest(g);
    g.seed = (Date.now() ^ 0x9e3779b9) >>> 0 || 1;
    g.reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    attachProbe(g);
    const audio = createAudio();
    audioRef.current = audio;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const parent = canvas.parentElement;
    const fit = () => {
      if (!parent) return;
      const rect = parent.getBoundingClientRect();
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      g.viewW = rect.width;
      g.viewH = rect.height;
      g.dpr = dpr;
      canvas.width = Math.max(1, Math.floor(rect.width * dpr));
      canvas.height = Math.max(1, Math.floor(rect.height * dpr));
    };
    fit();
    const ro = new ResizeObserver(fit);
    if (parent) ro.observe(parent);

    let sig = signature(view(g));
    setSnap(view(g));

    const held = new Set<string>();
    g.keys = held;
    const block = new Set([
      "KeyW",
      "KeyA",
      "KeyS",
      "KeyD",
      "ArrowUp",
      "ArrowDown",
      "ArrowLeft",
      "ArrowRight",
      "Space",
    ]);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.repeat && (e.code === "KeyE" || e.code.startsWith("Digit"))) return;
      if (g.mode === "title" && (e.code === "Enter" || e.code === "Space")) {
        e.preventDefault();
        begin();
        return;
      }
      if (g.mode === "play" && block.has(e.code)) e.preventDefault();
      held.add(e.code);
      if (e.code === "Space" && g.mode === "play") {
        g.dashQueued = true;
        g.dashBuffer = 0.18;
      }
      if (e.code === "KeyE") {
        if (g.mode === "play") openShop(g);
        else if (g.mode === "shop") closeShop(g);
      }
      if (e.code === "Escape" && g.mode === "shop") closeShop(g);
      if (g.mode === "shop") {
        const n = e.code === "Digit1" ? 0 : e.code === "Digit2" ? 1 : e.code === "Digit3" ? 2 : -1;
        const id = n >= 0 ? g.offers[n] : undefined;
        if (id) buy(g, id);
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      held.delete(e.code);
    };
    const clear = () => {
      held.clear();
      g.stickX = 0;
      g.stickY = 0;
    };
    const onHide = () => {
      if (document.hidden) clear();
      audio.unlock();
    };
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    window.addEventListener("blur", clear);
    document.addEventListener("visibilitychange", onHide);

    let last = performance.now();
    let raf = 0;
    const frame = (now: number) => {
      let dt = (now - last) / 1000;
      last = now;
      if (dt > 0.05) dt = 0.05;
      const steps = Math.max(1, Math.round(dt / (1 / 60)));
      const slice = dt / steps;
      for (let i = 0; i < steps; i++) step(g, slice);
      if (g.sfx.length) {
        const kinds = new Set(g.sfx);
        g.sfx.length = 0;
        for (const kind of kinds) audio.play(kind);
      }
      draw(ctx, g, now);
      const next = view(g);
      const s = signature(next);
      if (s !== sig) {
        sig = s;
        setSnap(next);
      }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    window.__ready = true;

    function begin() {
      audio.unlock();
      startRun(g);
      (document.activeElement as HTMLElement | null)?.blur?.();
    }

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      window.removeEventListener("blur", clear);
      document.removeEventListener("visibilitychange", onHide);
      window.__ready = false;
    };
  }, [game]);

  const beginClick = () => {
    audioRef.current?.unlock();
    startRun(game);
    setSnap(view(game));
  };

  const aim = (cx: number, cy: number) => {
    const j = joy.current;
    if (!j) return;
    const dx = cx - j.ox;
    const dy = cy - j.oy;
    const m = Math.hypot(dx, dy);
    const max = 42;
    const clamped = m > max ? max / m : 1;
    const dead = m < 10;
    game.stickX = dead ? 0 : (dx * clamped) / max;
    game.stickY = dead ? 0 : (dy * clamped) / max;
    const knob = knobRef.current;
    if (knob) {
      knob.style.transform = `translate(${dead ? 0 : dx * clamped}px, ${dead ? 0 : dy * clamped}px)`;
    }
  };
  const onJoyDown = (e: PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    const r = e.currentTarget.getBoundingClientRect();
    joy.current = { id: e.pointerId, ox: r.left + r.width / 2, oy: r.top + r.height / 2 };
    aim(e.clientX, e.clientY);
  };
  const onJoyMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!joy.current || e.pointerId !== joy.current.id) return;
    aim(e.clientX, e.clientY);
  };
  const onJoyUp = (e: PointerEvent<HTMLDivElement>) => {
    if (!joy.current || e.pointerId !== joy.current.id) return;
    joy.current = null;
    game.stickX = 0;
    game.stickY = 0;
    if (knobRef.current) knobRef.current.style.transform = "translate(0px, 0px)";
  };

  const hpPct = Math.max(0, Math.min(100, (snap.hp / snap.maxHp) * 100));
  const gone = snap.kills === 0 ? "None gone" : snap.kills === 1 ? "1 gone" : `${snap.kills} gone`;

  return (
    <main
      className="play-surface relative h-dvh w-full overflow-hidden bg-bg text-ink"
      onPointerDown={() => audioRef.current?.unlock()}
    >
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" aria-label="The street at night" />

      {snap.mode === "play" || snap.mode === "shop" || snap.mode === "dead" ? (
        <header className="pointer-events-none absolute inset-x-0 top-0 z-10 flex flex-col gap-2 px-4 pt-4">
          <div className="flex items-start justify-between gap-3">
            <p className="font-display text-2xl leading-none">{snap.timeLabel}</p>
            <p
              className={`text-right font-sans text-sm tracking-wide ${snap.armed ? "text-blood" : snap.harmless ? "text-gold" : "text-muted"}`}
            >
              {snap.label}
            </p>
          </div>
          <p
            className={`text-center font-display text-3xl leading-none ${snap.kills === 0 ? "text-gold" : "text-blood"}`}
          >
            {gone}
          </p>
          <div className="flex items-baseline justify-between font-sans text-sm text-muted">
            <span>
              Spared <span className={snap.score < 0 ? "text-blood" : "text-ink"}>{snap.score}</span>
            </span>
            <span>
              Scrap <span className="text-ink">{snap.scrap}</span>
            </span>
          </div>
          <div className="h-1.5 overflow-hidden rounded-full bg-panel" aria-hidden>
            <div className={`h-full ${hpPct < 35 ? "bg-blood" : "bg-gold"}`} style={{ width: `${hpPct}%` }} />
          </div>
        </header>
      ) : null}

      {snap.toast && snap.mode !== "title" ? (
        <div className="pointer-events-none absolute inset-x-0 top-36 z-10 px-6 text-center" aria-live="polite">
          <p className="font-display text-2xl italic text-ink">{snap.toast.name}</p>
          <p className="mt-1 font-sans text-sm text-muted">{snap.toast.line}</p>
        </div>
      ) : null}

      {snap.flash && snap.mode === "play" ? (
        <p className="pointer-events-none absolute inset-x-0 top-40 z-10 px-6 text-center font-display text-xl italic text-gold">
          {snap.flash}
        </p>
      ) : null}

      {snap.showDawn && snap.mode === "play" ? (
        <div className="pointer-events-none absolute inset-x-0 top-1/3 z-10 px-6 text-center">
          <p className="font-display text-4xl text-gold">Morning</p>
          <p className="mt-2 font-sans text-sm text-ink">
            {snap.cleanDawn ? "None of them are gone." : "The street is still here. So are you."}
          </p>
        </div>
      ) : null}

      {snap.mode === "play" ? (
        <>
          <div
            className="touch-only thumb-joy absolute left-6 z-10 flex h-28 w-28 items-center justify-center rounded-full border border-line bg-panel/80"
            onPointerDown={onJoyDown}
            onPointerMove={onJoyMove}
            onPointerUp={onJoyUp}
            onPointerCancel={onJoyUp}
            role="presentation"
          >
            <div ref={knobRef} className="h-11 w-11 rounded-full bg-ink" />
          </div>
          <button
            type="button"
            className="touch-only thumb-dash absolute right-6 z-10 flex h-16 w-16 items-center justify-center rounded-full border border-line bg-panel font-sans text-xs tracking-wide text-ink"
            onPointerDown={(e) => {
              e.preventDefault();
              game.dashQueued = true;
              game.dashBuffer = 0.18;
            }}
          >
            Dash
          </button>
          <button
            type="button"
            className={`thumb-buy absolute right-6 z-10 flex h-14 items-center gap-2 rounded-full bg-gold px-5 font-sans text-sm font-medium text-bg ${snap.shopPulse ? "shop-ready" : ""}`}
            onClick={() => {
              openShop(game);
              setSnap(view(game));
            }}
          >
            <ShoppingBag className="h-5 w-5" aria-hidden />
            Buy down
          </button>
        </>
      ) : null}

      {snap.mode === "title" ? (
        <div className="absolute inset-0 z-20 flex items-end justify-center px-5 pb-8">
          <section className="w-full max-w-md rounded-2xl border border-line bg-panel/90 p-6">
            <p className="font-sans text-xs tracking-widest text-gold">A BULLET HEAVEN</p>
            <h1 className="mt-2 font-display text-5xl leading-none">Survivors</h1>
            <p className="mt-3 font-display text-xl italic text-ink">They're still your friends.</p>
            <div className="mt-4 h-px w-12 bg-gold" />
            <p className="mt-4 font-sans text-sm leading-relaxed text-muted">
              Your gun starts perfect. It fires where you walk. Scrap buys downgrades. Worse is the point.
            </p>
            <button
              type="button"
              className="mt-6 h-12 w-full rounded-full bg-gold font-sans text-sm font-medium text-bg"
              onClick={beginClick}
            >
              Step outside
            </button>
            <p className="mt-4 font-sans text-xs text-muted">
              Best spared {snap.bestSpared} · longest {snap.bestTimeLabel}
              {snap.cleanDawns > 0 ? ` · clean mornings ${snap.cleanDawns}` : ""}
            </p>
            <p className="hint-fine mt-3 font-sans text-xs text-muted">
              WASD to move. Space dashes. E opens the shop. The barrel points where you walk.
            </p>
            <p className="hint-coarse mt-3 font-sans text-xs text-muted">
              Drag the stick. The gun aims where you walk. Buy it down before it finds them.
            </p>
          </section>
        </div>
      ) : null}

      {snap.mode === "shop" ? (
        <div className="absolute inset-0 z-20 flex items-end justify-center bg-bg/75 px-4 pt-24 pb-4 sm:items-center">
          <section className="flex max-h-full w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-line bg-panel">
            <div className="flex items-start justify-between gap-3 px-5 pt-5 pb-3">
              <div>
                <p className="font-sans text-xs tracking-widest text-gold">THE ONLY SHOP</p>
                <h2 className="mt-1 font-display text-3xl leading-none">Buy a downgrade</h2>
                <p className="mt-2 font-sans text-sm text-muted">
                  Scrap from staying alive. Not from them. You have {snap.scrap}.
                </p>
              </div>
              <button
                type="button"
                className="h-11 shrink-0 rounded-full border border-line px-4 font-sans text-sm text-ink"
                onClick={() => {
                  closeShop(game);
                  setSnap(view(game));
                }}
              >
                Not yet
              </button>
            </div>
            <div className="grid gap-3 overflow-y-auto px-5 pb-5 sm:grid-cols-3">
              {snap.offers.length === 0 ? (
                <p className="font-display text-xl italic text-ink sm:col-span-3">
                  Nothing left to ruin. Walk them home.
                </p>
              ) : (
                snap.offers.map((offer, i) => (
                  <article
                    key={offer.id}
                    className={`flex flex-col rounded-xl border bg-bg p-4 ${offer.dream ? "border-gold" : "border-line"}`}
                  >
                    <p className="font-sans text-xs tracking-widest text-muted">
                      {offer.dream ? "THE ONE THAT MATTERS" : `DOWNGRADE ${i + 1}`}
                    </p>
                    <h3 className="mt-2 font-display text-2xl leading-tight">{offer.name}</h3>
                    <p className="mt-2 flex-1 font-sans text-sm leading-relaxed text-muted">{offer.blurb}</p>
                    <p className="mt-3 font-sans text-xs text-gold">{offer.note}</p>
                    <div className="mt-3 flex gap-1" aria-hidden>
                      {Array.from({ length: offer.max }, (_, n) => (
                        <span key={n} className={`h-1.5 w-4 rounded-full ${n < offer.stack ? "bg-gold" : "bg-line"}`} />
                      ))}
                    </div>
                    <button
                      type="button"
                      disabled={!offer.afford}
                      className="mt-4 h-12 rounded-full bg-gold font-sans text-sm font-medium text-bg disabled:bg-panel disabled:text-muted"
                      onClick={() => {
                        buy(game, offer.id);
                        setSnap(view(game));
                      }}
                    >
                      Buy · {offer.price}
                    </button>
                  </article>
                ))
              )}
            </div>
            <div className="flex items-center justify-between gap-3 border-t border-line px-5 py-3">
              <p className="font-sans text-xs text-muted">1 2 3 buy · E closes</p>
              <button
                type="button"
                disabled={!snap.canReroll}
                className="h-11 rounded-full border border-line px-4 font-sans text-sm text-ink disabled:text-muted"
                onClick={() => {
                  reroll(game);
                  setSnap(view(game));
                }}
              >
                Other three · {snap.rerollCost}
              </button>
            </div>
          </section>
        </div>
      ) : null}

      {snap.mode === "dead" ? (
        <div className="absolute inset-0 z-20 flex items-end justify-center bg-bg/80 px-5 pb-8 sm:items-center">
          <section className="w-full max-w-md rounded-2xl border border-line bg-panel p-6">
            <p className="font-sans text-xs tracking-widest text-blood">THE NIGHT ENDED</p>
            <h2 className="mt-2 font-display text-3xl leading-tight">
              {verdict(snap.kills, snap.time, snap.lastName)}
            </h2>
            <dl className="mt-5 grid grid-cols-3 gap-3 font-sans">
              <div>
                <dt className="text-xs text-muted">Time</dt>
                <dd className="font-display text-2xl">{snap.timeLabel}</dd>
              </div>
              <div>
                <dt className="text-xs text-muted">Gone</dt>
                <dd className={`font-display text-2xl ${snap.kills ? "text-blood" : "text-gold"}`}>{snap.kills}</dd>
              </div>
              <div>
                <dt className="text-xs text-muted">Spared</dt>
                <dd className={`font-display text-2xl ${snap.score < 0 ? "text-blood" : "text-ink"}`}>{snap.score}</dd>
              </div>
            </dl>
            <p className="mt-4 font-sans text-xs text-muted">
              Time pays. Each friend costs. Best spared {snap.bestSpared}.
            </p>
            <button
              type="button"
              className="mt-6 h-12 w-full rounded-full bg-gold font-sans text-sm font-medium text-bg"
              onClick={beginClick}
            >
              Again
            </button>
            <button
              type="button"
              className="mt-3 h-12 w-full rounded-full border border-line font-sans text-sm text-ink"
              onClick={() => {
                toTitle(game);
                setSnap(view(game));
              }}
            >
              Back inside
            </button>
          </section>
        </div>
      ) : null}
    </main>
  );
}
