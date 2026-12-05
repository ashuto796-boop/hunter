# Labo AURUM : nuit 45

Mis à jour le 2026-12-05 20:31 UTC. Données : or du 2021-11-12 au 2026-12-04 (bougies de 15 min, écart réel et financement compris).

Cette nuit : 1810 nouvelles règles essayées. Depuis le début : 57276. Qualifiées aujourd'hui : 2072. Confirmées : 0.

Méthode : classement sur 2021-2024 seulement ; champion = la confirmée la plus robuste (le moins bon de ses deux périodes, moins un quart de son pire repli par an), qui garde son titre tant qu'elle reste confirmée sauf si une autre fait 10 % mieux ; qualifiée si 2025 → jour de découverte gagne aussi (facteur de profit ≥ 1,1, pire repli ≤ 25R) ; confirmée après au moins 30 jours et 3 trades gagnants sur des prix qui n'existaient pas quand elle a été trouvée, et un écart de prix 50 % plus large encore gagnant ; retirée si elle perd 3R sur ces 30 jours, ou 6R à tout moment.

## Champion

Aucun pour l'instant : une règle doit d'abord tenir au moins 30 jours en direct.

## En route vers la confirmation

Les stratégies qualifiées qui ont le plus de jours sur des prix nouveaux et y gagnent : la première à atteindre 30 jours, 3 trades et un gain devient candidate au titre de champion.

791 stratégies ont au moins 10 jours de prix nouveaux et y gagnent.

308 ont déjà leurs 3 trades gagnants sur les prix nouveaux : il ne leur manque que les jours.

| Règle | Jours en direct | Trades en direct | Résultat en direct | Confirmable le | Réglages |
|---|---|---|---|---|---|
| S1OSGCYL | 19 / 30 | 4 / 3 | +1.8R | 15/12/2026 | bougies 30 min, score 25, sweep, pullback, squeeze×0.5, momentum×0.5, reversion×0.5, divergence; 33 % à 1R puis stop à l'entrée, suivi 2.5 ATR; sortie après 2 h; ventes si tendance ≤ −0.5; pas d'Asie; évite RANGE |
| SDAGICA | 19 / 30 | 3 / 3 | +4.3R | 15/12/2026 | bougies 30 min, score 5, sweep×0.5, pullback×0.5, squeeze×0.5, momentum, reversion, divergence; objectif unique, suivi 2.5 ATR; sortie après 1 j; ventes si tendance ≤ −0.5; pas d'Asie; évite RANGE |
| SFJPSVX | 19 / 30 | 3 / 3 | +3.3R | 15/12/2026 | bougies 2 h, score 50, sweep, pullback×0.5, london×0.5, squeeze, momentum×1.5, reversion×0.5; objectif unique; sortie après 1 j; ventes si tendance ≤ −0.5; évite VOLATILE |
| SWWMWI8 | 19 / 30 | 6 / 3 | +3.1R | 15/12/2026 | bougies 2 h, score 10, sweep×1.5, pullback×1.5, squeeze, momentum×0.5, reversion×0.5; objectif unique; sortie après 8 h; balayages en killzone |
| SJ4Y0EC | 19 / 30 | 6 / 3 | +3.1R | 15/12/2026 | bougies 2 h, score 25, sweep, pullback, london×0.5, squeeze, reversion×1.5, divergence; objectif unique; sortie après 8 h; ventes si tendance ≤ −0.3 |
| S1WQ1WHQ | 19 / 30 | 6 / 3 | +3.1R | 15/12/2026 | bougies 2 h, score 25, sweep, pullback, london×0.5, squeeze, momentum, reversion×1.5, divergence; objectif unique; sortie après 8 h; ventes si tendance ≤ −0.3 |
| S1RBIQMV | 19 / 30 | 3 / 3 | +4.3R | 15/12/2026 | bougies 30 min, score 5, sweep×0.5, pullback×0.5, squeeze×0.5, momentum, reversion, divergence; objectif unique, suivi 2.5 ATR; sortie après 5 j; ventes si tendance ≤ −0.5; pas d'Asie; évite RANGE |
| SRAPGKH | 19 / 30 | 3 / 3 | +4.3R | 15/12/2026 | bougies 30 min, score 5, sweep×0.5, pullback×0.5, squeeze×0.5, momentum, reversion, divergence; objectif unique, suivi 2.5 ATR; sortie après 3 j; pas d'Asie; évite RANGE |
| SA7YQVW | 19 / 30 | 4 / 3 | +5.0R | 15/12/2026 | bougies 30 min, score 5, sweep×0.5, pullback×0.5, squeeze×0.5, momentum, reversion, divergence; objectif unique, suivi 2.5 ATR; sortie après 8 h; ventes si tendance ≤ −0.5; pas d'Asie; évite RANGE |
| SQM1Z4T | 19 / 30 | 3 / 3 | +4.5R | 15/12/2026 | bougies 30 min, score 5, sweep×0.5, pullback×0.5, squeeze×0.5, momentum, reversion, divergence; objectif unique, suivi 2.5 ATR; sortie après 1 j; ventes si tendance ≤ −0.5; pas d'Asie; évite RANGE |

