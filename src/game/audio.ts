export function createAudio() {
  let ctx: AudioContext | null = null;

  const ensure = () => {
    if (typeof window === "undefined") return null;
    if (!ctx) {
      const AC = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    }
    if (ctx.state === "suspended") void ctx.resume();
    return ctx;
  };

  const tone = (
    freq: number,
    dur: number,
    type: OscillatorType,
    gainV: number,
    slide = 0,
    when = 0,
  ) => {
    const c = ensure();
    if (!c) return;
    const t = c.currentTime + when;
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(40, freq + slide), t + dur);
    g.gain.setValueAtTime(gainV, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g);
    g.connect(c.destination);
    o.start(t);
    o.stop(t + dur + 0.02);
  };

  return {
    unlock: ensure,
    play(kind: string) {
      if (kind === "shot") tone(210, 0.045, "square", 0.018, -90);
      else if (kind === "kill") tone(174, 0.42, "sine", 0.05, -110);
      else if (kind === "buy") {
        tone(392, 0.09, "sine", 0.035);
        tone(294, 0.16, "sine", 0.03, 0, 0.08);
      } else if (kind === "roll") tone(480, 0.06, "triangle", 0.02, -80);
      else if (kind === "bite") tone(86, 0.07, "sawtooth", 0.016);
      else if (kind === "pulse") tone(560, 0.16, "sine", 0.028, -240);
      else if (kind === "dash") tone(260, 0.09, "triangle", 0.03, 90);
    },
  };
}
