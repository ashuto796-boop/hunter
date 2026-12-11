// What the 24/7 server publishes after every run (state.json) and the phone app mirrors.
import { Decision, Settings, TraderState } from "./types";
import { TrainingResult } from "./training";
import { Thought } from "./narrate";
import { MediaState } from "./media";
import { LivePublic } from "./live";
import { LadderState } from "./ladder";

export const SERVER_STATE_VERSION = 1;

// The six Claude agents' opinions on each demo trade, in shadow mode (server/agents.ts)
export type AgentId = "graphiques" | "actualites" | "annonces" | "intermarche" | "risque";
export interface Opinion {
  vote: "pour" | "contre" | "neutre";
  confiance: number; // 0..1
  raison: string;
}
export interface Verdict {
  key: string; // account:entry time
  account: "bot" | "scalp";
  t: number; // entry time, ms
  dir: 1 | -1;
  entry: number;
  at: number; // when the panel answered
  votes: Partial<Record<AgentId, Opinion>>;
  chef: { decision: "oui" | "non"; confiance: number; raison: string } | null;
  pnl?: number; // filled when the trade is closed
  r?: number;
}
export interface AgentsState {
  since: number;
  verdicts: Verdict[];
  pausedUntil?: number; // no call before this time (credit exhausted or key refused)
  note?: string | null; // why the panel is paused, for the app
}


export interface ServerState {
  version: number;
  host: string; // "github-actions", "vps", ...
  startedAt: number;
  updatedAt: number; // end of the last run
  runs: number;
  source: string; // price source id the account is denominated in ("paxg", "xau")
  settings: Settings;
  st: TraderState;
  lastProcessedT: number; // close time of the last candle the server traded
  lastRecap?: string; // trading day of the last daily recap push
  pushTag?: string; // fingerprint of the push channels already greeted (never the channel itself)
  media?: MediaState; // press review about gold
  note?: { day: string; at: number; text: string; model: string } | null; // evening log written by Claude
  live?: LivePublic; // real-money account at the broker, sealed with the owner's passphrase
  ladder?: LadderState; // second demo account: the scalp piloted by the lab (never real money)
  lab?: { id: string; text: string; since: number; spec: { tf: Settings["tf"]; threshold: number; trainDays: number; maxTradesDay: number; rules: Record<string, unknown> } }; // lab strategy the demo bot follows
  autoThreshold: number;
  trainedAt: number;
  trainedFor?: string; // lab strategy the brain was trained for
  championSeen?: string; // last lab champion the owner was alerted about
  agents?: AgentsState; // shadow panel of six Claude agents (never blocks a trade)
  shadow?: { id: string; text: string; since: number; picks?: { id: string; at: number }[]; spec: { tf: Settings["tf"]; threshold: number; trainDays: number; maxTradesDay: number; rules: Record<string, unknown> }; st: TraderState; trainedAt: number; lastProcessedT: number }; // the lab's pick on paper beside the bot (server/shadow.ts)
  training: TrainingResult | null;
  decision: Decision | null;
  thoughts: Thought[];
  price: number;
}

export function isServerState(x: unknown): x is ServerState {
  const s = x as ServerState;
  return !!s && s.version === SERVER_STATE_VERSION && typeof s.updatedAt === "number" && !!s.st && Array.isArray(s.thoughts);
}
