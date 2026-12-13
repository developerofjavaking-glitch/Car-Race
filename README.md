<div align="center">

<img src="assets/banner.svg" alt="Apex Highway Animated Banner" width="100%" />

<br />

<h3>High-speed top-down arcade highway racer with a full-screen interactive lobby, 8 selectable player supercars, 22 traffic vehicles &amp; road hazards, four dynamic biomes, live cockpit HUD, weather cycles, daily missions, and customizable garage finishes.</h3>

</div>

---

## Live Gameplay Preview

<div align="center">
  <img src="assets/gameplay.gif" alt="Apex Highway Gameplay Preview" width="640" />
</div>

---

## Features

- **Interactive Arcade Lobby** — Full-viewport living lobby featuring your selected supercar with idle suspension bob, exhaust drift, glowing headlights, swipe/arrow car switching, **Last Run** recap card, and a skippable `3 · 2 · 1 · GO!` race launch countdown.
- **Progression, Daily Rewards & Missions** — Earn racer **XP** to level up (`100 × level^1.3`), claim a **7-day streak Daily Reward** (`50` up to `400` Star Coins), complete **3 Daily Missions** in the Missions modal, and track top personal scores on the local **Top Runs** leaderboard.
- **Full-Viewport Multi-Biome Map** — Drive seamlessly across four evolving 4-lane highway environments every `500 m` with procedural asphalt grain, steel guardrails, racing rumble curbs, and roadside scenery.
- **Balanced Cockpit HUD** — Safe-area-aware corner layout keeps the 4-lane highway clear while showing your **Score Card**, live **Speed Bar & km/h gauge**, **Biome & Level Progress**, **Weather Indicator**, active **Power-Up chips**, and **Sound Bar** (mute toggle + real-time volume slider).
- **8 Selectable Player Cars & 22 Traffic Vehicles** — Includes the original `Apex Hypercar` plus 7 custom vector SVG player machines (`Apex GT-R`, `Valkyrie LMP`, `Viper Muscle V8`, `Volt Cyber-X`, `Apex Formula X`, `Solstice GT-S`, `Kuro Drift Spec`), 17 paint finishes (7 free classic wraps + 10 unlockable `1K` premium metallic wraps in the Shop), chamfered hitboxes, and lane-safe spawning across all 8 classic traffic cars plus 14 redesigned & new highway obstacles.
- **Dynamic Weather & Day/Night Cycle** — Lobby road lighting adapts to your local time of day, while in-race transitions blend clear daylight, night driving with volumetric headlight beams and streetlamps, and rainstorms with wet asphalt reflections.
- **5 Power-Ups & Star Coins** — Collect <img src="public/star-coin.gif" width="18" height="18" alt="Star Coin" align="absmiddle" /> Star Coins (`+5` pts, `+10` with Double) and activate Shield, Magnet, Nitro, Double Points, and Slow-Mo pickups.
- **10 Animated Achievements & 3 Difficulties** — Custom transparent animated GIF award badges, audio preferences, haptics toggle, and persistent progress stored locally in `localStorage` across `Easy`, `Normal`, and `Hard` modes.

---

## Lobby & Cockpit Layout

| Surface | Element | Details |
| :--- | :--- | :--- |
| **Lobby Top-Left** | **Racer Badge & Daily Gift** | Racer level, XP progress bar, and 7-day Daily Reward calendar button with claim indicator |
| **Lobby Top-Right** | **Coins & Settings** | Total <img src="public/star-coin.gif" width="14" height="14" alt="Coin" align="absmiddle" /> Star Coins and Settings sheet (volume, difficulty, vibration feedback, progress reset) |
| **Lobby Center** | **Hero Showcase & Last Run** | Swipeable car showcase with live paint finish, headlights, Last Run comparison, and **PLAY** launch button |
| **Lobby Bottom Dock** | **Quick Navigation** | **Garage**, **Shop**, **Missions** (with claim-ready indicator), **Awards**, and **Top Runs** |
| **HUD Top-Left** | **Score Card & Chips** | Live race score, coins collected, distance (`m`), saved best, and active Power-Up countdown bars |
| **HUD Top-Right** | **Sound Bar, Pause & Telemetry** | Volume slider + mute, Pause button, `km/h` gauge, **Speed Bar**, **Biome & Level**, and Weather badge |

