import { useMemo, useState } from "react";
import { useGold } from "../store";
import { computeStats } from "../engine/stats";
import { MODULE_INFO } from "../engine/modules";
import { Trade } from "../engine/types";
import { EquityChart } from "../ui/EquityChart";
import { LadderState } from "../engine/ladder";
import { ServerState } from "../engine/serverState";
import { dateTime, lots, pct, price, rr, side, tone, usd } from "../ui/format";

const REASON: Record<Trade["reason"], string> = {
  SL: "Stop",
  TP2: "Objectif",
  BE: "Break-even",
  TRAIL: "Stop suiveur",
  TEMPS: "Coupé (temps)",
  WEEKEND: "Week-end",
  MANUEL: "Manuel",
};

export function TradeRow({ t }: { t: Trade }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="row" style={{ flexDirection: "column", alignItems: "stretch", gap: 0 }}>
      <button style={{ display: "flex", alignItems: "center", gap: 12, textAlign: "left", width: "100%" }} onClick={() => setOpen(!open)} aria-expanded={open}>
        <span className={`side ${t.dir === 1 ? "long" : "short"}`}>{t.dir === 1 ? "A" : "V"}</span>
        <div className="row-main">
          <div className="row-title">
            {side(t.dir)} {lots(t.oz)}
            {t.replay && <span className="chip" style={{ marginLeft: 8, fontSize: 10, padding: "1px 7px" }}>rattrapage</span>}
          </div>
          <div className="row-sub num">
            {dateTime(t.openTime)} · {REASON[t.reason]}
          </div>
        </div>
        <div className="row-right">
          <div className={`row-title num ${tone(t.pnl)}`}>{usd(t.pnl, true)}</div>
          <div className={`row-sub num ${tone(t.r)}`}>{rr(t.r)}</div>
        </div>
      </button>
      {open && (
        <div style={{ paddingTop: 12 }}>
          <div className="grid3">
            <div>
              <div className="kv-label">Entrée</div>
              <div className="kv-val num">{price(t.entry)}</div>
            </div>
            <div>
              <div className="kv-label">Sortie moy.</div>
              <div className="kv-val num">{price(t.exit)}</div>
            </div>
            <div>
              <div className="kv-label">Stop initial</div>
              <div className="kv-val num">{price(t.sl0)}</div>
            </div>
          </div>
          <div className="note" style={{ marginTop: 10 }}>
            Score {t.score} · {MODULE_INFO[t.primary].name}
            {t.contributors.length > 1 && ` + ${t.contributors.filter((c) => c !== t.primary).map((c) => MODULE_INFO[c].name).join(", ")}`}
          </div>
          <ul className="reasons" style={{ marginTop: 10, paddingTop: 10 }}>
            {t.reasons.slice(0, 5).map((r, k) => (
              <li key={k}>
                <span className="ic pro">✓</span>
                <span>{r}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

export function Trades() {
  const trades = useGold((s) => s.trades);
  const balance = useGold((s) => s.balance);
  const capital = useGold((s) => s.trader.capital);
  const remote = useGold((s) => s.remote);
  const [all, setAll] = useState(false);
  const start = useMemo(() => balance - trades.reduce((a, t) => a + t.pnl, 0), [balance, trades]);
  const stats = useMemo(() => computeStats(trades, start), [trades, start]);
  const curve = useMemo(() => {
    let v = start;
    const pts = [{ t: trades[0]?.openTime ?? Date.now(), v }];
    for (const t of trades) pts.push({ t: t.closeTime, v: (v += t.pnl) });
    return pts;
  }, [trades, start]);

  return (
    <div className="page">
      <section className="card">
        <div className="card-title">
          <span>{remote ? "Compte du serveur 24/7" : "Compte démo IA"}</span>
          <span className="num" style={{ textTransform: "none", letterSpacing: 0 }}>
            départ {capital.toLocaleString("fr-FR")} $
          </span>
        </div>
        <div className="pnl-big num">{balance.toLocaleString("fr-FR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} $</div>
        <div className={`num ${tone(stats.pnl)}`} style={{ marginBottom: 12 }}>
          {usd(stats.pnl, true)} · {pct(start ? stats.pnl / start : 0)}
        </div>
        <EquityChart points={curve} height={150} />
      </section>
      <div className="grid3">
        <div className="stat">
          <div className="stat-label">Trades</div>
          <div className="stat-val num">{stats.n}</div>
        </div>
        <div className="stat">
          <div className="stat-label">Réussite</div>
          <div className="stat-val num">{stats.n ? `${(stats.winRate * 100).toFixed(0)} %` : "—"}</div>
        </div>
        <div className="stat">
          <div className="stat-label">Total R</div>
          <div className={`stat-val num ${tone(stats.sumR)}`}>{stats.n ? rr(stats.sumR).replace("R", "") : "—"}</div>
        </div>
      </div>
      {remote?.ladder && <LadderCard l={remote.ladder} />}
      {remote?.shadow && <ShadowCard s={remote.shadow} bot={trades} />}
      <section className="card">
        <div className="card-title">Journal de trading</div>
        {trades.length === 0 ? (
          <div className="empty">Aucun trade pour l'instant. Active le pilote automatique : l'IA entrera seule dès qu'un setup de qualité apparaît.</div>
        ) : (
          <div className="list">
            {trades
              .slice()
              .reverse()
              .slice(0, all ? undefined : 10)
              .map((t) => (
                <TradeRow t={t} key={t.id + t.openTime} />
              ))}
          </div>
        )}
        {trades.length > 10 && (
          <button className="btn block" style={{ marginTop: 10 }} onClick={() => setAll(!all)}>
            {all ? "Réduire" : `Voir les ${trades.length} trades`}
          </button>
        )}
      </section>
    </div>
  );
}

const HOW: Record<string, string> = { objectifs: "fermé en gain", coupée: "stop (−5 € max)", temps: "sorti au temps", trou: "marché fermé", règles: "changement de règles", entrée: "stop à l'entrée (0 €)" };

// Second demo account: the owner's 1-minute scalp (up to 10 positions of 0.01 lot at once)
function LadderCard({ l }: { l: LadderState }) {
  const open = l.open ?? [];
  return (
    <section className="card">
      <div className="card-title">
        <span>Scalp piloté par le labo (démo)</span>
        <span className="num" style={{ textTransform: "none", letterSpacing: 0 }}>
          départ {l.startBalance.toLocaleString("fr-FR")} $
        </span>
      </div>
      <div className="pnl-big num">{l.balance.toLocaleString("fr-FR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} $</div>
      <div className={`num ${tone(l.stats.pnl)}`} style={{ marginBottom: 12 }}>
        {usd(l.stats.pnl, true)} · {l.stats.series} trade(s), {l.stats.series ? `${((l.stats.won / l.stats.series) * 100).toFixed(0)} % gagnants` : "aucun encore"} · pire {usd(l.stats.worst, true)}
      </div>
      <div className="note" style={{ marginBottom: 10 }}>
        {open.length ? `En cours : ${open[0].dir === 1 ? "achat" : "vente"} à ${open[0].entry.toFixed(2)}. ` : "Aucune position en ce moment. "}
        {l.ruleText ? `Règle du labo ${l.ruleId} : ${l.ruleText}. ` : "En attente de la première règle du labo. "}
        Il suit chaque jour la meilleure règle de scalping validée par le labo de nuit ; chaque trade perd 5 € au plus. Argent fictif : jamais de vrai ordre.
      </div>
      {l.closed.length > 0 && (
        <div className="list">
          {l.closed
            .slice(-10)
            .reverse()
            .map((c, k) => (
              <div className="row" key={`${c.start}-${k}`}>
                <span className={`side ${c.dir === 1 ? "long" : "short"}`}>{c.dir === 1 ? "A" : "V"}</span>
                <div className="row-main">
                  <div className="row-title">{c.added > 1 ? `${c.added} positions` : c.dir === 1 ? "Achat 0,01 lot" : "Vente 0,01 lot"}</div>
                  <div className="row-sub num">
                    {dateTime(c.start)} · {c.added > 1 && c.how !== "règles" ? `ancienne échelle ${c.how === "objectifs" ? "à l'objectif" : "coupée"}` : HOW[c.how] ?? c.how}
                  </div>
                </div>
                <div className="row-right">
                  <div className={`row-title num ${tone(c.pnl)}`}>{usd(c.pnl, true)}</div>
                </div>
              </div>
            ))}
        </div>
      )}
    </section>
  );
}

// The lab's pick on paper beside the bot, counted from the same day, so the two can be compared.
function ShadowCard({ s, bot }: { s: NonNullable<ServerState["shadow"]>; bot: Trade[] }) {
  const mine = s.st.trades;
  const theirs = bot.filter((t) => t.closeTime >= s.since);
  const sum = (ts: Trade[]) => ts.reduce((a, t) => a + t.pnl, 0);
  const day = new Date(s.since).toLocaleDateString("fr-FR", { day: "numeric", month: "long" });
  const rows: [string, Trade[]][] = [
    [`Labo ${s.id}`, mine],
    ["Bot 5 min", theirs],
  ];
  return (
    <section className="card">
      <div className="card-title">
        <span>Comparaison : le labo sur papier</span>
        <span className="num" style={{ textTransform: "none", letterSpacing: 0 }}>
          depuis le {day}
        </span>
      </div>
      <div className="list">
        {rows.map(([name, ts]) => (
          <div className="row" key={name}>
            <div className="row-main">
              <div className="row-title">{name}</div>
              <div className="row-sub num">
                {ts.length} trade(s){ts.length ? ` · ${((ts.filter((t) => t.pnl > 0).length / ts.length) * 100).toFixed(0)} % gagnants` : ""}
              </div>
            </div>
            <div className="row-right">
              <div className={`row-title num ${tone(sum(ts))}`}>{usd(sum(ts), true)}</div>
            </div>
          </div>
        ))}
      </div>
      <div className="note" style={{ marginTop: 10 }}>
        {s.st.position ? `Le labo est en ${s.st.position.dir === 1 ? "achat" : "vente"} en ce moment. ` : ""}
        {(s.picks?.length ?? 0) > 1 ? `Stratégies du labo suivies : ${s.picks!.map((p) => p.id).join(" → ")}. ` : ""}
        Meilleure stratégie du labo ({s.text}), jouée en parallèle sur un compte fictif ; les deux sont comptés à partir du même jour. Rien n'est envoyé au courtier et ton bot 5 min n'est pas modifié.
      </div>
    </section>
  );
}
