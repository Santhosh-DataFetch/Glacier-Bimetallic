<div align="center">

<img src="assets/bg_core.jpg" alt="Glacier Bimetallic — Sub-Glacial Reactor Core & Thermal Facility" width="100%" />

<h1>GLACIER BIMETALLIC</h1>
<h3><em>Arctic Noir Thermal-Physics Survival Platformer</em></h3>

<p>
  <strong>Bend copper–steel crevasse bridges at exact thermal thresholds while a three-second echo retraces every step you take.</strong>
</p>

<p>
  <a href="https://glacier-bimetallic.vercel.app/">
    <img src="https://img.shields.io/badge/▶_PLAY_LIVE_DEMO-FF9B42?style=for-the-badge&logo=vercel&logoColor=081322" alt="Play Live Demo on Vercel" />
  </a>
  <a href="https://github.com/Santhosh-DataFetch/Glacier-Bimetallic">
    <img src="https://img.shields.io/badge/GAME_ID-G1033-24536B?style=for-the-badge" alt="Game ID G1033" />
  </a>
  <img src="https://img.shields.io/badge/SECTORS-05_PLAYABLE-70B9CB?style=for-the-badge" alt="5 Playable Sectors" />
  <img src="https://img.shields.io/badge/CIRCUITS-11_BIMETALLIC-B66B43?style=for-the-badge" alt="11 Bimetallic Circuits" />
  <img src="https://img.shields.io/badge/ENGINE-HTML5_CANVAS_2D-12283E?style=for-the-badge" alt="HTML5 Canvas 2D" />
</p>

<p>
  <a href="#the-expedition">Overview</a> ·
  <a href="#the-five-sectors">5 Sectors</a> ·
  <a href="#core-systems">Core Systems</a> ·
  <a href="#controls">Controls</a> ·
  <a href="#run-locally">Run Locally</a> ·
  <a href="#architecture">Architecture</a>
</p>

</div>

---

## The Expedition

An abandoned industrial research complex lies entombed inside an unstable alpine glacier. Its emergency extraction route has failed: crevasse bridges are driven by experimental **copper–steel bimetallic assemblies**, circuit latches demand exact temperature-and-angle equilibrium, and overhead snow cornices shear away without mercy.

You are the station's last explorer. Heat and cool each console to bend bridges across frozen chasms, hold alignment steady until stabilization completes, lock every circuit, and breach the airlock—all while outmaneuvering a hostile **three-second shadow echo** that replays your exact historical trajectory.

> **The central tension:** every thermal adjustment costs precious time, and lingering motionless at a console for **3.0 seconds** allows your own past self to converge directly onto your position.

---

## Game at a Glance

