# Labo AURUM : nuit 79

Mis à jour le 2026-12-12 12:47 UTC. Données : or du 2021-11-12 au 2026-12-11 (bougies de 15 min, écart réel et financement compris).

Cette nuit : 1573 nouvelles règles essayées. Depuis le début : 102725. Qualifiées aujourd'hui : 2028. Confirmées : 0.

Méthode : classement sur 2021-2024 seulement ; champion = la confirmée la plus robuste (le moins bon de ses deux périodes, moins un quart de son pire repli par an), qui garde son titre tant qu'elle reste confirmée sauf si une autre fait 10 % mieux ; qualifiée si 2025 → jour de découverte gagne aussi (facteur de profit ≥ 1,1, pire repli ≤ 25R) ; confirmée après au moins 30 jours et 3 trades gagnants sur des prix qui n'existaient pas quand elle a été trouvée, et un écart de prix 50 % plus large encore gagnant ; retirée si elle perd 3R sur ces 30 jours, ou 6R à tout moment.

## Champion

Aucun pour l'instant : une règle doit d'abord tenir au moins 30 jours en direct.

## En route vers la confirmation

Les stratégies qualifiées qui ont le plus de jours sur des prix nouveaux et y gagnent : la première à atteindre 30 jours, 3 trades et un gain devient candidate au titre de champion.

876 stratégies ont au moins 10 jours de prix nouveaux et y gagnent.

339 ont déjà leurs 3 trades gagnants sur les prix nouveaux : il ne leur manque que les jours.

| Règle | Jours en direct | Trades en direct | Résultat en direct | Confirmable le | Réglages |
|---|---|---|---|---|---|
| S1OSGCYL | 25 / 30 | 6 / 3 | +0.8R | 15/12/2026 | bougies 30 min, score 25, sweep, pullback, squeeze×0.5, momentum×0.5, reversion×0.5, divergence; 33 % à 1R puis stop à l'entrée, suivi 2.5 ATR; sortie après 2 h; ventes si tendance ≤ −0.5; pas d'Asie; évite RANGE |
| SDAGICA | 25 / 30 | 5 / 3 | +4.4R | 15/12/2026 | bougies 30 min, score 5, sweep×0.5, pullback×0.5, squeeze×0.5, momentum, reversion, divergence; objectif unique, suivi 2.5 ATR; sortie après 1 j; ventes si tendance ≤ −0.5; pas d'Asie; évite RANGE |
| SFJPSVX | 25 / 30 | 3 / 3 | +3.3R | 15/12/2026 | bougies 2 h, score 50, sweep, pullback×0.5, london×0.5, squeeze, momentum×1.5, reversion×0.5; objectif unique; sortie après 1 j; ventes si tendance ≤ −0.5; évite VOLATILE |
| SWWMWI8 | 25 / 30 | 8 / 3 | +2.1R | 15/12/2026 | bougies 2 h, score 10, sweep×1.5, pullback×1.5, squeeze, momentum×0.5, reversion×0.5; objectif unique; sortie après 8 h; balayages en killzone |
| SRP0OEH | 25 / 30 | 3 / 3 | +4.2R | 15/12/2026 | bougies 2 h, score 15, sweep×0.5, squeeze, divergence; objectif unique; sortie après 8 h; ventes si tendance ≤ −0.5 |
| SJ4Y0EC | 25 / 30 | 9 / 3 | +1.1R | 15/12/2026 | bougies 2 h, score 25, sweep, pullback, london×0.5, squeeze, reversion×1.5, divergence; objectif unique; sortie après 8 h; ventes si tendance ≤ −0.3 |
| S1WQ1WHQ | 25 / 30 | 9 / 3 | +1.1R | 15/12/2026 | bougies 2 h, score 25, sweep, pullback, london×0.5, squeeze, momentum, reversion×1.5, divergence; objectif unique; sortie après 8 h; ventes si tendance ≤ −0.3 |
| S1RBIQMV | 25 / 30 | 5 / 3 | +4.0R | 15/12/2026 | bougies 30 min, score 5, sweep×0.5, pullback×0.5, squeeze×0.5, momentum, reversion, divergence; objectif unique, suivi 2.5 ATR; sortie après 5 j; ventes si tendance ≤ −0.5; pas d'Asie; évite RANGE |
| SRAPGKH | 25 / 30 | 5 / 3 | +4.0R | 15/12/2026 | bougies 30 min, score 5, sweep×0.5, pullback×0.5, squeeze×0.5, momentum, reversion, divergence; objectif unique, suivi 2.5 ATR; sortie après 3 j; pas d'Asie; évite RANGE |
| SA7YQVW | 25 / 30 | 6 / 3 | +3.9R | 15/12/2026 | bougies 30 min, score 5, sweep×0.5, pullback×0.5, squeeze×0.5, momentum, reversion, divergence; objectif unique, suivi 2.5 ATR; sortie après 8 h; ventes si tendance ≤ −0.5; pas d'Asie; évite RANGE |