---

## Highway Biomes & Weather

| Distance Segment | Biome | Environment Highlights |
| :--- | :--- | :--- |
| `0 – 500 m` | **Sunburst Canyon** | Desert sandstone mesas, desert shrubs, red/white rumble curbs, and warm canyon asphalt |
| `500 – 1,000 m` | **Pacific Bridge** | Ocean causeway bridge with scrolling wave crests, coastal concrete shoulders, and sky-blue curbs |
| `1,000 – 1,500 m` | **Alpine Pass** | Mountain evergreen forest embankments, steel guardrails, and crisp alpine highway lanes |
| `1,500 – 2,000 m+` | **Midnight Metro** | Elevated urban expressway, illuminated rooftop blocks, glowing streetlamps, and headlight cones |

- **Day / Night Cycle**: Smooth cosine lighting transitions illuminate headlights and roadside lamps at night (and follow local sunrise/day/dusk/night in the lobby).
- **Rainstorms**: Appear dynamically from Level 3 onward, adding angled raindrops and wet highway specular reflections.

---

## Power-Ups & Achievements

### Power-Ups

| Icon | Power-Up | Duration | Effect |
| :---: | :--- | :--- | :--- |
| <img src="public/powerups/shield.gif" width="32" alt="Shield" /> | **Shield** | Until hit | Absorbs one collision, smashes the oncoming car, and grants brief ghost frames |
| <img src="public/powerups/magnet.gif" width="32" alt="Magnet" /> | **Magnet** | `9 s` | Pulls nearby Star Coins directly toward your hypercar |
| <img src="public/powerups/nitro.gif" width="32" alt="Nitro" /> | **Nitro** | `5 s` | Boosts top speed, triggers twin exhaust flames, and smashes traffic on impact |
| <img src="public/powerups/double.gif" width="32" alt="Double" /> | **Double** | `12 s` | Doubles Star Coin score rewards (`+10` pts per coin) |
| <img src="public/powerups/slow.gif" width="32" alt="Slow-Mo" /> | **Slow-Mo** | `7 s` | Slows highway traffic and road speed for tight lane weaving |

### Achievements

| Icon | Award | Requirement |
| :---: | :--- | :--- |
| <img src="public/awards/first.gif" width="28" alt="First Coin" /> | **First Coin** | Collect your first Star Coin |
| <img src="public/awards/c10.gif" width="28" alt="Coin Hunter" /> | **Coin Hunter** | Collect 10 coins in one race |
| <img src="public/awards/c30.gif" width="28" alt="Treasure Trove" /> | **Treasure Trove** | Collect 30 coins in one race |
| <img src="public/awards/s100.gif" width="28" alt="Rising Star" /> | **Rising Star** | Score 100 points in one race |
| <img src="public/awards/s300.gif" width="28" alt="Road Legend" /> | **Road Legend** | Score 300 points in one race |
| <img src="public/awards/d1000.gif" width="28" alt="Long Hauler" /> | **Long Hauler** | Drive 1,000 m in one race |
| <img src="public/awards/lvl5.gif" width="28" alt="Speed Demon" /> | **Speed Demon** | Reach Level 5 |
| <img src="public/awards/smash5.gif" width="28" alt="Wrecking Ball" /> | **Wrecking Ball** | Smash 5 cars using Nitro or Shield |
| <img src="public/awards/allpu.gif" width="28" alt="Collector" /> | **Collector** | Pick up all 5 power-up types |
| <img src="public/awards/rain.gif" width="28" alt="Rain Rider" /> | **Rain Rider** | Survive a rainstorm |

---

