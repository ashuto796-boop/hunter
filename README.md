# Memecoin Hunter - Market Terminal

Professional-grade memecoin trading terminal built with React + TypeScript + Tailwind CSS + Lightweight Charts.

## Features

✨ **Interactive Components**
- Click any ticker to see detailed coin modal
- Click any signal to view signal details
- Click any alert to see full context

📊 **TradingView-style Candlestick Chart**
- Real candlesticks (green for up, red for down)
- Responsive and performant
- Tooltip with OHLCV data

🎨 **Dark Theme Terminal UI**
- Wall Street aesthetic
- Smooth transitions and hover effects
- Fully responsive design

📱 **3 Main Pages**
- Market Dashboard (7 interactive panels)
- Portfolio Tracking (P&L monitoring)
- Alerts & Signals (Real-time notifications)

## EuroMillions Quantum Analytics

Application d'analyse statistique EuroMillions (FastAPI + React) dans [`euromillions/`](euromillions/README.md) :
import et contrôle de l'historique, statistiques et tests corrigés, générateur de grilles, optimisation de
portefeuilles (recuit simulé, tabou, génétique, OR-Tools), Monte-Carlo, calcul exact des probabilités de
portefeuille, budget, jackpot, laboratoire IA, mode recherche et audit mathématique. Démarrage :
`cd euromillions && docker compose up -d --build` puis http://localhost:8080.

Rappel : chaque grille a la même probabilité de gagner le jackpot (1 sur 139 838 160) ; l'outil ne prédit rien.

## AURUM — IA de trading Or (mobile)

Application mobile (PWA) dédiée à l'or : une IA autonome qui analyse XAU/USD et trade seule sur un compte de démonstration alimenté par les prix réels.

URL : https://ashuto796-boop.github.io/hunter/gold/ (sur téléphone : « Ajouter à l'écran d'accueil »)