## Références (stratégies déjà connues du bot)

| Règle | Statut | Trades/an | 2021-2024 | 2025 → découverte | En direct | Pire repli | Écart ×1,5 | Réglages |
|---|---|---|---|---|---|---|---|---|
| S1R706H8 (AURUM 2 h) | qualifiée | 72 | +14.0R (pf 1.16) | +19.5R (pf 1.46) | +3.3R sur 23 j | 12R | +31.3R | bougies 2 h, score 30, sweep, squeeze, momentum, divergence; objectif unique; sortie après 8 h; ventes si tendance ≤ −0.5 |
| S1V6IMAA (AURUM 30 min) | rejetée | 332 | -3.9R (pf 0.99) | +19.5R (pf 1.05) | +4.9R sur 23 j | 55R | -27.4R | bougies 30 min, score 20, sweep, pullback, london, squeeze, momentum, reversion, divergence; objectif unique; sortie après 8 h; ventes si tendance ≤ −0.3 |

## Qualifiées, moins d'un trade par jour

| Règle | Statut | Trades/an | 2021-2024 | 2025 → découverte | En direct | Pire repli | Écart ×1,5 | Réglages |
|---|---|---|---|---|---|---|---|---|
| SZT46LB | qualifiée | 38 | +39.1R (pf 1.55) | +43.2R (pf 2.11) | — | 10R | +77.1R | bougies 2 h, score 10, sweep, squeeze, reversion×0.5, divergence×0.5; objectif unique; sortie après 5 j; balayages en killzone |
| S1B9RQS0 | qualifiée | 41 | +24.4R (pf 1.29) | +41.3R (pf 2.04) | +1.8R sur 16 j | 12R | +62.2R | bougies 2 h, score 10, sweep, london, squeeze, reversion×0.5, divergence×0.5; objectif unique; sortie après 3 j; ventes si tendance ≤ −0.3; balayages en killzone |
| S17RFHH | qualifiée | 37 | +35.4R (pf 1.48) | +42.4R (pf 2.22) | — | 11R | +72.4R | bougies 2 h, score 15, sweep, london×0.5, squeeze, reversion×0.5, divergence×0.5; objectif unique; sortie après 5 j; ventes si tendance ≤ −0; pas d'Asie; balayages en killzone |
| S8PX6VQ | qualifiée | 39 | +29.0R (pf 1.35) | +37.0R (pf 2.04) | +4.3R sur 17 j | 11R | +64.9R | bougies 2 h, score 10, sweep, london, squeeze, reversion×0.5, divergence×0.5; objectif unique; sortie après 3 j; ventes si tendance ≤ −0.3; pas d'Asie; balayages en killzone |
| SKGUY3N | qualifiée | 39 | +29.0R (pf 1.35) | +37.0R (pf 2.04) | +4.3R sur 17 j | 11R | +64.9R | bougies 2 h, score 10, sweep, london×0.5, squeeze, reversion×0.5, divergence×0.5; objectif unique; sortie après 3 j; ventes si tendance ≤ −0.3; pas d'Asie; balayages en killzone |
| SQYCFA4 | qualifiée | 39 | +37.2R (pf 1.47) | +41.2R (pf 2.15) | — | 9R | +73.1R | bougies 2 h, score 5, sweep, london, squeeze, reversion×0.5, divergence×0.5; objectif unique; sortie après 3 j; ventes si tendance ≤ −0; pas d'Asie; balayages en killzone |
| SDUGG2R | qualifiée | 39 | +37.2R (pf 1.47) | +41.2R (pf 2.15) | — | 9R | +73.0R | bougies 2 h, score 5, sweep, london×0.5, squeeze, reversion×0.5, divergence×0.5; objectif unique; sortie après 3 j; ventes si tendance ≤ −0; pas d'Asie; balayages en killzone |
| SUH6U1S | qualifiée | 39 | +36.2R (pf 1.45) | +41.2R (pf 2.15) | — | 10R | +72.0R | bougies 2 h, score 5, sweep, london, squeeze, reversion×0.5, divergence×0.5; objectif unique; sortie après 3 j; ventes si tendance ≤ −0; pas d'Asie; balayages en killzone |
| S1BJ70QF | qualifiée | 39 | +36.2R (pf 1.45) | +41.2R (pf 2.15) | — | 10R | +72.0R | bougies 2 h, score 5, sweep, london×0.5, squeeze, reversion×0.5, divergence×0.5; objectif unique; sortie après 3 j; ventes si tendance ≤ −0; pas d'Asie; balayages en killzone |
| S14799YG | qualifiée | 34 | +27.6R (pf 1.42) | +38.7R (pf 2.12) | +1.8R sur 17 j | 9R | +63.1R | bougies 2 h, score 10, sweep, squeeze, reversion×0.5; objectif unique; sortie après 3 j; ventes si tendance ≤ −0.3; balayages en killzone |