## Fleet & Assets

### Player Garage Fleet (8 Selectable Vehicles)

All player vehicles support 17 paint finishes — 7 free classic wraps (`Sunburst`, `Crimson`, `Lime`, `Ocean`, `Violet`, `Magenta`, `Stealth`) plus 10 unlockable `1,000`-coin premium metallic wraps (`Gold Rush`, `Emerald`, `Cyan Ice`, `Royal Blue`, `Plasma Pink`, `Obsidian`, `Pearl White`, `Bronze`, `Acid Mint`, `Ruby Fire`) — along with Nitro exhaust flames, lobby showcase animations, and persistent unlocks in `localStorage`.

| Sprite | Name | Class & Design |
| :---: | :--- | :--- |
| <img src="public/player_car.png" width="44" alt="Apex Hypercar" /> | **Apex Hypercar** | Original signature hypercar |
| <img src="public/vehicles/player-apex-gt.svg" width="44" alt="Apex GT-R" /> | **Apex GT-R** | Twin-turbo V12 hypercar with teardrop canopy, carbon engine louvers, and swan-neck wing |
| <img src="public/vehicles/player-lmp-proto.svg" width="44" alt="Valkyrie LMP" /> | **Valkyrie LMP** | Aero endurance prototype with closed fenders, shark-fin stabilizer, and full-width rear wing |
| <img src="public/vehicles/player-muscle-v8.svg" width="44" alt="Viper Muscle V8" /> | **Viper Muscle V8** | Supercharged street dragster with chrome blower scoop, dual racing stripes, and rear louvers |
| <img src="public/vehicles/player-volt-ev.svg" width="44" alt="Volt Cyber-X" /> | **Volt Cyber-X** | Electric laser-blade wedge with full-width lightbars, panoramic glass, and split active aero |
| <img src="public/vehicles/player-f1-apex.svg" width="44" alt="Apex Formula X" /> | **Apex Formula X** | Open-wheel grand prix racer with exposed carbon wishbones, halo cockpit, and DRS wing |
| <img src="public/vehicles/player-gullwing.svg" width="44" alt="Solstice GT-S" /> | **Solstice GT-S** | Mid-engine open-top track barchetta with twin roll hoops and exposed V10 spine |
| <img src="public/vehicles/player-drift-rx.svg" width="44" alt="Kuro Drift Spec" /> | **Kuro Drift Spec** | Widebody twin-rotor JDM street tuner with vented carbon hood and chassis-mounted GT wing |

### Highway Traffic Fleet (22 Obstacles) & Collectibles