## Références (stratégies déjà connues du bot)

| Règle | Statut | Trades/an | 2021-2024 | 2025 → découverte | En direct | Pire repli | Écart ×1,5 | Réglages |
|---|---|---|---|---|---|---|---|---|
| S1R706H8 (AURUM 2 h) | qualifiée | 72 | +14.0R (pf 1.16) | +19.5R (pf 1.46) | +2.6R sur 30 j | 12R | +30.6R | bougies 2 h, score 30, sweep, squeeze, momentum, divergence; objectif unique; sortie après 8 h; ventes si tendance ≤ −0.5 |
| S1V6IMAA (AURUM 30 min) | rejetée | 332 | -3.9R (pf 0.99) | +19.5R (pf 1.05) | -0.7R sur 29 j | 55R | -33.0R | bougies 30 min, score 20, sweep, pullback, london, squeeze, momentum, reversion, divergence; objectif unique; sortie après 8 h; ventes si tendance ≤ −0.3 |

## Qualifiées, moins d'un trade par jour

| Règle | Statut | Trades/an | 2021-2024 | 2025 → découverte | En direct | Pire repli | Écart ×1,5 | Réglages |
|---|---|---|---|---|---|---|---|---|
| S1B9RQS0 | qualifiée | 41 | +24.4R (pf 1.29) | +41.3R (pf 2.04) | +1.8R sur 22 j | 12R | +62.2R | bougies 2 h, score 10, sweep, london, squeeze, reversion×0.5, divergence×0.5; objectif unique; sortie après 3 j; ventes si tendance ≤ −0.3; balayages en killzone |
| S17RFHH | qualifiée | 37 | +35.4R (pf 1.48) | +42.4R (pf 2.22) | +0.0R sur 6 j | 11R | +72.4R | bougies 2 h, score 15, sweep, london×0.5, squeeze, reversion×0.5, divergence×0.5; objectif unique; sortie après 5 j; ventes si tendance ≤ −0; pas d'Asie; balayages en killzone |
| SZT46LB | qualifiée | 38 | +39.1R (pf 1.55) | +43.2R (pf 2.11) | -1.0R sur 7 j | 10R | +76.1R | bougies 2 h, score 10, sweep, squeeze, reversion×0.5, divergence×0.5; objectif unique; sortie après 5 j; balayages en killzone |
| SJ6XMDS | qualifiée | 39 | +37.4R (pf 1.48) | +41.6R (pf 2.17) | +0.0R sur 1 j | 9R | +73.6R | bougies 2 h, score 10, sweep, london, squeeze, reversion×0.5, divergence×0.5; objectif unique; sortie après 3 j; ventes si tendance ≤ −0; pas d'Asie; balayages en killzone |
| S1LC8M9I | qualifiée | 37 | +35.5R (pf 1.50) | +41.5R (pf 2.11) | +0.0R sur 3 j | 11R | +71.8R | bougies 2 h, score 10, sweep, squeeze, momentum×0.5, reversion×0.5, divergence×0.5; objectif unique; sortie après 5 j; ventes si tendance ≤ −0; balayages en killzone |
| SXAF4H4 | qualifiée | 39 | +36.4R (pf 1.46) | +41.4R (pf 2.16) | +0.0R sur 5 j | 10R | +72.3R | bougies 2 h, score 10, sweep, london×0.5, squeeze, reversion×0.5, divergence×0.5; objectif unique; sortie après 5 j; ventes si tendance ≤ −0; pas d'Asie; balayages en killzone |
| S1SOFAQ3 | qualifiée | 39 | +37.4R (pf 1.48) | +41.4R (pf 2.16) | +0.0R sur 3 j | 9R | +73.3R | bougies 2 h, score 10, sweep, london×0.5, squeeze, reversion×0.5, divergence×0.5; objectif unique; sortie après 5 j; ventes si tendance ≤ −0; pas d'Asie; balayages en killzone |
| SMCSFWP | qualifiée | 39 | +36.4R (pf 1.46) | +41.4R (pf 2.16) | +0.0R sur 4 j | 10R | +72.3R | bougies 2 h, score 10, sweep, london, squeeze, reversion×0.5, divergence×0.5; objectif unique; sortie après 5 j; ventes si tendance ≤ −0; pas d'Asie; balayages en killzone |
| S2KTMW6 | qualifiée | 39 | +37.2R (pf 1.47) | +41.3R (pf 2.16) | +0.0R sur 5 j | 9R | +73.1R | bougies 2 h, score 5, sweep, london, squeeze, reversion×0.5, divergence×0.5; objectif unique; sortie après 5 j; ventes si tendance ≤ −0; pas d'Asie; balayages en killzone |
| SN0B9IR | qualifiée | 39 | +36.2R (pf 1.45) | +41.3R (pf 2.16) | +0.0R sur 5 j | 10R | +72.1R | bougies 2 h, score 5, sweep, london, squeeze, reversion×0.5, divergence×0.5; objectif unique; sortie après 5 j; ventes si tendance ≤ −0; pas d'Asie; balayages en killzone |

