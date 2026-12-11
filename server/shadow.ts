// Shadow account: while the demo bot plays the strategy of server/config.json (the owner's choice),
// the lab's own pick (the same robust choice the bot made when it followed the lab) runs beside it
// on paper, retrained on the lab's grid, so the owner can compare the two every day. It never
// sends an order and never changes the bot.
import { fetchHistory, fetchPeers, Source } from "../src/gold/data/feed";
import { buildMarket } from "../src/gold/engine/features";
import { LEGACY_M15, useStrategy, DEFAULT_STRATEGY } from "../src/gold/engine/strategy";
import { closePosition, newTraderState, simulate, warmupIndex } from "../src/gold/engine/trader";
import { train } from "../src/gold/engine/training";
import { ServerState } from "../src/gold/engine/serverState";
import { Settings } from "../src/gold/engine/types";
import { tfLabel } from "../src/gold/ui/format";
import { labRetrainPoint, pickStrategy, Entry } from "./labstrategy";

const LAB_URL = "https://raw.githubusercontent.com/ashuto796-boop/hunter/aurum-lab/lab.json";
const DAY = 864e5;

export async function shadowStep(state: ServerState, src: Source, base: Settings, log: (...m: unknown[]) => void) {
  let lab: { champion: string | null; entries: Entry[]; dataFrom?: number } | null = null;
  try {
    const r = await fetch(`${LAB_URL}?t=${Date.now()}`, { cache: "no-store" });
    if (r.ok) lab = await r.json();
  } catch {
    /* next run */
  }
  const now = Date.now();
  const prev = state.shadow;
  const pick = lab ? pickStrategy(lab, prev?.id) : null;
  if (!pick && !prev) return;
  if (pick && pick.id !== prev?.id) {
    // a new pick (the first champion, say): the paper account goes on, so the comparison with the
    // bot keeps its whole history; an open position is closed at the last price, the brain retrained
    const st = newTraderState(base.capital);
    if (prev) {
      const old = prev.st;
      if (old.position && state.price) closePosition(old, state.price - old.position.dir * (base.spread / 2), now, "MANUEL");
      Object.assign(st, { balance: old.balance, peak: old.peak, trades: old.trades, seq: old.seq });
    }
    state.shadow = {
      id: pick.id,
      text: `bougies ${tfLabel(pick.spec.tf)}, seuil ${pick.spec.threshold}, environ ${Math.round(pick.m.perYear)} trades par an`,
      since: prev?.since ?? now,
      picks: [...(prev?.picks ?? (prev ? [{ id: prev.id, at: prev.since }] : [])), { id: pick.id, at: now }].slice(-20),
      spec: pick.spec,
      st,
      trainedAt: 0,
      lastProcessedT: 0,
    };
    log(`compte fantôme : stratégie du labo ${pick.id} à partir de maintenant${prev ? ` (au lieu de ${prev.id}, le compte continue)` : ""}`);
  }
  const S = state.shadow!;
  const spec = S.spec;
  const settings: Settings = { ...base, tf: spec.tf, trainDays: spec.trainDays, maxTradesDay: spec.maxTradesDay };
  const tfMs = spec.tf * 60000;
  try {
    const days = spec.trainDays + 16;
    const [all, peers] = await Promise.all([fetchHistory(src, spec.tf, days), fetchPeers(days)]);
    const closed = all.filter((k) => k.t + tfMs <= now);
    if (closed.length < 400) return;
    useStrategy({ ...LEGACY_M15, financingPctYear: 5, ...spec.rules, fixedThreshold: spec.threshold, realMoney: false });
    const m = buildMarket(closed, spec.tf, peers);
    const last = closed.length - 1;
    // retrained on the lab's 5-day grid, on the same window, without announcements: as the lab measured
    const gridT = lab?.dataFrom ? labRetrainPoint(lab.dataFrom, spec.tf, now) : now;
    if (!S.trainedAt || S.trainedAt < gridT) {
      const w = closed.filter((k) => k.t >= gridT - (spec.trainDays + 10) * DAY && k.t < gridT);
      const cut = (c?: { t: number }[]) => c?.filter((k) => k.t >= gridT - 100 * DAY && k.t < gridT) as typeof peers.xag;
      const tr = await train({ m: buildMarket(w.length >= 400 ? w : closed, spec.tf, { xag: cut(peers.xag), eur: cut(peers.eur) }), settings, news: [] }, src.id);
      S.st.brain = tr.st.brain;
      S.st.ctx = tr.st.ctx;
      S.st.mem = tr.st.mem;
      S.trainedAt = now;
    }
    if (!S.lastProcessedT) S.lastProcessedT = closed[last].t + tfMs; // from now on, nothing retroactive
    else {
      let from = closed.findIndex((k) => k.t + tfMs > S.lastProcessedT);
      if (from >= 0) {
        from = Math.max(from, warmupIndex(m), last - Math.round((7 * DAY) / tfMs));
        simulate({ m, settings, news: [], threshold: spec.threshold }, S.st, from, last, { replay: false });
        S.lastProcessedT = closed[last].t + tfMs;
      }
    }
    S.st.trades = S.st.trades.slice(-200);
    log(`compte fantôme (${S.id}) : solde ${S.st.balance.toFixed(2)} $, ${S.st.trades.length} trade(s), position ${S.st.position ? "ouverte" : "aucune"}`);
  } catch (e) {
    log("compte fantôme :", (e as Error).message);
  } finally {
    useStrategy(DEFAULT_STRATEGY); // the rest of the run keeps the bot's own rules
  }
}