| Sprite | Name | Role |
| :---: | :--- | :--- |
| <img src="public/obstacle1.png" width="40" alt="Crimson Coupe" /> | **Crimson Coupe** | Classic highway traffic obstacle |
| <img src="public/obstacle2.png" width="40" alt="Cobalt GT" /> | **Cobalt GT** | Classic highway traffic obstacle |
| <img src="public/obstacle3.png" width="40" alt="Emerald Tuner" /> | **Emerald Tuner** | Classic highway traffic obstacle |
| <img src="public/obstacle4.png" width="40" alt="Titanium Sedan" /> | **Titanium Sedan** | Classic highway traffic obstacle |
| <img src="public/obstacle5.png" width="40" alt="City Taxi" /> | **City Taxi** | Classic highway traffic obstacle |
| <img src="public/obstacle6.png" width="40" alt="Highway Patrol" /> | **Highway Patrol** | Classic highway traffic obstacle |
| <img src="public/obstacle7.png" width="40" alt="Violet Roadster" /> | **Violet Roadster** | Classic highway traffic obstacle |
| <img src="public/obstacle8.png" width="40" alt="Charcoal SUV" /> | **Charcoal SUV** | Classic highway traffic obstacle |
| <img src="public/vehicles/ob-superbike.svg" width="26" alt="Apex Superbike" /> | **Apex Superbike** | Narrow racing sportbike &amp; full-gear rider |
| <img src="public/vehicles/ob-ambulance.svg" width="44" alt="EMS Ambulance" /> | **EMS Ambulance** | High-visibility medical emergency unit with strobe bars |
| <img src="public/vehicles/ob-box-truck.svg" width="46" alt="Freight Box Truck" /> | **Freight Box Truck** | Wide commercial refrigerated cargo truck |
| <img src="public/vehicles/ob-hazard-truck.svg" width="44" alt="Hazard Utility" /> | **Hazard Utility** | Highway maintenance flatbed with cones &amp; chevron tailgate |
| <img src="public/vehicles/ob-armored-van.svg" width="44" alt="Armored Bullion Van" /> | **Armored Bullion Van** | Heavy steel-plated bank transport van |
| <img src="public/vehicles/ob-sunset-muscle.svg" width="40" alt="Sunset Muscle" /> | **Sunset Muscle** | Burnt-orange V8 muscle car with matte shaker hood |
| <img src="public/vehicles/ob-crimson-coupe.svg" width="40" alt="Crimson GT-R" /> | **Crimson GT-R** | Widebody twin-turbo sports coupe |
| <img src="public/vehicles/ob-cobalt-gt.svg" width="40" alt="Cobalt Stripe GT" /> | **Cobalt Stripe GT** | Twin-stripe grand tourer with panoramic roof |
| <img src="public/vehicles/ob-emerald-tuner.svg" width="40" alt="Emerald Carbon" /> | **Emerald Carbon** | JDM street tuner with carbon vented hood &amp; GT wing |
| <img src="public/vehicles/ob-titanium-sedan.svg" width="40" alt="Executive Sedan" /> | **Executive Sedan** | Executive sport sedan with tinted sunroof |
| <img src="public/vehicles/ob-city-taxi.svg" width="40" alt="Metro Cab" /> | **Metro Cab** | Checkered urban cab with illuminated roof sign |
| <img src="public/vehicles/ob-highway-patrol.svg" width="40" alt="State Interceptor" /> | **State Interceptor** | Interceptor cruiser with push bar &amp; red/blue LED bar |
| <img src="public/vehicles/ob-violet-roadster.svg" width="40" alt="Violet Spyder" /> | **Violet Spyder** | Open-top exotic spyder with twin roll hoops |
| <img src="public/vehicles/ob-charcoal-suv.svg" width="42" alt="Tactical SUV" /> | **Tactical SUV** | Rugged off-road utility SUV with tactical roof rack |
| <img src="public/star-coin.gif" width="36" alt="Star Coin" /> | **Star Coin** | `+5` points (`+10` with Double active) |

---

## Controls

| Action | Keyboard | Touch / Mouse |
| :--- | :--- | :--- |
| **Switch Car (Lobby)** | `←` `→` | Swipe car showcase or tap `<` / `>` arrows |
| **Steer Left / Right** | `←` `→` or `A` `D` | Hold Left / Right buttons or drag across the road |
| **Play / Skip Countdown / Retry** | `Enter` or `Space` | Tap **PLAY**, tap during countdown to skip, or **Play Again** |
| **Pause / Resume / Close Modal** | `P` or `Esc` | Tap Pause button or modal close (`×`) |
| **Mute / Unmute** | `M` | Tap speaker toggle or drag the volume slider |

---

## Project Structure