| Specification | Details |
|---|---|
| **Project** | Glacier Bimetallic (`G1033`) |
| **Genre** | 2D Thermal-Physics Puzzle / Survival Platformer |
| **Live Deployment** | [glacier-bimetallic.vercel.app](https://glacier-bimetallic.vercel.app/) |
| **Campaign Scope** | **5 sectors** · **11 thermal assemblies** · **11 crevasse bridges** |
| **Camera & Resolution** | Fixed single-screen side view · `1280 × 720` logical space (HiDPI DPR up to 2×) |
| **Rendering & Audio** | Layered HTML5 Canvas 2D + procedural Web Audio API sound synthesis |
| **Tech Stack** | Vanilla JavaScript ES Modules, CSS3, HTML5 — **zero external dependencies or build step** |
| **Progression** | Sector unlocks persist automatically via `localStorage` |

---

## Visual Identity — Arctic Noir

Built around a high-contrast cold-glacier / warm-machinery palette:

| Color | Hex | Role |
|---|---|---|
| Midnight Navy | `#081322` | Deep cavern shadows & translucent UI panels |
| Deep Glacier | `#12283E` | Subterranean ice walls & industrial steel decks |
| Frozen Blue | `#24536B` | Steel-nickel bimetallic layer & midground trusses |
| Ice Cyan | `#70B9CB` | Glacial ice surfaces, crystals, cooling glow & focus rings |
| Frost White | `#C8E5E9` | Snow caps, falling snowfall, frost rime & crisp typography |
| Copper | `#B66B43` | Conduits, console frames, rivets & active circuit traces |
| Thermal Amber | `#FF9B42` | Heating glow, embers, warning telegraphs & primary accents |
| Shadow Violet | `#34213F` | Three-second echo aura & proximity warning vignette |

---

## The Five Sectors

<table>
  <tr>
    <td width="50%">
      <img src="assets/bg_cavern.jpg" alt="Sector 01 — Sub-Zero Research Lab" width="100%" />
      <p align="center"><strong>Sector 01 · The First Conduction</strong><br /><sub>Sub-Zero Research Lab · Tutorial / Medium</sub></p>
    </td>
    <td width="50%">
      <img src="assets/bg_alpine.jpg" alt="Sector 02 — Exposed Alpine Crossing" width="100%" />
      <p align="center"><strong>Sector 02 · The Last Thermal Cycle</strong><br /><sub>Exposed Alpine Crossing · Hard</sub></p>
    </td>
  </tr>
  <tr>
    <td width="50%">
      <img src="assets/bg_vault.jpg" alt="Sector 03 — Cryogenic Conduit Vault" width="100%" />
      <p align="center"><strong>Sector 03 · The Abyssal Relay</strong><br /><sub>Cryogenic Conduit Vault · Hard</sub></p>
    </td>
    <td width="50%">
      <img src="assets/bg_chasm.jpg" alt="Sector 04 — Suspended Aurora Rift" width="100%" />
      <p align="center"><strong>Sector 04 · The Pendulum Chasm</strong><br /><sub>Suspended Aurora Rift · Very Hard</sub></p>
    </td>
  </tr>
  <tr>
    <td colspan="2" align="center">
      <img src="assets/bg_core.jpg" alt="Sector 05 — Glacial Reactor Core" width="82%" />
      <p align="center"><strong>Sector 05 · Core Zero Overdrive</strong><br /><sub>Glacial Reactor Core · Extreme Finale</sub></p>
    </td>
  </tr>
</table>

<sub>*Visuals above are the bundled Arctic Noir environment backdrops rendered behind multi-layer parallax trusses, fog bands, snow, glowing crystals, and interactive machinery.*</sub>

### Sector & Thermal Matrix

| Sector | Title | Environment | Assemblies (Target Temp / Angle) | Key Mechanics & Hazards |
|---|---|---|---|---|
| **01** | **The First Conduction** | Sub-Zero Research Lab | `B-01`: Heat `68.0°C` (`+25.0°`) | Tutorial bridge alignment, catwalk dodge loop, slippery ice exit pad, 3s shadow |
| **02** | **The Last Thermal Cycle** | Exposed Alpine Crossing | `C-01`: Heat `72.0°C` (`+27.5°`)<br />`C-02`: Cool `30.0°C` (`−20.0°`) | Horizontal ferry, vertical ice lift, geothermal exhaust drift, 2 shearing cornices |
| **03** | **The Abyssal Relay** | Cryogenic Conduit Vault | `V-01`: Cool `32.0°C` (`−18.0°`)<br />`V-02`: Heat `74.0°C` (`+27.6°`) | Cryo-drop descent into sump basin, vertical lift ascent, 2 staggered cornices |
| **04** | **The Pendulum Chasm** | Suspended Aurora Rift | `P-01`: Heat `66.0°C` (`+20.0°`)<br />`P-02`: Cool `34.0°C` (`−20.0°`)<br />`P-03`: Heat `62.0°C` (`+18.0°`) | Triple-circuit skyway, **diagonal moving ice shuttle**, vertical lift, 2 chasm cornices |
| **05** | **Core Zero Overdrive** | Glacial Reactor Core | `CORE-01`: Heat `78.0°C` (`+28.0°`)<br />`CORE-02`: Cool `24.0°C` (`−23.4°`)<br />`CORE-03`: Heat `70.0°C` (`+22.0°`) | Extreme thermal swings, high-heat exhaust (`72°C` ambient), fast shuttles, **3 cornices** |

---

## Core Systems

### 1. Bimetallic Thermal Simulation (`src/thermal.js`, `src/bridge.js`)
Each thermal assembly models two bonded metals—high-expansion **copper** and low-expansion **steel–nickel**—across a `0–100°C` range around a `50°C` neutral point:

```text
angle = clamp((temperature - neutralTemperature) * bendCoefficient, -35°, +35°)
```

- **Thermal inertia & release damping**: Heating (`Q`) and cooling (`R`) build thermal velocity that settles cleanly without unnatural snapping, while environmental drift pulls unlatched strips back toward local ambient (or geothermal exhaust) temperature.
- **Four-part latch lock**: Engaging a circuit requires (1) temperature inside its tolerance band, (2) strip angle inside its tolerance band, (3) continuous stability for the full stabilization timer (`0.6s–0.75s`), and (4) explicit latch activation (`E` or **ENGAGE LATCH**).
- **Physical crevasse bridges**: Bridges smoothly track their paired strip angle, support sloped walking collision (`src/physics.js`), and dock flush into adjacent decks upon electrical lock.

### 2. Three-Second Shadow Echo (`src/shadow.js`)
Rather than chasing with pathfinding AI, the shadow records timestamped samples of your position, velocity, facing direction, ground/air state, and animation phase, replaying your **exact interpolated path 3.0 seconds behind**:

- A violet/cyan countdown rift charges at spawn for the first 3.0 seconds after initial movement.
- Standing still at a console for 3 seconds causes your echo to arrive directly on top of you.
- Proximity triggers a subtle vignette warning, HUD danger meter, and low acoustic pulse before collision triggers defeat.

### 3. Seven-State Shearing Snow Cornices (`src/cornice.js`)
From Sector 02 onward, unstable snow overhangs cycle through seven distinct states with clear visual and audio telegraphs:

```text
STABLE → WARNING → CRACKING → SHEARING → FALLING → UNSAFE → RECOVERY
```

Fracture cracks glow amber, ice dust sheds below, and collapses trigger debris bursts and controlled camera shake.

### 4. Responsive Movement & Layered Animation (`src/player.js`, `src/animation.js`)
- Delta-time physics with **coyote time** (`0.11s`), **jump buffering** (`0.12s`), variable-height jumping, moving/diagonal platform carry, and surface-tuned friction (`snow`, slippery `ice`, riveted `metal`).
- Procedural 8-state explorer animation (`idle`, `walk`, `run`, `jump`, `fall`, `land`, `interact`, `dead`) with secondary scarf motion, glowing thermal backpack instrument, and cold breath puffs.

---

## Controls

| Input | Action | Context |
|---|---|---|
| `A` / `D` or `←` / `→` | Move left / right | Gameplay (auto-exits console to dodge) |
| `Space`, `W`, or `↑` | Jump (hold for higher arc) | Gameplay |
| `E` | Open console / Engage stabilized latch | Near assembly / Console open |
| `Q` | Heat bimetallic strip (hold) | Thermal console open |
| `R` | Cool bimetallic strip (hold) | Thermal console open |
| `Esc` / `P` | Close console / Pause or Resume | Gameplay / Menus |
| `Backspace` | Quick-restart current sector | Active play |
| `Enter` / `Space` / `R` | Instant retry | Defeat screen |
| **Mouse** | Click assemblies, hold Heat/Cool, click Latch, adjust audio sliders & menus | Everywhere |

---

## Run Locally

Glacier Bimetallic uses native browser ES Modules with zero npm packages or build steps.

```bash
# 1. Clone the repository
git clone https://github.com/Santhosh-DataFetch/Glacier-Bimetallic.git
cd Glacier-Bimetallic

# 2. Serve over a local HTTP server (Python 3 or Node.js)
python3 -m http.server 8080
# or: npx serve -p 8080 .
```

Then open **`http://localhost:8080`** in Chrome, Edge, or Firefox.

> **Note:** Serve via HTTP rather than opening `index.html` directly over `file://`, as browsers block native ES module imports from local filesystem URLs.

---

## Architecture

```text
Glacier-Bimetallic/
├── index.html               # 16:9 Canvas stage, HUD, smart-docked console, menus & ARIA labels
├── styles.css               # Arctic Noir glassmorphism, copper framing & focus-visible styles
├── assets/
│   ├── bg_cavern.jpg        # Sector 01 — Sub-Zero Research Lab
│   ├── bg_alpine.jpg        # Sector 02 — Exposed Alpine Crossing
│   ├── bg_vault.jpg         # Sector 03 — Cryogenic Conduit Vault
│   ├── bg_chasm.jpg         # Sector 04 — Suspended Aurora Rift
│   └── bg_core.jpg          # Sector 05 — Glacial Reactor Core
└── src/
    ├── main.js              # Entry point & DOMContentLoaded bootstrap
    ├── game.js              # Fixed-dt loop, progression persistence, shortcuts & win/lose checks
    ├── scenes.js            # Explicit finite state machine & fade veil transitions
    ├── input.js             # Keyboard & 1280x720 projected mouse input manager
    ├── physics.js           # World bounds, AABB, moving platform carry & sloped bridge collision
    ├── player.js            # Explorer physics, coyote time, jump buffer & surface friction
    ├── levels.js            # Data-driven definitions for Sectors 01–05
    ├── thermal.js           # Bimetallic expansion, inertia, drift, stabilization & latching
    ├── bridge.js            # Rotating bridge segment geometry & lock tracking
    ├── shadow.js            # Timestamped 3.0s replay buffer & binary-search interpolation
    ├── cornice.js           # 7-state shearing snow cornice hazard controller
    ├── renderer.js          # Multi-layer parallax, conduits, vents, bridges & lighting
    ├── animation.js         # 8-state procedural explorer & shadow silhouette rendering
    ├── particles.js         # Snowfall, thermal sparks, frost shards, arcs & camera shake
    ├── audio.js             # Procedural Web Audio wind, footsteps, thermal & impact synthesis
    └── ui.js                # HUD telemetry, left/right-docked console & 5-sector selection UI
```

### Game State Machine

```text
BOOT → TITLE → LEVEL_INTRO → PLAYING ↔ INTERACTING → PAUSED
                                │
                                ├── PLAYER_DEAD (instant retry)
                                ├── LEVEL_COMPLETE (Sectors 01–04)
                                └── GAME_COMPLETE (Sector 05 Victory · 11/11 Circuits)
```

---

## Troubleshooting

| Symptom | Fix |
|---|---|
| Blank page or module load error | Run an HTTP server (`python3 -m http.server 8080`) instead of `file://`. |
| Keyboard input unresponsive | Click inside the game viewport once to focus the window. |
| Latch button stays locked out | Keep both Temperature and Strip Angle inside the green target bands until Stabilization reaches `0.00s`. |
| Audio silent on load | Click any button or press a key; browsers unlock Web Audio on first user gesture. |
| Exit airlock won't open | Ensure every thermal assembly in the sector is latched (`x / x` in the top-left HUD). |

---

<div align="center">
  <strong>GLACIER BIMETALLIC · G1033</strong><br />
  <sub>Thermal precision. Frozen terrain. A shadow that remembers every step.</sub><br /><br />
  <a href="https://glacier-bimetallic.vercel.app/">Play on Vercel</a> ·
  <a href="https://github.com/Santhosh-DataFetch/Glacier-Bimetallic">GitHub Repository</a>
</div>
