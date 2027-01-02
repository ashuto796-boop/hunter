# Labo AURUM : nuit 178

Mis à jour le 2027-01-02 15:02 UTC. Données : or du 2021-11-12 au 2026-12-31 (bougies de 15 min, écart réel et financement compris).

Cette nuit : 278 nouvelles règles essayées. Depuis le début : 188441. Qualifiées aujourd'hui : 1359. Confirmées : 160, soit 79 familles distinctes (des variantes au résultat identique en direct ne comptent qu'une fois).

Méthode : classement sur 2021-2024 seulement (au moins 30 trades par an ; en bougies 5 min, celles du bot démo, au moins 50 trades par jour) ; champion = la confirmée la plus robuste (le moins bon de ses deux périodes, moins un quart de son pire repli par an), qui garde son titre tant qu'elle reste confirmée sauf si une autre fait 10 % mieux ; qualifiée si 2025 → jour de découverte gagne aussi (facteur de profit ≥ 1,1, pire repli ≤ 25R) ; confirmée après au moins 30 jours et 3 trades sur des prix qui n'existaient pas quand elle a été trouvée, avec au moins +1R de gain net, et un écart de prix 50 % plus large encore gagnant ; retirée si elle perd 3R sur ces 30 jours, ou 6R à tout moment.

## Champion

S148SIZE : bougies 2 h, score 10, sweep, squeeze, reversion×0.5, divergence×0.5; objectif unique; sortie après 3 j; ventes si tendance ≤ −0.5; pas d'Asie; balayages en killzone.

## En route vers la confirmation

Les stratégies qualifiées les plus proches d'être confirmées (ce qui leur manque en jours, trades et gain net sur des prix nouveaux) : la première à réunir 30 jours, 3 trades et +1R devient candidate au titre de champion.

195 stratégies ont au moins 10 jours de prix nouveaux et y gagnent.

6 ont déjà leurs 3 trades et +1R sur les prix nouveaux : il ne leur manque que les jours.

| Règle | Jours en direct | Trades en direct | Résultat en direct | Avant confirmation | Réglages |
|---|---|---|---|---|---|
| SEBQ8P5 | 43 / 30 | 4 / 3 | +1.0R | il manque +0.1R | bougies 2 h, score 10, sweep, squeeze, reversion×0.5, divergence×0.5; objectif unique, suivi 2.5 ATR; sortie après 8 h; ventes si tendance ≤ −0; balayages en killzone |
| SYEG2JQ | 40 / 30 | 4 / 3 | +0.9R | il manque +0.1R | bougies 2 h, score 5, sweep, squeeze, reversion×0.5, divergence×0.5; objectif unique; sortie après 8 h; ventes si tendance ≤ −0; pas d'Asie |
| S3XKBAF | 38 / 30 | 4 / 3 | +0.9R | il manque +0.1R | bougies 2 h, score 5, sweep, squeeze, reversion×0.5, divergence×0.5; objectif unique; sortie après 8 h; ventes si tendance ≤ −0; pas d'Asie |
| S1MUS9F4 | 42 / 30 | 4 / 3 | +0.9R | il manque +0.1R | bougies 2 h, score 5, sweep, squeeze, reversion×0.5, divergence×0.5; objectif unique; sortie après 8 h; ventes si tendance ≤ −0; pas d'Asie |
| S12J088J | 41 / 30 | 4 / 3 | +0.9R | il manque +0.1R | bougies 2 h, score 5, sweep, squeeze, reversion×0.5, divergence; objectif unique; sortie après 8 h; ventes si tendance ≤ −0; pas d'Asie |
| SQFQH5I | 39 / 30 | 4 / 3 | +0.9R | il manque +0.1R | bougies 2 h, score 5, sweep, squeeze, reversion×0.5, divergence×0.5; objectif unique; sortie après 8 h; ventes si tendance ≤ −0; pas d'Asie |
| S1E7FYY0 | 40 / 30 | 4 / 3 | +0.9R | il manque +0.1R | bougies 2 h, score 5, sweep×1.5, squeeze, reversion×0.5, divergence×0.5; objectif unique; sortie après 8 h; ventes si tendance ≤ −0; pas d'Asie |
| SKFKKOT | 42 / 30 | 4 / 3 | +0.9R | il manque +0.1R | bougies 2 h, score 10, sweep, squeeze, reversion×0.5, divergence×0.5; objectif unique; sortie après 8 h; ventes si tendance ≤ −0; pas d'Asie |
| SW8OEGQ | 42 / 30 | 4 / 3 | +0.9R | il manque +0.1R | bougies 2 h, score 10, sweep×0.5, squeeze, reversion×0.5, divergence; objectif unique; sortie après 8 h; ventes si tendance ≤ −0; pas d'Asie |
| S4SHZAH | 38 / 30 | 4 / 3 | +0.9R | il manque +0.1R | bougies 2 h, score 10, sweep×0.5, squeeze, reversion×1.5, divergence; objectif unique; sortie après 8 h; ventes si tendance ≤ −0; pas d'Asie |

## Meilleure par taille de bougie