```text
├── index.html                  # Vite HTML entry with OpenGraph & Twitter share card metadata
├── server.ts                   # Express + Vite server (port 3000) with dynamic OG URL injection
├── vite.config.ts              # Vite + React + Tailwind v4 + Vercel build-time OG URL plugin
├── vercel.json                 # Vercel static SPA deployment & cache configuration
├── tsconfig.json               # Strict TypeScript compiler configuration
├── public/
│   ├── og-preview.jpg          # 1200x630 social link preview card image
│   ├── player_car.png          # Original signature player hypercar sprite
│   ├── obstacle1..8.png        # 8 original highway traffic vehicle sprites
│   ├── vehicles/
│   │   ├── player-*.svg        # 7 additional selectable player vehicle SVGs
│   │   └── ob-*.svg            # 14 redesigned & new highway traffic obstacle SVGs
│   ├── powerups/               # Animated GIF icons for Shield, Magnet, Nitro, Double & Slow-Mo
│   ├── awards/                 # 11 custom transparent animated GIF achievement & New Best badges
│   ├── star-coin.gif           # Animated 3D spinning star coin sprite
│   ├── game-logo.png           # App favicon, menu & loading emblem
│   └── *.mp3 / *.wav           # Engine loop, collision, coin collect, and lobby audio
├── src/
│   ├── App.tsx                 # Root game stage & modal composition
│   ├── index.css               # Tailwind CSS v4 & motorsport animations
│   ├── types/game.ts           # TypeScript interfaces for save data, HUD, entities & missions
│   ├── data/gameConfig.ts      # Biomes, 8 player cars, 22 obstacles, power-ups, tips, daily rewards & missions
│   ├── engine/
│   │   ├── audioEngine.ts      # Web Audio SFX, lobby/engine crossfade & dynamic engine pitch mixer
│   │   ├── roadRenderer.ts     # Canvas 2D multi-biome map & particle renderer
│   │   └── useRaceEngine.ts    # 60fps simulation loop, spawner, retention hooks & collision engine
│   └── components/
│       ├── AwardsModal.tsx     # Animated GIF achievement gallery
│       ├── GameHud.tsx         # Safe-area cockpit HUD, steering controls & toast notifications
│       ├── GameOverModal.tsx   # Run summary with animated New Best & Star Coin displays
│       ├── GarageModal.tsx     # Player car & 17-color paint selector
│       ├── LoadingScreen.tsx   # Asset preloader screen
│       ├── MainMenu.tsx        # Full-screen living lobby hub
│       ├── PauseOverlay.tsx    # Pause menu dialog
│       ├── SoundBar.tsx        # Mute & live volume slider control
│       └── lobby/              # CountdownOverlay, DailyRewardModal, LastRunCard, LeaderboardModal, LobbyCar, MissionsModal, SettingsSheet, ShopModal
└── assets/
    ├── banner.svg              # Animated README hero banner
    └── gameplay.gif            # Live highway gameplay preview GIF
```

---

## Setup & Deployment Guide

### Prerequisites

- **Node.js** `18+` (recommended `20+` or `22+`)
- **npm** `9+`

### 1. Local Setup

```bash
# Clone the repository
git clone https://github.com/developerofjavaking-glitch/Car-Game.git
cd Car-Game

# Install dependencies
npm install

# Start the development server on port 3000
npm run dev
```

Open `http://localhost:3000` in your browser.

### 2. Type Check & Production Build

```bash
# Run strict TypeScript check (tsc --noEmit)
npm run lint

# Build production static bundle into dist/
npm run build
```

---

## Hosting on Vercel

This repository includes a pre-configured `vercel.json` tailored for Vite static hosting (`dist/`), immutable caching for sprites and audio, SPA routing rewrites, and automatic `og:image` / `og:url` resolution during Vercel builds (`VERCEL_PROJECT_PRODUCTION_URL` / `VERCEL_URL`) so shared links render rich preview cards on WhatsApp, Facebook, Telegram, Discord, and X.

### Option A: Deploy via Vercel Dashboard (Recommended)

1. Push your repository to GitHub.
2. Go to [vercel.com/new](https://vercel.com/new) and import your `Car-Game` repository.
3. Vercel automatically detects `vercel.json` and Vite:
   - **Framework Preset**: `Vite`
   - **Install Command**: `npm install`
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
4. Click **Deploy** — your live URL will be ready in seconds.

### Option B: Deploy via Vercel CLI

```bash
# Install Vercel CLI globally
npm i -g vercel

# Preview deployment
vercel

# Deploy to production
vercel --prod
```