- **Données** : contrat perpétuel or `XAUUSDT` de Binance Futures (public, sans clé), repli sur `PAXGUSDT`, puis marché simulé si aucun flux n'est joignable.
- **Cerveau** : 7 stratégies spécialistes (balayage de liquidité + cassure de structure, repli de tendance, ouverture de Londres, squeeze, momentum, retour à la moyenne, divergence RSI), pondérées selon le régime de marché, le biais H1/H4, la session et leurs propres résultats dans chaque régime (mémoire contextuelle bayésienne).
- **Radar intermarché** : l'argent (`XAGUSDT`) et le dollar (via `EURUSDT`) en H1 confirment ou freinent chaque décision (±8 % de confiance).
- **Mémoire du trader** : chaque signal de chaque spécialiste, tradé ou non, devient un trade fantôme suivi jusqu'à son stop ou son objectif ; ces leçons (pondérées 0,3 trade réel, les plus récentes comptant plus) ajustent les poids. Le « déjà vu » (situations passées les plus proches) est affiché à titre indicatif : testé sur 6 mois de PAXG réel, il n'améliorait pas les décisions, il ne les influence donc pas.
- **Monte-Carlo** (Labo) : 2 000 futurs de 30 jours tirés des trades simulés (médiane, fourchette 5-95 %, chance de finir positif, risque d'un creux de −10 %).
- **Mode Auto** : l'IA compare plusieurs seuils de confiance sur 70 % de l'historique et vérifie son choix sur les 30 % restants (validation hors échantillon affichée dans le Labo).
- **Risque** : sizing au % du capital, stop structurel, TP partiel à 1R + break-even, stop suiveur, limite de perte journalière, quota de trades, pause après 2 pertes, pas d'entrée autour des news US / FOMC / NFP ni avant le week-end.
- **Labo de nuit** (`backtest/lab.ts`, `.github/workflows/aurum-lab.yml`) : chaque nuit, les nouveaux jours de vrais prix de l'or sont ajoutés à l'historique, puis 24 recherches en parallèle essaient pendant 40 minutes de nouvelles stratégies (moitié au hasard, moitié en affinant les meilleures), toutes jouées comme sur le serveur (ré-entraînement, écart de prix, financement). Contre la chance : classement sur 2021-2024 seulement ; « qualifiée » si 2025 jusqu'au jour de la découverte gagne aussi (facteur de profit ≥ 1,1, pire repli ≤ 25R) ; « confirmée » après au moins 30 jours gagnants qui n'existaient pas quand elle a été trouvée, avec un écart de prix 50 % plus large encore gagnant. Le classement et un rapport en français sont sur la branche `aurum-lab` (`lab.md`, `lab.json`, `champion.json`). Le labo ne change jamais le bot tout seul : son champion est une proposition. Une seconde piste cherche chaque nuit des règles de scalping maison (`backtest/scalplab.ts`) sur 4 ans d'or minute par minute (branche `aurum-scalp-data`, mise à jour chaque nuit) : méthodes tirées de l'étude des données (`backtest/edge_m1.ts`) et scalps dans le sens de l'IA 2 h (`backtest/scalp_ai.ts`), mêmes contrôles contre la chance ; résultats dans `scalp.md` sur `aurum-lab`. Depuis le 8 décembre, le labo des stratégies essaie aussi des bougies de 5 min (construites à partir de l'historique 1 min, environ 4 ans, entraînement sur 30 ou 60 jours), avec les mêmes contrôles : le propriétaire veut beaucoup de trades par jour, et seule une stratégie 5 min validée peut les donner honnêtement (la stratégie AURUM 5 min du bot démo, rejouée ainsi sur 4 ans, fait 10,8 trades par jour mais −1 228R avant 2025 et −515R depuis). Parmi les méthodes essayées chaque nuit : le triple écran d'Alexander Elder ramené à l'or intraday (direction en 4 h ou 1 jour, repli en 30 min ou 1 h, entrée sur cassure en 15, 5 ou 1 min ; `elderSignal` dans `src/gold/engine/scalprule.ts`). Seul, sans filtre, il perd dans les 432 réglages testés sur 4 ans ; le labo cherche s'il gagne avec des filtres d'heure, de volatilité et d'écart.
- **Scalp piloté par le labo (second compte démo)** (`server/ladder.ts`, `src/gold/engine/scalprule.ts`) : à chaque passage, le serveur lit le classement du labo de scalping (`aurum-lab/scalp.json`), prend son champion ou, à défaut, la règle qualifiée la plus robuste (même calcul que pour le bot démo), et la rejoue sur la dernière semaine de vrais prix minute (écart 0,60 $). Mêmes signaux, filtres et sorties que le labo (vérifié trade par trade) ; chaque trade est dimensionné pour perdre 5 € au plus (5,40 $). Quand le labo change de règle, la position en cours est soldée au dernier prix. Compte fictif de 10 000 $ séparé, aucun ordre réel. (Avant le 18 novembre, ce compte suivait les règles 1 minute du propriétaire, puis une échelle de 10 positions : elles gagnaient souvent mais perdaient au total sur 4 ans, aucun filtre ne les rendait gagnantes.)
- **Comité de 6 agents, en ombre** (`server/agents.ts`, depuis le 20 novembre, à l'essai un mois) : sur chaque nouveau trade des deux comptes démo, cinq agents Claude donnent un avis (graphiques en 1 jour, 4 h, 1 h et 15 min ; actualités ; annonces économiques ; intermarché argent et euro-dollar ; risque), chacun sur ses seules données à l'heure de l'entrée, puis un chef dit s'il aurait gardé le trade. Ils ne bloquent rien : l'avis est gardé dans `state.json` (`agents`) avec le résultat du trade une fois fermé, et l'app (Démo › Détails) compare les trades que le chef aurait gardés et ceux qu'il aurait refusés. Actif seulement avec le secret `ANTHROPIC_API_KEY` ; quelques centimes par trade, trois trades jugés au plus par passage.
- **Stratégie du bot démo (serveur)** : depuis le 4 décembre, à la demande du propriétaire, le bot démo est revenu sur la stratégie AURUM 5 min (environ 10 trades par jour, sans limite de trades ni de perte par jour), réglée dans `server/config.json` avec `"followLab": false` ; elle perdait d'après les tests. Il surveille toujours le labo pour l'alerte du champion, et `"followLab": true` le refait suivre le labo. Du 19 novembre au 4 décembre, le serveur suivait le labo de nuit (`server/labstrategy.ts`) : à chaque passage il lit `aurum-lab/lab.json` et joue son champion ou, à défaut, la stratégie qualifiée la plus robuste (le moins bon de ses deux périodes, avant 2025 et 2025 jusqu'à sa découverte, en R par an, moins un quart de son pire repli par an : elle doit être bonne dans les deux), avec exactement les bougies, le seuil, la durée d'apprentissage, le nombre de trades par jour et les règles que le labo a mesurés. Il ne change que pour une stratégie nettement meilleure (+10 % par an) ou si la sienne n'est plus qualifiée ; si le labo est illisible, rien ne change. Au changement de bougies, le compte continue (solde, journal) et une position ouverte est fermée au dernier prix. Toutes les stratégies du labo sont réservées au compte démo : le compte réel ne prend aucune nouvelle entrée.
- **Stratégie** : AURUM 5 min (`src/gold/engine/strategy.ts`, `AURUM_5M`), choisie pour viser une dizaine de trades par jour : bougies de 5 min, les 7 spécialistes, score 5, moitié prise à 1R avec stop ramené à l'entrée, chaque trade fermé au bout d'une heure au plus, pause de 15 min après deux pertes de suite, 12 trades par jour au plus. Elle ne peut pas être testée sur les 5 ans de données (gardées en bougies de 15 min) ; sur celles-ci, toutes les règles à 3 trades par jour ou plus perdaient beaucoup. Elle tourne donc sur compte démo seulement : un compte réel ne reçoit aucune nouvelle entrée. Le serveur la mesure sur les 30 derniers jours de vrais prix à chaque entraînement. `AURUM_30M` (≈ 1,3 trade par jour) et `AURUM_2H` (autorisée pour l'argent réel) restent prêtes.
- **Entraînement** : au démarrage l'IA rejoue 30 à 180 jours d'historique bougie par bougie (walk-forward, spread inclus) ; à la réouverture elle rejoue les bougies manquées comme un serveur 24/7.

### Serveur 24/7

L'IA tourne aussi sans téléphone : le workflow `.github/workflows/aurum-server.yml` lance `server/main.ts` toutes les 15 minutes sur GitHub Actions. Chaque passage rejoue toutes les bougies clôturées depuis le précédent avec exactement le même moteur que l'app (même résultat qu'un bot jamais arrêté, même si GitHub décale un passage), se ré-entraîne une fois par jour, puis publie `state.json` sur la branche `aurum-data`. L'app lit ce fichier : elle affiche le compte, les trades et les décisions du serveur, et reprend la main toute seule si le serveur ne publie plus.

- **Prix** : les serveurs GitHub sont aux États-Unis, où Binance Futures est bloqué ; le serveur utilise donc PAXG/USDT (1 PAXG = 1 once d'or) via `data-api.binance.vision`, l'API publique de données de marché de Binance, et le dollar (EUR/USDT) pour le radar.
- **Réglages** : `server/config.json` (capital, risque, mode, unité de temps, spread, limites, `retrainHours`).
- **Notifications push (optionnel)** : ajouter le secret de dépôt `NTFY_TOPIC` (app ntfy, gratuite) ou `TELEGRAM_TOKEN` + `TELEGRAM_CHAT_ID` : chaque entrée, chaque sortie, et un bilan du jour après la clôture de New York.
- **Vrai or** : le serveur choisit seul la meilleure source joignable : contrat XAU/USDT de Binance, sinon celui de Bitget (accessible depuis les serveurs GitHub, argent XAG inclus pour le radar), sinon PAXG. Il passe à une meilleure source seulement sans position ouverte, en gardant le même compte.
- **Revue de presse** : à chaque passage, le serveur collecte les titres sur l'or de Google Actualités (anglais et français : Reuters, Bloomberg, Kitco, Les Échos…) et d'Investing.com, écarte les hors-sujet, note chacun (lexique de mots-clés, ou Claude toutes les 3 heures avec la clé ANTHROPIC_API_KEY, réglable par `pressHours`) et en tire une humeur de la presse. Elle ajuste la confiance de ±5 % au plus, uniquement avec l'humeur déjà connue à chaque bougie ; une info majeure ou une rafale d'articles suspend les nouvelles entrées 45 min. Écran Live (Radar médias) et Cerveau (Revue de presse).
- **Carnet du soir (optionnel)** : avec le secret `ANTHROPIC_API_KEY`, le serveur demande chaque soir après la clôture de New York à Claude (`server/analyst.ts`) un compte rendu de la séance écrit à partir des seules données du serveur (marché, trades, raisons, annonces à venir). Il s'affiche dans l'app et part en notification ; c'est un commentaire, il ne prend aucune décision.
- **Fichiers publiés** sur `aurum-data` : `state.json` (lu par l'app), `stamp.json` (sondé chaque minute par l'app, quelques octets) et `memory.json` (la mémoire complète).
- **Repartir de zéro** : supprimer la branche `aurum-data`.
- **Argent réel (Capital.com, optionnel)** : `server/live.ts` copie les trades de l'IA sur un compte Capital.com (compte démo d'abord) via `server/broker/capital.ts`, écrit d'après la documentation officielle de l'API. Chaque entrée est envoyée juste après la bougie qui l'a décidée, dimensionnée sur le compte réel (`broker.riskPct` % de la valeur du compte, converti dans sa devise, arrondi au pas de taille de Capital.com) ; stop et objectif sont posés chez Capital.com et tiennent entre deux passages. Avec la stratégie AURUM 2 h il n'y a qu'un objectif, donc une seule position par trade. À chaque passage, le stop réel suit celui de l'IA (seulement resserré), et tout ce que l'IA ne tient plus est fermé ; une position fermée par Capital.com (stop ou objectif) est repérée et notée. Capital.com n'a pas d'étiquettes de position : le bot retient les numéros des positions qu'il a ouvertes (dans l'état chiffré) et ne touche jamais aux positions ouvertes à la main. Garde-fous : perte du jour (`maxDailyLossPct`), perte totale (`maxDrawdownPct`, ferme tout jusqu'à `reset`), plafond de risque par trade (`maxRiskPct`), part de marge utilisée (`marginUse`) ; `allowMinSize` autorise la plus petite taille permise sur un petit compte tant que son risque reste sous `maxRiskPct`, signal trop vieux, prix du courtier trop loin de celui de l'IA, compte trop petit, marge, serveur trop lent (compte réel). Secrets : `CAPITAL_API_KEY`, `CAPITAL_IDENTIFIER` (e-mail de connexion), `CAPITAL_PASSWORD` (mot de passe de la clé API), `CAPITAL_ENV` (`demo` par défaut, `live` pour l'argent réel, qui exige aussi la phrase `liveConfirm` de `src/gold/engine/live.ts` dans `server/config.json`) et `AURUM_PASSPHRASE` : les données du compte sont chiffrées (AES-GCM) avant publication, rien n'est écrit dans les journaux publics, et l'app les ouvre avec le même code (onglet Réel). Le marché utilisé est `broker.epic` (`GOLD` par défaut).
- **Sur une machine à soi** (VPS, Raspberry Pi…) : `npm run server:loop` tourne en continu et sert l'état sur `http://<machine>:8787/state.json` (à placer derrière HTTPS pour l'app).

Code : `src/gold/` (moteur dans `src/gold/engine/`). GitHub Pages sert la branche `main` telle quelle : après une modification, lancer `npm run build:gold` et committer le dossier `gold/` généré (`npm run dev:gold` pour développer).

## Tremplin — idées de SaaS, prompt Claude et plan de lancement

Application web (PWA) : un sondage sur ta situation, puis trois idées de SaaS adaptées, le prompt complet pour les construire avec Claude et un plan d'action des 30 premiers jours.

URL : https://ashuto796-boop.github.io/hunter/saas/

- **Sondage** : 10 questions (prénom, temps disponible, niveau technique, domaines d'expérience, cible, objectif, délai, budget, réseau, problème vécu).
- **Idées** : catalogue de 36 idées pour le marché français, chacune avec sa tendance (« pourquoi maintenant »), son MVP, son prix et ses canaux d'acquisition. Un score de compatibilité classe les idées selon le profil et évite trois variantes du même thème. « Proposer 3 autres idées » continue dans le classement.
- **Mode Claude (optionnel)** : avec sa propre clé API Anthropic (Réglages), les idées sont inventées sur mesure par Claude (sortie structurée). La clé reste dans le navigateur et part directement vers api.anthropic.com ; en cas d'erreur, l'app retombe sur le catalogue.
- **Prompt Claude** : contexte produit, périmètre de la v1, stack adaptée au niveau technique (Next.js, Supabase, Stripe, Vercel), règles de travail et première tâche ; plus un prompt pour la page d'attente.
- **Plan 30 jours** : 4 semaines (valider, construire, premiers utilisateurs, premiers clients) dont les volumes s'adaptent au temps disponible, tâches à cocher, et 4 messages de prospection prêts à envoyer. Export Markdown.
- **Données** : pas de compte ni de serveur, tout est enregistré dans le navigateur (export JSON dans les Réglages).

Code : `src/saas/` (catalogue dans `src/saas/data/catalog.ts`, logique dans `src/saas/engine/`). Comme pour AURUM : après une modification, lancer `npm run build:saas` et committer le dossier `saas/` généré (`npm run dev:saas` pour développer).

## Local Development

```bash
npm install
npm run dev
# Open http://localhost:5173
```

## Build & Deploy

```bash
npm run build
# GitHub Actions will auto-deploy to GitHub Pages
```

## Tech Stack

- **React 18** + **TypeScript**
- **Tailwind CSS** for styling
- **Lightweight Charts** for professional charting
- **Zustand** for state management
- **Vite** for build tool

## Deployment

Auto-deploys to GitHub Pages on every push to `main`.

URL: https://ashuto796-boop.github.io/hunter/

## Vitrine — boutique Shopify tenue par 10 agents IA

Application mobile (PWA) + équipe de 10 agents qui travaillent chaque matin sur GitHub Actions pour une boutique de dropshipping Shopify.

URL : https://ashuto796-boop.github.io/hunter/ecom/

- **L'équipe** (`src/ecom/shared/roster.ts`, dans l'ordre de passage) : Camille (finances), Inès (service client & logistique), Hugo (juriste & conformité), Yanis (chasseur de produits, recherche web), Léa (fournisseurs, recherche web), Maxime (fiches produits, brouillons Shopify), Sofia (publicité TikTok / Meta), Nathan (vidéos de la semaine), Clara (e-mails, SEO), Adam (directeur : brief du jour et 3 actions pour le propriétaire). Chacun lit les rapports des précédents.
- **Chiffres** : calculés par le code (`src/ecom/shared/finance.ts`), jamais par le modèle : CA, coût produits, frais de paiement, pub, charges de micro-entreprise, bénéfice net, ROAS minimum, ventes par jour nécessaires pour l'objectif.
- **Garde-fous** : les agents ne créent que des produits en **brouillon** ; ils ne publient, ne paient, ne lancent de pub et ne contactent aucun client. Aucune donnée client (nom, e-mail, adresse) n'est lue. Les textes du web sont traités comme des données. L'état est chiffré (AES-GCM, `ECOM_PASSPHRASE`) avant d'être publié sur la branche `ecom-data` ; les journaux publics n'affichent que des comptes.
- **Secrets du dépôt** : `ECOM_PASSPHRASE` (obligatoire), `ANTHROPIC_API_KEY`, `SHOPIFY_STORE` (`ma-boutique.myshopify.com`) et `SHOPIFY_TOKEN` ou `SHOPIFY_CLIENT_ID` + `SHOPIFY_CLIENT_SECRET` (app du Dev Dashboard Shopify, droits `read_products`, `write_products`, `read_orders`, `read_legal_policies`). Sans Claude, seuls les calculs tournent ; sans Shopify, la recherche et les textes tournent quand même.
- **Réglages** : `server/ecom/config.json` (objectif, budget, niche, consignes, pub dépensée ce mois, frais, charges, TVA, cadence `everyHours` par agent, modèle).
- **Lancer à la main** : Actions › « Boutique : les 10 agents » › Run workflow (option « force » pour tous). En local : `ECOM_PASSPHRASE=... npm run agents`.
- **Repartir de zéro** : supprimer la branche `ecom-data`.

Code : `server/ecom/` (agents, Shopify, Claude) et `src/ecom/` (app). Après une modification de l'app : `npm run build:ecom` et committer le dossier `ecom/`.
