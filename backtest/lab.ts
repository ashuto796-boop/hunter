// AURUM strategy lab: searches and refines strategies every night on real gold prices.
//
// Each night, several machines each try new rule sets for a fixed time: half are random (to
// explore), half are small changes of the best ones found so far (to refine). Every rule set is
// traded walk-forward exactly like the server (backtest/research.ts), spread and financing
// included. The lab is built against luck:
//   - rule sets are ranked on 2021-2024 only ("apprentissage");
//   - a rule set is "qualifiée" only if 2025 onwards also makes money with a sound profit factor
//     and a limited worst run ("validation");
//   - it is "confirmée" only after it kept making money on days that did not exist yet when it
//     was found ("en direct"), at least 30 of them, and with a spread 50 % wider.
// The leaderboard and a report in French are kept on the aurum-lab branch (lab.json, lab.md,
// champion.json). Nothing here touches the bot: the champion is a proposal.
//
//   worker: npx tsx backtest/lab.ts --wf --data backtest/data --state lab.json --worker 0 --workers 8 --minutes 40 --out part-0.jsonl
//   merge:  npx tsx backtest/lab.ts --merge parts --data backtest/data --state lab.json --report lab.md --champion champion.json
import { appendFileSync, existsSync, readFileSync, readdirSync, statSync, writeFileSync } from "fs";
import { join } from "path";
import { evaluate, firstCandle, hasM5, Idea } from "./research";
import { AURUM_2H, AURUM_30M, AURUM_5M, Strategy } from "../src/gold/engine/strategy";
import { ModuleId, Regime, Session, Trade } from "../src/gold/engine/types";

const args = process.argv.slice(2);
const opt = (k: string, d: string) => {
  const i = args.indexOf(`--${k}`);
  return i >= 0 && args[i + 1] ? args[i + 1] : d;
};
const DAY = 864e5;
const TRAIN_END = Date.UTC(2025, 0, 1);
const NOW = Date.now();

// ---------------------------------------------------------------------------------------------------
// What a rule set is
// ---------------------------------------------------------------------------------------------------
export interface Spec {
  tf: 5 | 15 | 30 | 60 | 120 | 240;
  threshold: number;
  trainDays: number;
  maxTradesDay: number;
  rules: Partial<Strategy>;
}
interface Period {
  n: number;
  sumR: number;
  pf: number;
  win: number;
  days: number;
}
interface Metrics {
  train: Period;
  valid: Period;
  live: Period; // after foundAt
  years: Record<string, number>;
  dd: number;
  perYear: number;
  stress?: number; // total R with a 50 % wider spread
  score: number; // ranking, on 2021-2024 only
}
interface Entry {
  id: string;
  spec: Spec;
  foundAt: number;
  origin: string; // "hasard", "affinage de <id>", "référence"
  m: Metrics;
  status: "rejetée" | "candidate" | "qualifiée" | "confirmée";
  checkedAt: number;
  checkedOn?: string; // the data its last judgement used (see dataKey)
}
interface LabState {
  version: 1;
  updatedAt: number;
  nights: number;
  tried: number;
  dataFrom: number;
  dataTo: number;
  entries: Entry[];
  champion: string | null;
  history: { t: number; tried: number; qualified: number; champion: string | null }[];
}

const MODULES: ModuleId[] = ["sweep", "pullback", "london", "squeeze", "momentum", "reversion", "divergence"];
// 5-minute candles when the workflow built them from the 1-minute history (about 4 years): the owner
// wants many trades a day, and only a 5-minute strategy that passes the same tests can give that
// --tfs 5 or --tfs 15,30,60,120,240: a worker can be given its own candles. A 5-minute test takes
// about a minute against a few seconds for the others, so the workflow gives 5 minutes its own
// lane (one worker in three) instead of letting them eat most of every worker's time
const ALL_TFS: Spec["tf"][] = hasM5 ? [5, 15, 30, 60, 120, 240] : [15, 30, 60, 120, 240];
const TFS_OPT = (process.argv.includes("--tfs") ? process.argv[process.argv.indexOf("--tfs") + 1] : "").split(",").map(Number).filter((x) => ALL_TFS.includes(x as Spec["tf"])) as Spec["tf"][];
const TFS: Spec["tf"][] = TFS_OPT.length ? TFS_OPT : ALL_TFS;
// short candles train on a short window (365 days of 5-minute candles would be very slow)
const trainDaysFor = (rnd: () => number, tf: number) => (tf === 5 ? pick(rnd, [30, 60]) : tf === 15 ? pick(rnd, [60, 120]) : pick(rnd, CHOICES.trainDays));
const pick = <T>(rnd: () => number, xs: readonly T[]) => xs[Math.floor(rnd() * xs.length)];
const CHOICES = {
  threshold: [5, 10, 15, 20, 25, 30, 35, 40, 50, 61, 70],
  trainDays: [60, 120, 365],
  maxTradesDay: [2, 4, 6, 10],
  weight: [0, 0, 0.5, 1, 1, 1.5],
  sweepMinBias: [-1, 0, 0.3],
  minBias: [-1, -1, 0, 0.2, 0.4],
  minBiasShort: [-1, 0, 0.3, 0.5, 0.7],
  tp1Fraction: [0, 0, 0.33, 0.5],
  trailAtr: [0, 0, 1.5, 2.5, 4],
  timeStopMin: [120, 240, 480, 1440, 4320, 7200],
  cooldownMin: [15, 60, 120],
};

