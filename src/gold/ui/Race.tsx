import { useEffect, useState } from "react";

// The race to the lab's champion, read from the small file each lab round publishes
// (aurum-lab/race.json): how many strategies hold on new prices and the closest to confirmation.
const RACE_URL = "https://raw.githubusercontent.com/ashuto796-boop/hunter/aurum-lab/race.json";

interface Race {
  updatedAt: number;
  champion: { id: string; text: string } | null;
  tried: number;
  qualified: number;
  confirmed?: number;
  families?: number; // confirmed ones with distinct records on new prices (near-twins count once)
  holding: number;
  ready: number;
  top: { id: string; days: number; n: number; r: number; due: number; left?: string; perYear: number; text: string }[];
  byTf?: { tf: number; id: string; status: string; days: number; n: number; r: number; due: number; left?: string; perYear: number }[]; // best of each candle size
  refs?: { id: string; name: string; tf: number; status: string; perYear: number; train: number; trainPf: number; valid: number; live: number; liveN: number; days: number }[]; // the bot's own rule sets
}

const fR = (x: number) => `${x >= 0 ? "+" : ""}${x.toFixed(1)}R`;

const tfName = (tf: number) => (tf >= 60 ? `${tf / 60} h` : `${tf} min`);

const day = (t: number) => new Date(t).toLocaleDateString("fr-FR", { day: "numeric", month: "long" });

export function RaceCard() {
  const [race, setRace] = useState<Race | null>(null);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    let alive = true;
    fetch(`${RACE_URL}?t=${Math.floor(Date.now() / 300000)}`, { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(`HTTP ${r.status}`))))
      .then((x: Race) => alive && setRace(x))
      .catch((e: Error) => alive && setError(e.message));
    return () => {
      alive = false;
    };
  }, []);
  if (error) return <div className="empty">Course au champion indisponible ({error}).</div>;
  if (!race) return <div className="empty">Chargement de la course au champion…</div>;
  return (
    <section className="card">
      <div className="card-title">
        <span>Course au champion</span>
        <span className="chip">{race.champion ? "champion trouvé" : "aucun encore"}</span>
      </div>
      {race.champion ? (
        <p style={{ fontSize: 14, marginBottom: 10 }}>
          🏆 <b>{race.champion.id}</b> : {race.champion.text}
        </p>
      ) : (
        <p style={{ fontSize: 14, marginBottom: 10 }}>
          Une stratégie devient championne après 30 jours, 3 trades et au moins +1R de gain sur des prix qui n'existaient pas quand le labo l'a trouvée.
        </p>
      )}
      {race.confirmed ? (
        <p className="note" style={{ marginBottom: 10 }}>
          {race.confirmed} stratégies confirmées, issues de {race.families ?? race.confirmed} familles distinctes : des variantes au résultat identique en direct ne comptent qu'une fois.
        </p>
      ) : null}
      <div className="grid3" style={{ marginBottom: 10 }}>
        <div className="stat">
          <div className="stat-label">Essayées</div>
          <div className="stat-val num">{race.tried.toLocaleString("fr-FR")}</div>
        </div>
        <div className="stat">
          <div className="stat-label">Gagnent depuis 10 j+</div>
          <div className="stat-val num">{race.holding}</div>
        </div>
        <div className="stat">
          <div className="stat-label">3 trades et +1R</div>
          <div className="stat-val num">{race.ready}</div>
        </div>
      </div>
      <div className="list">
        {race.top.map((e) => (
          <div className="row" key={e.id} style={{ flexDirection: "column", alignItems: "stretch", gap: 2 }}>
            <div style={{ display: "flex", justifyContent: "space-between", gap: 8 }}>
              <span className="row-title">{e.id}</span>
              <span className={`num ${e.r >= 0 ? "up" : "down"}`}>
                {e.r >= 0 ? "+" : ""}
                {e.r.toFixed(1)}R
              </span>
            </div>
            <div className="row-sub num">
              {e.days} / 30 jours · {e.n} / 3 trades · {e.left ?? `confirmable le ${day(e.due)}`} · ~{e.perYear} trades/an
            </div>
          </div>
        ))}
      </div>
      {race.byTf && race.byTf.length > 0 && (
        <>
          <div className="card-title" style={{ marginTop: 14 }}>
            <span>Meilleure par taille de bougie</span>
          </div>
          <div className="list">
            {race.byTf.map((e) => (
              <div className="row" key={e.tf} style={{ flexDirection: "column", alignItems: "stretch", gap: 2 }}>
                <div style={{ display: "flex", justifyContent: "space-between", gap: 8 }}>
                  <span className="row-title">
                    {tfName(e.tf)}
                    {e.tf === 5 ? " (la taille de ton bot)" : ""} · {e.id}
                  </span>
                  <span className="chip" style={{ fontSize: 10, padding: "1px 7px" }}>
                    {e.status}
                  </span>
                </div>
                <div className="row-sub num">
                  {e.days >= 1 ? `${e.r >= 0 ? "+" : ""}${e.r.toFixed(1)}R en direct, ${e.n} trade(s), ${e.days} j` : "pas encore de direct"} · {e.status === "confirmée" ? "confirmée" : e.left ?? `confirmable le ${day(e.due)}`} · ~{e.perYear} trades/an
                </div>
              </div>
            ))}
          </div>
        </>
      )}
      {race.refs && race.refs.length > 0 && (
        <>
          <div className="card-title" style={{ marginTop: 14 }}>
            <span>Les stratégies du bot, jugées par le labo</span>
          </div>
          <div className="list">
            {race.refs.map((e) => (
              <div className="row" key={e.id} style={{ flexDirection: "column", alignItems: "stretch", gap: 2 }}>
                <div style={{ display: "flex", justifyContent: "space-between", gap: 8 }}>
                  <span className="row-title">{e.name}</span>
                  <span className={`chip ${e.status === "rejetée" ? "down" : e.status === "confirmée" ? "up" : ""}`} style={{ fontSize: 10, padding: "1px 7px" }}>
                    {e.status}
                  </span>
                </div>
                <div className="row-sub num">
                  2021-2024 : {fR(e.train)} (pf {e.trainPf.toFixed(2)}) · 2025 : {fR(e.valid)} · direct : {fR(e.live)} sur {e.liveN} trade(s), {e.days} j · ~{e.perYear} trades/an
                </div>
              </div>
            ))}
          </div>
          <p className="note" style={{ marginTop: 6 }}>
            Mêmes prix, mêmes coûts (écart réel, financement) et même méthode que pour les règles du labo : c'est la mesure qui permet de comparer la stratégie du bot démo avec le champion.
          </p>
        </>
      )}
      <p className="note" style={{ marginTop: 10 }}>
        Mis à jour par le labo le {day(race.updatedAt)} à {new Date(race.updatedAt).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })}.
      </p>
    </section>
  );
}
