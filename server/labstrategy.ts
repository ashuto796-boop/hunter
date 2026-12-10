// The demo bot follows the nightly strategy lab (backtest/lab.ts), as the owner asked: each run
// reads the lab's leaderboard (aurum-lab/lab.json) and plays its pick with exactly the settings and
// rules the lab measured. The pick is the lab's champion (confirmed on 30+ new days) when there is
// one, else the most robust qualified strategy: the worse of its two periods (before 2025, and 2025
// up to its discovery, in R per year) minus a quarter of its worst drawdown per year. Picking the
// best of 2025 alone would favour the luckiest of a thousand near-identical variants; a strategy
// has to be good in both periods, with a shallow drawdown, to be followed.
// It only changes for a clearly better one (10 % more), or when the one followed is no longer
// qualified, so the account does not flip between near-identical variants every night.
// Demo only: every lab strategy has realMoney false, so the real account takes no new entry.
import { LEGACY_M15, Strategy, useStrategy } from "../src/gold/engine/strategy";
import { Settings } from "../src/gold/engine/types";
import { tfLabel } from "../src/gold/ui/format";

const LAB_URL =
  "https://raw.githubusercontent.com/ashuto796-boop/hunter/aurum-lab/lab.json";

export interface Spec {
  tf: Settings["tf"];
  threshold: number;
  trainDays: number;
  maxTradesDay: number;
  rules: Partial<Strategy>;
}
export interface Entry {
  id: string;
  spec: Spec;
  status: string;
  m: {
    train: { sumR: number; days: number };
    valid: { sumR: number; days: number };
    live: { sumR: number; days: number; n: number };
    perYear: number;
    dd: number;
  };
}
export interface LabFollow {
  id: string;
  text: string; // in French, for the app
  since: number; // ms
  spec: Spec;
}

const perYr = (sumR: number, days: number) => sumR / Math.max(0.25, days / 365);
export const robust = (e: Entry) =>
  Math.min(
    perYr(e.m.train.sumR, e.m.train.days),
    perYr(e.m.valid.sumR + e.m.live.sumR, e.m.valid.days + e.m.live.days),
  ) -
  (0.25 * e.m.dd) /
    Math.max(1, (e.m.train.days + e.m.valid.days + e.m.live.days) / 365);
const yearly = robust;
// a strategy clearly failing on new prices (5+ trades, 3R or more lost) is left before the lab's
// own cut (3R over 30 days, or 6R): the bot moves to one that still holds
const failing = (e: Entry) => e.m.live.n >= 5 && e.m.live.sumR <= -3;
const good = (e: Entry) =>
  (e.status === "qualifiée" || e.status === "confirmée") && !failing(e);

export function pickStrategy(
  lab: { champion: string | null; entries: Entry[] },
  current: string | undefined,
): Entry | null {
  const champ = lab.entries.find((e) => e.id === lab.champion);
  if (champ) return champ;
  const best =
    lab.entries.filter(good).sort((a, b) => yearly(b) - yearly(a))[0] ?? null;
  const cur = lab.entries.find((e) => e.id === current);
  if (
    cur &&
    good(cur) &&
    best &&
    yearly(best) < yearly(cur) + 0.1 * Math.abs(yearly(cur))
  )
    return cur;
  return best;
}

// Reads the lab and applies its pick to this run (settings + rules). Returns what is followed, or
// the previous choice when the lab cannot be read (a failed read never changes the strategy).
// The lab's confirmed champion as read on this run (null when there is none yet, undefined when the
// lab could not be read): the server raises a phone alert the first time it sees one
export let labChampion: { id: string; text: string } | null | undefined;
// first candle of the lab's history (ms): the origin of its retraining grid (labRetrainPoint)
export let labDataFrom: number | undefined;

// The lab retrains the brain every 5 days, from 72 days after its first candle, on the
// trainDays + 10 days before each point, without announcements (backtest/research.ts). The server
// follows the same grid so the bot plays the strategy the lab measured. Returns the last grid
// point at or before `now`.
export const labRetrainPoint = (
  dataFrom: number,
  tfMin: number,
  now: number,
) => {
  const DAY = 864e5,
    origin = Math.floor(dataFrom / (tfMin * 60000)) * tfMin * 60000 + 72 * DAY;
  return origin + Math.floor((now - origin) / (5 * DAY)) * 5 * DAY;
};

// Reads the lab only for its champion (the alert), when the demo bot is not following the lab
export async function peekLab(log: (...m: unknown[]) => void) {
  try {
    const r = await fetch(`${LAB_URL}?t=${Date.now()}`, { cache: "no-store" });
    if (!r.ok) return;
    const lab = await r.json();
    if (typeof lab.dataFrom === "number" && lab.dataFrom > 0)
      labDataFrom = lab.dataFrom;
    const champ = lab.entries.find((e: Entry) => e.id === lab.champion) as
      | Entry
      | undefined;
    labChampion = champ
      ? {
          id: champ.id,
          text: `bougies ${tfLabel(champ.spec.tf)}, seuil ${champ.spec.threshold}, environ ${Math.round(champ.m.perYear)} trades par an ; ${champ.m.live.n} trades et ${champ.m.live.sumR >= 0 ? "+" : ""}${champ.m.live.sumR.toFixed(1)}R sur ${Math.round(champ.m.live.days)} jours de prix nouveaux`,
        }
      : null;
  } catch (e) {
    log("labo illisible :", (e as Error).message);
  }
}

export async function followLab(
  settings: Settings,
  prev: LabFollow | undefined,
  log: (...m: unknown[]) => void,
): Promise<LabFollow | undefined> {
  let follow = prev;
  try {
    const r = await fetch(`${LAB_URL}?t=${Date.now()}`, { cache: "no-store" });
    if (r.ok) {
      const lab = await r.json();
      if (typeof lab.dataFrom === "number" && lab.dataFrom > 0)
        labDataFrom = lab.dataFrom;
      const champ = lab.entries.find((e: Entry) => e.id === lab.champion) as
        | Entry
        | undefined;
      labChampion = champ
        ? {
            id: champ.id,
            text: `bougies ${tfLabel(champ.spec.tf)}, seuil ${champ.spec.threshold}, environ ${Math.round(champ.m.perYear)} trades par an ; ${champ.m.live.n} trades et ${champ.m.live.sumR >= 0 ? "+" : ""}${champ.m.live.sumR.toFixed(1)}R sur ${Math.round(champ.m.live.days)} jours de prix nouveaux`,
          }
        : null;
      const pick = pickStrategy(lab, prev?.id);
      if (pick && pick.id !== prev?.id) {
        follow = {
          id: pick.id,
          spec: pick.spec,
          since: Date.now(),
          text: `bougies ${tfLabel(pick.spec.tf)}, seuil ${pick.spec.threshold}, environ ${Math.round(pick.m.perYear)} trades par an, ${pick.status}`,
        };
        log(
          `labo : le bot suit maintenant ${pick.id} (${prev?.id ?? "stratégie AURUM 5 min"} avant)`,
        );
      }
    } else log(`labo illisible (HTTP ${r.status}) : stratégie inchangée`);
  } catch (e) {
    log("labo illisible :", (e as Error).message, ": stratégie inchangée");
  }
  if (!follow) return undefined;
  const s = follow.spec;
  Object.assign(settings, {
    tf: s.tf,
    trainDays: s.trainDays,
    maxTradesDay: s.maxTradesDay,
  });
  useStrategy({
    ...LEGACY_M15,
    financingPctYear: 5,
    ...s.rules,
    fixedThreshold: s.threshold,
    realMoney: false,
  });
  return follow;
}