// The owner's choice (30/12): the demo bot scalps on 5-minute candles, with at least 50 trades a day
// (a trading day: 5 of 7 calendar days). A 5-minute rule set qualifies only at that pace, so the
// search draws 5-minute rule sets that can trade that often: no or a high daily cap, short holds
// (one position at a time: 50 a day leaves under half an hour each) and short pauses
const SCALP5_PER_DAY = 50;
const minTrades = (tf: number, days: number) => (tf === 5 ? SCALP5_PER_DAY * days * (5 / 7) : 30 * (days / 365));
const SCALP5 = { threshold: [0, 1, 2, 3, 5, 8, 10], maxTradesDay: [0, 0, 60, 100], timeStopMin: [10, 15, 20, 30], cooldownMin: [0, 5, 15] };
const choice = <K extends keyof typeof SCALP5>(tf: number, k: K) => (tf === 5 ? SCALP5[k] : CHOICES[k]);

function mulberry(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function randomSpec(rnd: () => number): Spec {
  const tf = pick(rnd, TFS);
  const base: Partial<Record<ModuleId, number>> = {};
  for (const id of MODULES) {
    const w = pick(rnd, CHOICES.weight);
    if (w !== 1) base[id] = w;
  }
  if (MODULES.every((id) => base[id] === 0)) delete base.momentum;
  const blockRegimes = (["VOLATILE", "RANGE", "SQUEEZE"] as Regime[]).filter(() => rnd() < 0.2);
  const blockSessions = (["ASIE"] as Session[]).filter(() => rnd() < 0.3);
  return {
    tf,
    threshold: pick(rnd, choice(tf, "threshold")),
    trainDays: trainDaysFor(rnd, tf),
    maxTradesDay: pick(rnd, choice(tf, "maxTradesDay")),
    rules: {
      base,
      sweepKillzoneOnly: rnd() < 0.3,
      sweepMinBias: pick(rnd, CHOICES.sweepMinBias),
      sweepNeedFvg: rnd() < 0.2,
      minBias: pick(rnd, CHOICES.minBias),
      minBiasShort: pick(rnd, CHOICES.minBiasShort),
      blockRegimes,
      blockSessions,
      tp1Fraction: pick(rnd, CHOICES.tp1Fraction),
      beAfterTp1: rnd() < 0.5,
      trailAtr: pick(rnd, CHOICES.trailAtr),
      timeStopMin: pick(rnd, choice(tf, "timeStopMin")),
      weekendFlat: rnd() < 0.6,
      sessionWeight: tf <= 60 ? rnd() < 0.6 : false,
      cooldownMin: pick(rnd, choice(tf, "cooldownMin")),
    },
  };
}

// A small change: one to three knobs of a good rule set
function mutate(rnd: () => number, s: Spec): Spec {
  const out: Spec = structuredClone(s);
  const r = out.rules;
  const knobs = 1 + Math.floor(rnd() * 3);
  for (let k = 0; k < knobs; k++) {
    switch (Math.floor(rnd() * 14)) {
      case 0: {
        const i = TFS.indexOf(out.tf) + (rnd() < 0.5 ? -1 : 1);
        out.tf = TFS[Math.max(0, Math.min(TFS.length - 1, i))];
        if (out.tf === 15 && out.trainDays > 120) out.trainDays = 120;
        if (out.tf === 5 && out.trainDays > 60) out.trainDays = 60;
        break;
      }
      case 1:
      case 2: {
        const ts = choice(out.tf, "threshold");
        const i = Math.max(0, ts.indexOf(out.threshold)) + (rnd() < 0.5 ? -1 : 1);
        out.threshold = ts[Math.max(0, Math.min(ts.length - 1, i))];
        break;
      }
      case 3: {
        const id = pick(rnd, MODULES);
        const w = pick(rnd, CHOICES.weight);
        r.base = { ...r.base };
        if (w === 1) delete r.base[id];
        else r.base[id] = w;
        break;
      }
      case 4:
        r.minBiasShort = pick(rnd, CHOICES.minBiasShort);
        break;
      case 5:
        r.minBias = pick(rnd, CHOICES.minBias);
        break;
      case 6:
        r.tp1Fraction = pick(rnd, CHOICES.tp1Fraction);
        r.beAfterTp1 = rnd() < 0.5;
        break;
      case 7:
        r.trailAtr = pick(rnd, CHOICES.trailAtr);
        break;
      case 8:
        r.timeStopMin = pick(rnd, choice(out.tf, "timeStopMin"));
        r.weekendFlat = r.timeStopMin <= 1440 ? rnd() < 0.8 : rnd() < 0.3;
        break;
      case 9:
        r.sweepKillzoneOnly = !r.sweepKillzoneOnly;
        r.sweepMinBias = pick(rnd, CHOICES.sweepMinBias);
        break;
      case 10:
        r.blockRegimes = (["VOLATILE", "RANGE", "SQUEEZE"] as Regime[]).filter(() => rnd() < 0.2);
        break;
      case 11:
        r.blockSessions = rnd() < 0.5 ? [] : ["ASIE"];
        break;
      case 12:
        out.maxTradesDay = pick(rnd, choice(out.tf, "maxTradesDay"));
        r.cooldownMin = pick(rnd, choice(out.tf, "cooldownMin"));
        break;
      default:
        out.trainDays = trainDaysFor(rnd, out.tf);
    }
  }
  if (out.tf > 60) r.sessionWeight = false;
  return out;
}

const canon = (s: Spec) => JSON.stringify(s, (_k, v) => (v && typeof v === "object" && !Array.isArray(v) ? Object.fromEntries(Object.entries(v).sort(([a], [b]) => a.localeCompare(b))) : v));
function idOf(s: Spec) {
  let h = 2166136261;
  for (const ch of canon(s)) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  return `S${(h >>> 0).toString(36).toUpperCase()}`;
}

// ---------------------------------------------------------------------------------------------------
// Judging a rule set
// ---------------------------------------------------------------------------------------------------
function period(ts: Trade[], from: number, to: number): Period {
  let gp = 0, gl = 0, sumR = 0, wins = 0;
  for (const t of ts) {
    sumR += t.r;
    if (t.r > 0) (gp += t.r), wins++;
    else gl -= t.r;
  }
  return { n: ts.length, sumR, pf: gl ? gp / gl : gp ? 9.99 : 0, win: ts.length ? wins / ts.length : 0, days: Math.max(0, (to - from) / DAY) };
}
function maxDD(ts: Trade[]) {
  let eq = 0, pk = 0, dd = 0;
  for (const t of [...ts].sort((a, b) => a.closeTime - b.closeTime)) {
    eq += t.r;
    pk = Math.max(pk, eq);
    dd = Math.max(dd, pk - eq);
  }
  return dd;
}
function ideaOf(spec: Spec, spread?: number): Idea {
  return {
    name: idOf(spec),
    tf: spec.tf,
    threshold: spec.threshold,
    rules: { financingPctYear: 5, ...spec.rules, fixedThreshold: spec.threshold, realMoney: false },
    settings: { trainDays: spec.trainDays, maxTradesDay: spec.maxTradesDay, ...(spread ? { spread } : {}) },
  };
}
async function judge(spec: Spec, foundAt: number, dataFrom0: number, dataTo: number, withStress: boolean): Promise<Metrics> {
  // per-year figures over the years the timeframe really has (5-minute candles start later)
  const dataFrom = spec.tf === 5 ? Math.max(dataFrom0, firstCandle(5)) : dataFrom0;
  const r = await evaluate(ideaOf(spec));
  const ts = r.trades;
  const train = period(ts.filter((t) => t.openTime < TRAIN_END), dataFrom, TRAIN_END);
  const valid = period(ts.filter((t) => t.openTime >= TRAIN_END && t.openTime < foundAt), TRAIN_END, Math.min(foundAt, dataTo));
  const live = period(ts.filter((t) => t.openTime >= foundAt), foundAt, Math.max(foundAt, dataTo));
  const years: Record<string, number> = {};
  for (const t of ts) {
    const y = String(new Date(t.openTime).getUTCFullYear());
    years[y] = (years[y] ?? 0) + t.r;
  }
  const dd = maxDD(ts);
  const trainYears = Math.max(0.5, train.days / 365);
  const score = (train.sumR - 0.5 * maxDD(ts.filter((t) => t.openTime < TRAIN_END))) / trainYears;
  const m: Metrics = { train, valid, live, years, dd, perYear: ts.length / Math.max(0.5, (dataTo - dataFrom) / DAY / 365), score };
  if (withStress) m.stress = (await evaluate(ideaOf(spec, 0.6))).trades.reduce((s, t) => s + t.r, 0);
  return m;
}
// One family: rule sets of the same candle size with the very same record on new prices (the 146
// confirmed of 21/12 were 65 families, the 907 qualified ones with live trades 86) or, before any
// live trade, on 2021-2024. Near-twins add no evidence and, as parents, refine the same idea.
const family = (e: { spec: Spec; m: Metrics }) =>
  e.m.live.n > 0 ? `${e.spec.tf}|L|${e.m.live.n}|${e.m.live.sumR.toFixed(2)}` : `${e.spec.tf}|T|${e.m.train.n}|${e.m.train.sumR.toFixed(1)}`;
const onePerFamily = <T extends { spec: Spec; m: Metrics }>(xs: T[]) => {
  const seenF = new Set<string>();
  return xs.filter((e) => !seenF.has(family(e)) && !!seenF.add(family(e)));
};
// trades often enough on 2021-2024 to qualify (the frequency rule of statusOf)
const busy = (e: { spec: Spec; m: Metrics }) => e.m.train.n >= minTrades(e.spec.tf, e.m.train.days);
function statusOf(m: Metrics, tf: number): Entry["status"] {
  const yearsTrain = Object.entries(m.years).filter(([y]) => Number(y) < 2025);
  const losingTrainYears = yearsTrain.filter(([, v]) => v < 0).length;
  const qualified =
    m.score > 0 &&
    m.train.pf >= 1.1 &&
    m.train.n >= minTrades(tf, m.train.days) &&
    losingTrainYears <= 1 &&
    m.valid.sumR > 0 &&
    m.valid.pf >= 1.1 &&
    m.dd <= 25;
  if (!qualified) return m.score > 0 ? "candidate" : "rejetée";
  // on prices that did not exist when it was found: failing there takes it off the board (the
  // demo bot then leaves it), and confirming needs a few real trades, not just 30 quiet days
  if (m.live.sumR <= -6 || (m.live.days >= 30 && m.live.n >= 3 && m.live.sumR <= -3)) return "rejetée";
  // a net gain of at least 1R (one full stop) on new prices: +0.02R over 3 trades is a coin toss
  const confirmed = m.live.days >= 30 && m.live.n >= 3 && m.live.sumR >= 1 && (m.stress ?? -1) > 0;
  return confirmed ? "confirmée" : "qualifiée";
}

// ---------------------------------------------------------------------------------------------------
// State
// ---------------------------------------------------------------------------------------------------
const emptyState = (): LabState => ({ version: 1, updatedAt: 0, nights: 0, tried: 0, dataFrom: 0, dataTo: 0, entries: [], champion: null, history: [] });
const loadState = (f: string): LabState => (existsSync(f) ? (JSON.parse(readFileSync(f, "utf8")) as LabState) : emptyState());
// what a judgement depends on besides the rule: the price files (name and size; a new candle changes
// the size). While it is unchanged (weekends, holidays) a new judgement would give the same result.
// Bump the leading number when judge() or statusOf() change, so everything is judged again.
const dataKey = (dir: string) =>
  "2|" + readdirSync(dir).filter((f) => f.endsWith(".json")).sort().map((f) => `${f}:${statSync(join(dir, f)).size}`).join(",");
function dataRange(dir: string) {
  const c = JSON.parse(readFileSync(join(dir, "xau_m15.json"), "utf8")) as { t: number }[];
  return { from: c[0].t, to: c[c.length - 1].t };
}
// References kept on the board so every new rule set is compared with what the bot already knows
const REFERENCES: { name: string; spec: Spec; foundAt: number }[] = [
  {
    name: "AURUM 2 h",
    foundAt: Date.UTC(2026, 10, 12),
    spec: { tf: 120, threshold: 30, trainDays: 365, maxTradesDay: 4, rules: strip(AURUM_2H) },
  },
  {
    name: "AURUM 30 min",
    foundAt: Date.UTC(2026, 10, 12),
    spec: { tf: 30, threshold: 20, trainDays: 60, maxTradesDay: 10, rules: strip(AURUM_30M) },
  },
  // the demo bot's own rules (server/config.json: 5-minute candles, 30 days of training, no daily
  // cap), judged like every other rule set now that the lab has 5-minute candles (from Nov. 2022)
  {
    name: "AURUM 5 min (bot démo)",
    foundAt: Date.UTC(2026, 10, 12),
    spec: { tf: 5, threshold: 5, trainDays: 30, maxTradesDay: 0, rules: strip(AURUM_5M) },
  },
];
function strip(s: Strategy): Partial<Strategy> {
  const { fit: _fit, fixedThreshold: _t, realMoney: _r, financingPctYear: _f, ...rest } = s;
  return rest;
}

// ---------------------------------------------------------------------------------------------------
// Worker: refresh some known rule sets, then search until the time is up
// ---------------------------------------------------------------------------------------------------
async function worker() {
  const state = loadState(opt("state", "lab.json"));
  const out = opt("out", "part.jsonl");
  const k = Number(opt("worker", "0"));
  const W = Number(opt("workers", "1"));
  const deadline = NOW + Number(opt("minutes", "30")) * 60000;
  const { from, to } = dataRange(opt("data", "backtest/data"));
  const key = dataKey(opt("data", "backtest/data"));
  const write = (e: Entry) => appendFileSync(out, JSON.stringify(e) + "\n");
  writeFileSync(out, "");

  // 1. re-judge on today's data the references and the qualified rule sets (their live days grow).
  // A full pass costs about a whole round, so it is spread: a winning qualified one whose 30 days
  // are now up but that was last judged before (the next champions) is re-judged at once, so it is
  // confirmed in the first round after its 30th day; the others, at most once per 18 h, oldest
  // first, within 30 % of the round, so every round keeps most of its time for the search.
  const H18 = 18 * 3_600_000;
  // nothing is judged again on the very data it was last judged on (the market is shut at weekends)
  // (and a 5-minute rule set waits for a machine that has the 5-minute candles)
  const fresh = (e: Entry) => e.checkedOn === key || (e.spec.tf === 5 && !hasM5);
  const nearDue = (e: Entry) => !fresh(e) && e.status === "qualifiée" && to - e.foundAt >= 30 * 864e5 && e.m.live.days < 30 && e.m.live.sumR > 0 && NOW - (e.checkedAt ?? 0) > 3_600_000;
  const due = (e: Entry) => !fresh(e) && (e.status === "qualifiée" || e.status === "confirmée" || e.origin === "référence") && NOW - (e.checkedAt ?? 0) > H18;
  const urgent = state.entries.filter(nearDue);
  const known = state.entries.filter((e) => !nearDue(e) && due(e)).sort((a, b) => (a.checkedAt ?? 0) - (b.checkedAt ?? 0));
  const refs = REFERENCES.filter((r) => (r.spec.tf !== 5 || hasM5) && !state.entries.some((e) => e.id === idOf(r.spec)));
  const todo: { spec: Spec; foundAt: number; origin: string; urgent: boolean }[] = [
    ...urgent.map((e) => ({ spec: e.spec, foundAt: e.foundAt, origin: e.origin, urgent: true })),
    ...refs.map((r) => ({ spec: r.spec, foundAt: r.foundAt, origin: "référence", urgent: true })),
    ...known.map((e) => ({ spec: e.spec, foundAt: e.foundAt, origin: e.origin, urgent: false })),
  ].filter((_x, i) => i % W === k);
  const rejudgeUntil = NOW + 0.3 * (deadline - NOW);
  console.log(`à revoir : ${urgent.length} arrivées à 30 jours, ${known.length} autres (ce worker : ${todo.length})`);
  for (const x of todo) {
    if (!x.urgent && Date.now() > rejudgeUntil) break; // the rest waits for the next round
    const m = await judge(x.spec, x.foundAt, from, to, true);
    write({ id: idOf(x.spec), spec: x.spec, foundAt: x.foundAt, origin: x.origin, m, status: statusOf(m, x.spec.tf), checkedAt: NOW, checkedOn: key });
    console.log(`revu ${idOf(x.spec)} : ${statusOf(m, x.spec.tf)}`);
  }

  // 2. search: half random, half refinements of the best rule sets so far
  const seen = new Set(state.entries.map((e) => e.id));
  // parents to refine: the 15 best on 2021-2024 (exploration), and the 15 most robust qualified ones
  // that also win on prices that did not exist when they were found (where a champion will come
  // from). Their children start their own 30 days from zero, so confirmation stays honest.
  const perYr = (r: number, days: number) => r / Math.max(0.25, days / 365);
  const robust = (e: Entry) => Math.min(perYr(e.m.train.sumR, e.m.train.days), perYr(e.m.valid.sumR + e.m.live.sumR, e.m.valid.days + e.m.live.days)) - (0.25 * e.m.dd) / Math.max(1, (e.m.train.days + e.m.valid.days + e.m.live.days) / 365);
  // one parent per family, so the 15 + 15 refine 30 different ideas, not one idea's near-twins
  const byScore = onePerFamily(state.entries.filter((e) => e.status !== "rejetée").sort((a, b) => b.m.score - a.m.score)).slice(0, 15);
  const holding = onePerFamily(
    state.entries
      .filter((e) => (e.status === "qualifiée" || e.status === "confirmée") && e.m.live.days >= 5 && e.m.live.sumR > 0 && !byScore.includes(e))
      .sort((a, b) => robust(b) - robust(a)),
  ).slice(0, 15);
  const parents = [...holding, ...byScore].filter((e) => TFS.includes(e.spec.tf));
  // ...and per candle size, its own best (the board is almost all 2-hour variants, so the lists
  // above refine one family only): the 4 most robust winning ones and the 4 best by score; a size
  // with nothing valid yet (5 min) climbs from its least bad seeds kept by the merge
  // The climb favours rule sets that already trade often enough to qualify (30 a year on 2021-2024):
  // left alone it drifted to very high thresholds trading a handful of times a year (1 h: 21 trades
  // in 3 years), which can never qualify
  const perTf = TFS.map((tf) => {
    const mine = state.entries.filter((e) => e.spec.tf === tf);
    const ok = mine.filter((e) => e.status !== "rejetée");
    const pool = (ok.length ? ok : mine).sort((a, b) => Number(busy(b)) - Number(busy(a)) || b.m.score - a.m.score);
    const best = onePerFamily(pool).slice(0, 4);
    const hold = onePerFamily(mine.filter((e) => (e.status === "qualifiée" || e.status === "confirmée") && e.m.live.days >= 5 && e.m.live.sumR > 0 && !best.includes(e)).sort((a, b) => robust(b) - robust(a))).slice(0, 4);
    return [...hold, ...best];
  }).filter((xs) => xs.length);
  // a new random walk each round (rounds of the same day used to repeat the same one)
  const rnd = mulberry(Math.floor(NOW / 60000) * 1000 + k);
  let tried = 0;
  while (Date.now() < deadline) {
    const refine = (parents.length > 0 || perTf.length > 0) && rnd() < 0.5;
    // half the refinements from the best overall, half from one candle size drawn at random
    const list = !refine ? [] : parents.length && (!perTf.length || rnd() < 0.5) ? parents : perTf[Math.floor(rnd() * perTf.length)];
    const parent = refine ? list[Math.floor(Math.pow(rnd(), 2) * list.length)] : null;
    const spec = parent ? mutate(rnd, parent.spec) : randomSpec(rnd);
    const id = idOf(spec);
    if (seen.has(id)) continue;
    seen.add(id);
    const t0 = Date.now();
    const m = await judge(spec, NOW, from, to, false);
    let status = statusOf(m, spec.tf);
    if (status === "qualifiée") {
      m.stress = (await evaluate(ideaOf(spec, 0.6))).trades.reduce((s, t) => s + t.r, 0);
      status = statusOf(m, spec.tf);
    }
    write({ id, spec, foundAt: NOW, origin: parent ? `affinage de ${parent.id}` : "hasard", m, status, checkedAt: NOW, checkedOn: key });
    tried++;
    console.log(`${id} M${spec.tf} s${spec.threshold} · ${status} · apprentissage ${m.train.sumR.toFixed(1)}R pf ${m.train.pf.toFixed(2)} · validation ${m.valid.sumR.toFixed(1)}R · ${((Date.now() - t0) / 1000).toFixed(0)} s`);
  }
  console.log(`${tried} nouvelles règles essayées`);
}

// ---------------------------------------------------------------------------------------------------
// Merge: fold the night's results into the leaderboard, pick the champion, write the report
// ---------------------------------------------------------------------------------------------------
const fR = (x: number) => `${x >= 0 ? "+" : ""}${x.toFixed(1)}R`;
function describe(s: Spec) {
  const r = s.rules;
  const team = MODULES.filter((id) => (r.base?.[id] ?? 1) > 0)
    .map((id) => `${id}${r.base?.[id] !== undefined && r.base[id] !== 1 ? `×${r.base[id]}` : ""}`)
    .join(", ");
  const exits = (r.tp1Fraction ?? 0) > 0 ? `${Math.round((r.tp1Fraction ?? 0) * 100)} % à 1R${r.beAfterTp1 ? " puis stop à l'entrée" : ""}${r.trailAtr ? `, suivi ${r.trailAtr} ATR` : ""}` : `objectif unique${r.trailAtr ? `, suivi ${r.trailAtr} ATR` : ""}`;
  return `bougies ${s.tf >= 60 ? `${s.tf / 60} h` : `${s.tf} min`}, score ${s.threshold}, ${team}; ${exits}; sortie après ${r.timeStopMin! >= 1440 ? `${r.timeStopMin! / 1440} j` : r.timeStopMin! >= 60 ? `${r.timeStopMin! / 60} h` : `${r.timeStopMin} min`}${r.minBiasShort !== undefined && r.minBiasShort >= 0 ? `; ventes si tendance ≤ −${r.minBiasShort}` : ""}${r.blockSessions?.length ? "; pas d'Asie" : ""}${r.blockRegimes?.length ? `; évite ${r.blockRegimes.join("/")}` : ""}${r.sweepKillzoneOnly ? "; balayages en killzone" : ""}`;
}
function merge() {
  const stateFile = opt("state", "lab.json");
  const state = loadState(stateFile);
  const dir = opt("merge", "parts");
  const { from, to } = dataRange(opt("data", "backtest/data"));
  const byId = new Map(state.entries.map((e) => [e.id, e]));
  let tried = 0;
  // --restore <older lab.json>: qualified entries it holds and the board lost come back (re-judged
  // on today's data at the next round, their discovery date intact)
  const restore = opt("restore", "");
  if (restore && existsSync(restore)) {
    let back = 0;
    for (const e of (JSON.parse(readFileSync(restore, "utf8")) as LabState).entries)
      if ((e.status === "qualifiée" || e.status === "confirmée") && !byId.has(e.id)) byId.set(e.id, { ...e, checkedAt: 0, checkedOn: undefined }), back++;
    console.log(`${back} stratégies qualifiées récupérées de ${restore}`);
  }
  for (const f of readdirSync(dir, { recursive: true }) as string[]) {
    if (!f.endsWith(".jsonl")) continue;
    for (const line of readFileSync(join(dir, f), "utf8").split("\n")) {
      if (!line.trim()) continue;
      const e = JSON.parse(line) as Entry;
      const old = byId.get(e.id);
      if (old) e.foundAt = Math.min(old.foundAt, e.foundAt);
      else tried++;
      if (old && old.origin === "référence") e.origin = "référence";
      byId.set(e.id, e);
    }
  }
  // behavioural twins (same trades: same counts and results in every period) are one strategy:
  // keep the one found first, whose record on new prices is the longest
  const twin = (e: Entry) => [e.spec.tf, e.m.train.n, e.m.train.sumR.toFixed(3), e.m.valid.n, e.m.valid.sumR.toFixed(3), e.m.live.n, e.m.live.sumR.toFixed(3)].join("|");
  const firstOf = new Map<string, Entry>();
  for (const e of [...byId.values()].sort((a, b) => a.foundAt - b.foundAt)) if (e.origin !== "référence" && !firstOf.has(twin(e))) firstOf.set(twin(e), e);
  const twins = [...byId.values()].filter((e) => e.origin !== "référence" && firstOf.get(twin(e)) !== e);
  for (const e of twins) byId.delete(e.id);
  // keep every confirmed one and reference, the 800 most robust qualified ones (the worse of their two
  // periods in R per year, minus a quarter of their worst drawdown per year: the demo bot's own
  // pick), plus the 400 best by score
  const all = [...byId.values()];
  const perYr = (r: number, days: number) => r / Math.max(0.25, days / 365);
  const robust = (e: Entry) => Math.min(perYr(e.m.train.sumR, e.m.train.days), perYr(e.m.valid.sumR + e.m.live.sumR, e.m.valid.days + e.m.live.days)) - (0.25 * e.m.dd) / Math.max(1, (e.m.train.days + e.m.valid.days + e.m.live.days) / 365);
  // a family (same candle size, same live trades) keeps a few of its members, the most robust: on
  // 24/12, 165 of the 317 confirmed shared the same 3 live trades and 641 qualified the same single
  // losing one, filling the board and the re-judging time with copies of one idea
  const capFamily = (xs: Entry[], k: number) => {
    const count = new Map<string, number>();
    return xs.filter((e) => {
      const f = family(e), c = count.get(f) ?? 0;
      count.set(f, c + 1);
      return c < k;
    });
  };
  const byRobust = (xs: Entry[]) => [...xs].sort((a, b) => robust(b) - robust(a));
  const keep = new Set(all.filter((e) => e.origin === "référence" || e.id === state.champion).map((e) => e.id));
  capFamily(byRobust(all.filter((e) => e.status === "confirmée")), 10).forEach((e) => keep.add(e.id));
  capFamily(byRobust(all.filter((e) => e.status === "qualifiée")), 5).slice(0, 800).forEach((e) => keep.add(e.id));
  // ...and qualified ones already a week into their new prices without losing: the closest to being
  // confirmed, whatever their rank (dropping them would restart their 30 days from zero)
  capFamily(byRobust(all.filter((e) => e.status === "qualifiée" && e.m.live.days >= 7 && e.m.live.sumR >= 0)), 10).forEach((e) => keep.add(e.id));
  console.log(`${twins.length} doublons retirés ; ${all.filter((e) => e.status === "qualifiée").length} qualifiées, 800 gardées au plus`);
  capFamily(all.filter((e) => e.status !== "rejetée").sort((a, b) => b.m.score - a.m.score), 5).slice(0, 400).forEach((e) => keep.add(e.id));
  // every candle size keeps its 40 best, so the search can refine more than one family; a size with
  // nothing valid keeps its 20 least bad on 2021-2024 as seeds (never shown, judged or followed:
  // only refined, their children judged from scratch)
  for (const tf of new Set(all.map((e) => e.spec.tf))) {
    const mine = all.filter((e) => e.spec.tf === tf && e.origin !== "référence");
    const ok = mine.filter((e) => e.status !== "rejetée").sort((a, b) => b.m.score - a.m.score);
    ok.slice(0, 40).forEach((e) => keep.add(e.id));
    ok.filter(busy).slice(0, 20).forEach((e) => keep.add(e.id)); // and the best that trade often enough
    if (ok.length < 10) mine.filter((e) => e.status === "rejetée" && e.m.score <= 0).sort((a, b) => b.m.score - a.m.score).slice(0, 20).forEach((e) => keep.add(e.id));
  }
  state.entries = all.filter((e) => keep.has(e.id)).sort((a, b) => b.m.score - a.m.score);
  state.nights++;
  state.tried += tried;
  state.updatedAt = Date.now();
  state.dataFrom = from;
  state.dataTo = to;
  // champion: among the confirmed rule sets, the most robust (the same measure the demo bot uses:
  // the worse of its two periods minus a quarter of its worst drawdown per year), so that hundreds
  // confirming together do not crown the luckiest; ties go to the best result on new prices. The
  // reigning champion keeps its title while it stays confirmed, unless one is 10 % better.
  const yearly = (e: Entry) => (e.m.valid.sumR + e.m.live.sumR) / Math.max(0.25, (e.m.valid.days + e.m.live.days) / 365);
  const confirmed = state.entries.filter((e) => e.status === "confirmée").sort((a, b) => robust(b) - robust(a) || b.m.live.sumR - a.m.live.sumR);
  const reigning = confirmed.find((e) => e.id === state.champion);
  state.champion = reigning && confirmed[0] && robust(confirmed[0]) < robust(reigning) + 0.1 * Math.abs(robust(reigning)) ? reigning.id : (confirmed[0]?.id ?? null);
  const qualified = state.entries.filter((e) => e.status === "qualifiée" || e.status === "confirmée");
  state.history.push({ t: state.updatedAt, tried, qualified: qualified.length, champion: state.champion });
  state.history = state.history.slice(-120);
  writeFileSync(stateFile, JSON.stringify(state));

  const champ = state.entries.find((e) => e.id === state.champion) ?? null;
  writeFileSync(opt("champion", "champion.json"), JSON.stringify(champ ? { id: champ.id, spec: champ.spec, metrics: champ.m, describe: describe(champ.spec), at: state.updatedAt } : null, null, 1));

  const d = (t: number) => new Date(t).toISOString().slice(0, 10);
  const row = (e: Entry) =>
    `| ${e.id}${e.origin === "référence" ? ` (${REFERENCES.find((r) => idOf(r.spec) === e.id)?.name ?? "référence"})` : ""} | ${e.status} | ${e.m.perYear.toFixed(0)} | ${fR(e.m.train.sumR)} (pf ${e.m.train.pf.toFixed(2)}) | ${fR(e.m.valid.sumR)} (pf ${e.m.valid.pf.toFixed(2)}) | ${e.m.live.days >= 1 ? `${fR(e.m.live.sumR)} sur ${e.m.live.days.toFixed(0)} j` : "—"} | ${e.m.dd.toFixed(0)}R | ${e.m.stress !== undefined ? fR(e.m.stress) : "—"} | ${describe(e.spec)} |`;
  const head = "| Règle | Statut | Trades/an | 2021-2024 | 2025 → découverte | En direct | Pire repli | Écart ×1,5 | Réglages |\n|---|---|---|---|---|---|---|---|---|";
  const refsRows = state.entries.filter((e) => e.origin === "référence");
  // the best of each candle size (confirmed first, then the most robust qualified): the 5-minute
  // lane, the demo bot's own candles, can be followed without digging through the 2-hour variants
  const tfName = (tf: number) => (tf >= 60 ? `${tf / 60} h` : `${tf} min`);
  const byTf = [...new Set(state.entries.map((e) => e.spec.tf))]
    .sort((a, b) => a - b)
    .map((tf) => state.entries.filter((e) => e.spec.tf === tf && (e.status === "confirmée" || e.status === "qualifiée") && e.origin !== "référence").sort((a, b) => Number(b.status === "confirmée") - Number(a.status === "confirmée") || robust(b) - robust(a))[0])
    .filter((e): e is Entry => !!e);
  // what a qualified rule still lacks to be confirmed (days, trades, net R, the wider-spread test), and
  // how far it is from it overall: 0 = nothing left but the next judgement
  const lacks = (e: Entry) => {
    const days = Math.ceil(30 - e.m.live.days), n = 3 - e.m.live.n, r = 1 - e.m.live.sumR;
    const parts = [days > 0 ? `${days} j` : "", n > 0 ? `${n} trade${n > 1 ? "s" : ""}` : "", r > 0 ? `+${(Math.ceil(r * 10) / 10).toFixed(1)}R` : ""].filter(Boolean);
    if (parts.length) return `il manque ${parts.join(", ")}`;
    return (e.m.stress ?? -1) > 0 ? "plus rien : confirmée au prochain passage" : "il manque de tenir avec l'écart ×1,5";
  };
  const gap = (e: Entry) => Math.max(0, 30 - e.m.live.days) / 30 + Math.max(0, 3 - e.m.live.n) / 3 + Math.max(0, 1 - e.m.live.sumR);
  const tfRows = byTf.map((e) => `| ${tfName(e.spec.tf)} | ${e.id} | ${e.status} | ${e.m.perYear.toFixed(0)} | ${fR(e.m.train.sumR)} | ${fR(e.m.valid.sumR)} | ${e.m.live.days >= 1 ? `${fR(e.m.live.sumR)} sur ${e.m.live.n} trades, ${e.m.live.days.toFixed(0)} j` : "—"} | ${e.status === "confirmée" ? "déjà confirmée" : lacks(e)} |`);
  const bands: [string, (e: Entry) => boolean][] = [
    ["moins d'un trade par jour", (e) => e.m.perYear < 260],
    ["1 à 3 trades par jour", (e) => e.m.perYear >= 260 && e.m.perYear < 780],
    ["3 trades par jour ou plus", (e) => e.m.perYear >= 780],
  ];
  const md = [
    `# Labo AURUM : nuit ${state.nights}`,
    "",
    `Mis à jour le ${new Date(state.updatedAt).toISOString().slice(0, 16).replace("T", " ")} UTC. Données : or du ${d(from)} au ${d(to)} (bougies de 15 min, écart réel et financement compris).`,
    "",
    `Cette nuit : ${tried} nouvelles règles essayées. Depuis le début : ${state.tried}. Qualifiées aujourd'hui : ${qualified.length}. Confirmées : ${confirmed.length}, soit ${new Set(confirmed.map(family)).size} familles distinctes (des variantes au résultat identique en direct ne comptent qu'une fois).`,
    "",
    "Méthode : classement sur 2021-2024 seulement (au moins 30 trades par an ; en bougies 5 min, celles du bot démo, au moins 50 trades par jour) ; champion = la confirmée la plus robuste (le moins bon de ses deux périodes, moins un quart de son pire repli par an), qui garde son titre tant qu'elle reste confirmée sauf si une autre fait 10 % mieux ; qualifiée si 2025 → jour de découverte gagne aussi (facteur de profit ≥ 1,1, pire repli ≤ 25R) ; confirmée après au moins 30 jours et 3 trades sur des prix qui n'existaient pas quand elle a été trouvée, avec au moins +1R de gain net, et un écart de prix 50 % plus large encore gagnant ; retirée si elle perd 3R sur ces 30 jours, ou 6R à tout moment.",
    "",
    "## Champion",
    "",
    champ ? `${champ.id} : ${describe(champ.spec)}.` : "Aucun pour l'instant : une règle doit d'abord tenir au moins 30 jours en direct.",
    "",
    "## En route vers la confirmation",
    "",
    "Les stratégies qualifiées les plus proches d'être confirmées (ce qui leur manque en jours, trades et gain net sur des prix nouveaux) : la première à réunir 30 jours, 3 trades et +1R devient candidate au titre de champion.",
    "",
    ...(() => {
      const road = state.entries
        .filter((e) => e.status === "qualifiée" && e.origin !== "référence" && e.m.live.sumR > 0)
        // closest to confirmation first: days, trades and net R still missing
        .sort((a, b) => gap(a) - gap(b) || b.m.live.sumR - a.m.live.sumR)
        .slice(0, 10);
      if (!road.length) return ["Aucune pour l'instant."];
      return [
        `${state.entries.filter((e) => e.status === "qualifiée" && e.m.live.days >= 10 && e.m.live.sumR > 0).length} stratégies ont au moins 10 jours de prix nouveaux et y gagnent.`,
        "",
        `${state.entries.filter((e) => e.status === "qualifiée" && e.m.live.n >= 3 && e.m.live.sumR >= 1).length} ont déjà leurs 3 trades et +1R sur les prix nouveaux : il ne leur manque que les jours.`,
        "",
        "| Règle | Jours en direct | Trades en direct | Résultat en direct | Avant confirmation | Réglages |",
        "|---|---|---|---|---|---|",
        ...road.map((e) => `| ${e.id} | ${e.m.live.days.toFixed(0)} / 30 | ${e.m.live.n} / 3 | ${fR(e.m.live.sumR)} | ${lacks(e)} | ${describe(e.spec)} |`),
      ];
    })(),
    "",
    "## Meilleure par taille de bougie",
    "",
    "La confirmée la plus robuste de chaque taille, sinon la qualifiée la plus robuste (les bougies 5 min sont celles du bot démo).",
    "",
    tfRows.length ? "| Bougies | Règle | Statut | Trades/an | 2021-2024 | 2025 → découverte | En direct | Avant confirmation |\n|---|---|---|---|---|---|---|---|" : "Aucune qualifiée pour l'instant.",
    ...tfRows,
    "",
    "## Références (stratégies déjà connues du bot)",
    "",
    head,
    ...refsRows.map(row),
    "",
    ...bands.flatMap(([title, f]) => {
      const xs = qualified.filter(f).sort((a, b) => yearly(b) - yearly(a)).slice(0, 10);
      return [`## Qualifiées, ${title}`, "", xs.length ? head : "Aucune pour l'instant.", ...xs.map(row), ""];
    }),
    "## Meilleures sur 2021-2024 (pas encore validées)",
    "",
    head,
    ...state.entries.filter((e) => e.status === "candidate").slice(0, 10).map(row),
    "",
  ].join("\n");
  writeFileSync(opt("report", "lab.md"), md);
  // a small file the phone app reads to show the race to the champion (lab.json is megabytes)
  const winning = state.entries.filter((e) => e.status === "qualifiée" && e.m.live.sumR > 0 && e.origin !== "référence");
  const race = {
    updatedAt: state.updatedAt,
    champion: champ ? { id: champ.id, text: describe(champ.spec) } : null,
    tried: state.tried,
    qualified: qualified.length,
    confirmed: confirmed.length,
    families: new Set(confirmed.map(family)).size,
    holding: winning.filter((e) => e.m.live.days >= 10).length,
    ready: winning.filter((e) => e.m.live.n >= 3 && e.m.live.sumR >= 1).length,
    top: winning
      .sort((a, b) => gap(a) - gap(b) || b.m.live.sumR - a.m.live.sumR)
      .slice(0, 8)
      .map((e) => ({ id: e.id, days: Math.round(e.m.live.days), n: e.m.live.n, r: Math.round(e.m.live.sumR * 10) / 10, due: e.foundAt + 30 * DAY, left: lacks(e), perYear: Math.round(e.m.perYear), text: describe(e.spec) })),
    // the bot's own rule sets judged like everything else (the 5-minute one is the demo bot's)
    refs: refsRows.map((e) => ({
      id: e.id,
      name: REFERENCES.find((r) => idOf(r.spec) === e.id)?.name ?? "référence",
      tf: e.spec.tf,
      status: e.status,
      perYear: Math.round(e.m.perYear),
      train: Math.round(e.m.train.sumR * 10) / 10,
      trainPf: Math.round(e.m.train.pf * 100) / 100,
      valid: Math.round(e.m.valid.sumR * 10) / 10,
      live: Math.round(e.m.live.sumR * 10) / 10,
      liveN: e.m.live.n,
      days: Math.round(e.m.live.days),
    })),
    byTf: byTf.map((e) => ({ tf: e.spec.tf, id: e.id, status: e.status, days: Math.round(e.m.live.days), n: e.m.live.n, r: Math.round(e.m.live.sumR * 10) / 10, due: e.foundAt + 30 * DAY, left: e.status === "confirmée" ? "" : lacks(e), perYear: Math.round(e.m.perYear) })),
  };
  writeFileSync(opt("race", "race.json"), JSON.stringify(race));
  console.log(md);
}

if (args.includes("--merge")) merge();
else worker();