La confirmée la plus robuste de chaque taille, sinon la qualifiée la plus robuste (les bougies 5 min sont celles du bot démo).

| Bougies | Règle | Statut | Trades/an | 2021-2024 | 2025 → découverte | En direct | Avant confirmation |
|---|---|---|---|---|---|---|---|
| 15 min | SAPCGNR | qualifiée | 59 | +25.0R | +13.2R | +1.6R sur 4 trades, 6 j | il manque 25 j |
| 30 min | S1MNT8H4 | confirmée | 62 | +23.1R | +30.1R | +5.9R sur 7 trades, 46 j | déjà confirmée |
| 1 h | S1ECI2NE | qualifiée | 64 | +18.0R | +7.5R | +0.0R sur 0 trades, 3 j | il manque 28 j, 3 trades, +1.0R |
| 2 h | S19YRJHB | confirmée | 31 | +42.8R | +28.8R | +3.3R sur 3 trades, 44 j | déjà confirmée |
| 4 h | S1KKN90 | qualifiée | 38 | +33.9R | +23.0R | +0.0R sur 0 trades, 3 j | il manque 28 j, 3 trades, +1.0R |

## Références (stratégies déjà connues du bot)

| Règle | Statut | Trades/an | 2021-2024 | 2025 → découverte | En direct | Pire repli | Écart ×1,5 | Réglages |
|---|---|---|---|---|---|---|---|---|
| S1R706H8 (AURUM 2 h) | confirmée | 71 | +14.0R (pf 1.16) | +19.5R (pf 1.46) | +1.8R sur 50 j | 12R | +29.8R | bougies 2 h, score 30, sweep, squeeze, momentum, divergence; objectif unique; sortie après 8 h; ventes si tendance ≤ −0.5 |
| S1V6IMAA (AURUM 30 min) | rejetée | 333 | -3.9R (pf 0.99) | +19.5R (pf 1.05) | +2.5R sur 50 j | 55R | -30.0R | bougies 30 min, score 20, sweep, pullback, london, squeeze, momentum, reversion, divergence; objectif unique; sortie après 8 h; ventes si tendance ≤ −0.3 |
| S1CTHQRJ (AURUM 5 min (bot démo)) | rejetée | 2766 | -1228.5R (pf 0.58) | -520.9R (pf 0.80) | +6.1R sur 50 j | 1754R | -2453.2R | bougies 5 min, score 5, sweep, pullback, london, squeeze, momentum, reversion, divergence; 50 % à 1R puis stop à l'entrée; sortie après 1 h |

## Qualifiées, moins d'un trade par jour

| Règle | Statut | Trades/an | 2021-2024 | 2025 → découverte | En direct | Pire repli | Écart ×1,5 | Réglages |
|---|---|---|---|---|---|---|---|---|
| S1K5TFK6 | qualifiée | 39 | +38.3R (pf 1.49) | +40.6R (pf 2.11) | +0.0R sur 6 j | 9R | +73.4R | bougies 2 h, score 5, sweep, london×0.5, squeeze×0.5, reversion×0.5, divergence×0.5; objectif unique; sortie après 3 j; ventes si tendance ≤ −0; pas d'Asie; balayages en killzone |
| SAOQUUX | qualifiée | 39 | +37.4R (pf 1.48) | +40.6R (pf 2.11) | +0.0R sur 4 j | 9R | +72.6R | bougies 2 h, score 10, sweep, london×0.5, squeeze, reversion×0.5, divergence×0.5; objectif unique; sortie après 3 j; ventes si tendance ≤ −0; pas d'Asie; balayages en killzone |
| SQYCFA4 | qualifiée | 39 | +37.2R (pf 1.47) | +40.2R (pf 2.10) | +0.0R sur 6 j | 9R | +72.1R | bougies 2 h, score 5, sweep, london, squeeze, reversion×0.5, divergence×0.5; objectif unique; sortie après 3 j; ventes si tendance ≤ −0; pas d'Asie; balayages en killzone |
| S17M49HJ | qualifiée | 39 | +37.2R (pf 1.47) | +40.2R (pf 2.10) | +0.0R sur 5 j | 9R | +72.0R | bougies 2 h, score 5, sweep, london, squeeze, reversion×0.5, divergence×0.5; objectif unique; sortie après 3 j; ventes si tendance ≤ −0; pas d'Asie; balayages en killzone |
| SDUGG2R | qualifiée | 39 | +37.2R (pf 1.47) | +40.2R (pf 2.10) | +0.0R sur 5 j | 9R | +72.0R | bougies 2 h, score 5, sweep, london×0.5, squeeze, reversion×0.5, divergence×0.5; objectif unique; sortie après 3 j; ventes si tendance ≤ −0; pas d'Asie; balayages en killzone |
| SOQANIB | qualifiée | 39 | +36.2R (pf 1.45) | +40.2R (pf 2.10) | +0.0R sur 6 j | 10R | +71.0R | bougies 2 h, score 5, sweep, london, squeeze, reversion×0.5, divergence×0.5; objectif unique; sortie après 3 j; ventes si tendance ≤ −0; pas d'Asie; balayages en killzone |
| SLWWHZ4 | qualifiée | 37 | +38.9R (pf 1.62) | +39.6R (pf 2.17) | +0.0R sur 3 j | 11R | +73.0R | bougies 2 h, score 10, sweep, squeeze, reversion×0.5, divergence×0.5; objectif unique; sortie après 1 j; ventes si tendance ≤ −0; balayages en killzone |
| SKOCQN4 | qualifiée | 40 | +33.8R (pf 1.43) | +39.3R (pf 1.89) | +0.0R sur 3 j | 11R | +67.8R | bougies 2 h, score 10, sweep, squeeze, reversion×0.5, divergence×0.5; objectif unique; sortie après 5 j; balayages en killzone |
| SSMUN86 | qualifiée | 39 | +37.2R (pf 1.47) | +39.3R (pf 2.04) | +0.0R sur 1 j | 9R | +71.2R | bougies 2 h, score 5, sweep, london×1.5, squeeze, reversion×0.5, divergence×0.5; objectif unique; sortie après 3 j; ventes si tendance ≤ −0; pas d'Asie; balayages en killzone |
| S1DBPQQP | qualifiée | 39 | +34.9R (pf 1.43) | +39.2R (pf 2.04) | +0.0R sur 5 j | 10R | +68.7R | bougies 2 h, score 5, sweep, london, squeeze, reversion×0.5, divergence; objectif unique; sortie après 3 j; ventes si tendance ≤ −0; pas d'Asie; balayages en killzone |