## Qualifiées, 1 à 3 trades par jour

Aucune pour l'instant.

## Qualifiées, 3 trades par jour ou plus

Aucune pour l'instant.

## Meilleures sur 2021-2024 (pas encore validées)

| Règle | Statut | Trades/an | 2021-2024 | 2025 → découverte | En direct | Pire repli | Écart ×1,5 | Réglages |
|---|---|---|---|---|---|---|---|---|
| SDC23ZA | candidate | 39 | +50.6R (pf 1.79) | +3.3R (pf 1.09) | — | 12R | — | bougies 2 h, score 20, sweep×0.5, squeeze×0.5, momentum, reversion, divergence×1.5; objectif unique; sortie après 1 j; ventes si tendance ≤ −0.3; pas d'Asie |
| S1F1S1MR | candidate | 42 | +50.2R (pf 1.72) | +1.0R (pf 1.02) | — | 17R | — | bougies 2 h, score 20, sweep×0.5, squeeze×0.5, momentum, reversion, divergence×1.5; objectif unique; sortie après 1 j; pas d'Asie |
| S1PP26X4 | candidate | 38 | +49.5R (pf 1.78) | +3.3R (pf 1.09) | — | 12R | — | bougies 2 h, score 20, sweep×0.5, squeeze×0.5, reversion, divergence×1.5; objectif unique; sortie après 1 j; ventes si tendance ≤ −0.3; pas d'Asie |
| SB3WBUP | candidate | 41 | +46.7R (pf 1.68) | +1.0R (pf 1.02) | — | 16R | — | bougies 2 h, score 20, sweep×0.5, squeeze×0.5, reversion, divergence×1.5; objectif unique; sortie après 1 j; pas d'Asie |
| S12BG7TB | candidate | 38 | +46.6R (pf 1.72) | +1.3R (pf 1.03) | — | 13R | — | bougies 2 h, score 20, sweep×0.5, squeeze×0.5, momentum, divergence×1.5; objectif unique; sortie après 1 j; ventes si tendance ≤ −0.3; pas d'Asie |
| S1D3N1RT | candidate | 52 | +47.0R (pf 1.68) | +1.8R (pf 1.06) | — | 11R | — | bougies 2 h, score 10, sweep×0.5, squeeze×0.5, divergence×1.5; objectif unique; sortie après 8 h; ventes si tendance ≤ −0.7; pas d'Asie |
| SVV8J8G | candidate | 53 | +47.1R (pf 1.68) | +1.9R (pf 1.06) | — | 11R | — | bougies 2 h, score 10, sweep×0.5, squeeze×0.5, momentum×0.5, divergence×1.5; objectif unique; sortie après 8 h; ventes si tendance ≤ −0.7; pas d'Asie |
| SHZGZKC | candidate | 52 | +46.9R (pf 1.69) | +1.8R (pf 1.06) | — | 11R | — | bougies 2 h, score 10, sweep×0.5, squeeze, divergence; objectif unique; sortie après 8 h; ventes si tendance ≤ −0.7; pas d'Asie |
| S1JC6JAK | candidate | 29 | +45.5R (pf 1.94) | -10.7R (pf 0.62) | — | 18R | — | bougies 2 h, score 20, sweep×0.5, reversion, divergence×1.5; objectif unique; sortie après 1 j; ventes si tendance ≤ −0; pas d'Asie; évite VOLATILE |
| SWNI0H5 | candidate | 64 | +48.7R (pf 1.61) | +3.7R (pf 1.09) | — | 12R | — | bougies 2 h, score 5, sweep, squeeze, momentum×1.5, reversion×0.5, divergence×0.5; objectif unique; sortie après 8 h; ventes si tendance ≤ −0; pas d'Asie |