## Qualifiées, 1 à 3 trades par jour

Aucune pour l'instant.

## Qualifiées, 3 trades par jour ou plus

Aucune pour l'instant.

## Meilleures sur 2021-2024 (pas encore validées)

| Règle | Statut | Trades/an | 2021-2024 | 2025 → découverte | En direct | Pire repli | Écart ×1,5 | Réglages |
|---|---|---|---|---|---|---|---|---|
| S1D3N1RT | candidate | 52 | +47.0R (pf 1.68) | +1.8R (pf 1.06) | — | 11R | — | bougies 2 h, score 10, sweep×0.5, squeeze×0.5, divergence×1.5; objectif unique; sortie après 8 h; ventes si tendance ≤ −0.7; pas d'Asie |
| SVV8J8G | candidate | 53 | +47.1R (pf 1.68) | +1.9R (pf 1.06) | — | 11R | — | bougies 2 h, score 10, sweep×0.5, squeeze×0.5, momentum×0.5, divergence×1.5; objectif unique; sortie après 8 h; ventes si tendance ≤ −0.7; pas d'Asie |
| SHZGZKC | candidate | 52 | +46.9R (pf 1.69) | +1.8R (pf 1.06) | — | 11R | — | bougies 2 h, score 10, sweep×0.5, squeeze, divergence; objectif unique; sortie après 8 h; ventes si tendance ≤ −0.7; pas d'Asie |
| SWNI0H5 | candidate | 64 | +48.7R (pf 1.61) | +3.7R (pf 1.09) | — | 12R | — | bougies 2 h, score 5, sweep, squeeze, momentum×1.5, reversion×0.5, divergence×0.5; objectif unique; sortie après 8 h; ventes si tendance ≤ −0; pas d'Asie |
| S12GGGN6 | candidate | 50 | +46.6R (pf 1.69) | +2.6R (pf 1.08) | — | 8R | — | bougies 2 h, score 10, sweep×0.5, squeeze×0.5, reversion, divergence×1.5; objectif unique; sortie après 8 h; ventes si tendance ≤ −0.7; pas d'Asie; évite VOLATILE |
| S10LW7FQ | candidate | 51 | +46.4R (pf 1.68) | +2.7R (pf 1.09) | — | 8R | — | bougies 2 h, score 10, sweep×0.5, squeeze, momentum×0.5, reversion×0.5, divergence×1.5; objectif unique; sortie après 8 h; ventes si tendance ≤ −0.7; pas d'Asie; évite VOLATILE |
| S1TYJF5X | candidate | 50 | +46.0R (pf 1.67) | +2.6R (pf 1.08) | — | 8R | — | bougies 2 h, score 10, sweep×0.5, squeeze×1.5, reversion, divergence×1.5; objectif unique; sortie après 8 h; ventes si tendance ≤ −0.7; pas d'Asie; évite VOLATILE |
| SJ1GLFM | candidate | 51 | +45.8R (pf 1.67) | +2.7R (pf 1.09) | — | 9R | — | bougies 2 h, score 10, sweep×0.5, squeeze×1.5, momentum×0.5, reversion×0.5, divergence×1.5; objectif unique; sortie après 8 h; ventes si tendance ≤ −0.7; pas d'Asie; évite VOLATILE |
| SAO1U9J | candidate | 64 | +46.9R (pf 1.56) | +3.7R (pf 1.09) | — | 13R | — | bougies 2 h, score 5, sweep×0.5, squeeze, reversion×0.5, divergence; objectif unique; sortie après 8 h; ventes si tendance ≤ −0; pas d'Asie |
| S179JDUI | candidate | 53 | +45.5R (pf 1.65) | +3.1R (pf 1.09) | — | 12R | — | bougies 2 h, score 5, sweep, squeeze, divergence×0.5; objectif unique; sortie après 8 h; ventes si tendance ≤ −0.7; pas d'Asie |