## Qualifiées, 1 à 3 trades par jour

Aucune pour l'instant.

## Qualifiées, 3 trades par jour ou plus

Aucune pour l'instant.

## Meilleures sur 2021-2024 (pas encore validées)

| Règle | Statut | Trades/an | 2021-2024 | 2025 → découverte | En direct | Pire repli | Écart ×1,5 | Réglages |
|---|---|---|---|---|---|---|---|---|
| SDC23ZA | candidate | 39 | +50.6R (pf 1.79) | +3.3R (pf 1.09) | — | 12R | — | bougies 2 h, score 20, sweep×0.5, squeeze×0.5, momentum, reversion, divergence×1.5; objectif unique; sortie après 1 j; ventes si tendance ≤ −0.3; pas d'Asie |
| S1F1S1MR | candidate | 42 | +50.2R (pf 1.72) | +1.0R (pf 1.02) | — | 17R | — | bougies 2 h, score 20, sweep×0.5, squeeze×0.5, momentum, reversion, divergence×1.5; objectif unique; sortie après 1 j; pas d'Asie |
| S103SMZ6 | candidate | 42 | +50.2R (pf 1.72) | +0.6R (pf 1.01) | — | 17R | — | bougies 2 h, score 20, sweep×0.5, squeeze×0.5, momentum×0.5, reversion, divergence×1.5; objectif unique; sortie après 1 j; pas d'Asie |
| S14Q6XE1 | candidate | 39 | +49.6R (pf 1.76) | +2.9R (pf 1.08) | — | 12R | — | bougies 2 h, score 20, sweep×0.5, squeeze×0.5, momentum×0.5, reversion, divergence×1.5; objectif unique; sortie après 1 j; ventes si tendance ≤ −0.3; pas d'Asie |
| S1PP26X4 | candidate | 38 | +49.5R (pf 1.78) | +3.3R (pf 1.09) | — | 12R | — | bougies 2 h, score 20, sweep×0.5, squeeze×0.5, reversion, divergence×1.5; objectif unique; sortie après 1 j; ventes si tendance ≤ −0.3; pas d'Asie |
| S37Z4D2 | candidate | 38 | +49.1R (pf 1.76) | +3.8R (pf 1.10) | — | 13R | — | bougies 2 h, score 20, sweep×0.5, squeeze×0.5, momentum, divergence×1.5; objectif unique; sortie après 1 j; ventes si tendance ≤ −0; pas d'Asie |
| SB3WBUP | candidate | 41 | +46.7R (pf 1.68) | +1.0R (pf 1.02) | — | 16R | — | bougies 2 h, score 20, sweep×0.5, squeeze×0.5, reversion, divergence×1.5; objectif unique; sortie après 1 j; pas d'Asie |
| S12BG7TB | candidate | 38 | +46.6R (pf 1.72) | +1.3R (pf 1.03) | — | 13R | — | bougies 2 h, score 20, sweep×0.5, squeeze×0.5, momentum, divergence×1.5; objectif unique; sortie après 1 j; ventes si tendance ≤ −0.3; pas d'Asie |
| ST0TKGH | candidate | 37 | +46.6R (pf 1.75) | +3.2R (pf 1.08) | — | 13R | — | bougies 2 h, score 20, sweep×0.5, squeeze×0.5, momentum, reversion, divergence×1.5; objectif unique; sortie après 1 j; pas d'Asie |
| S1D3N1RT | candidate | 52 | +47.0R (pf 1.68) | +1.8R (pf 1.06) | — | 11R | — | bougies 2 h, score 10, sweep×0.5, squeeze×0.5, divergence×1.5; objectif unique; sortie après 8 h; ventes si tendance ≤ −0.7; pas d'Asie |
