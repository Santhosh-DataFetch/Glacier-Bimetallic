<div align="center">
  <img src="assets/bg_cavern.jpg" alt="Glacier Bimetallic — frozen research cavern environment" width="100%" />
  <h1>GLACIER BIMETALLIC</h1>
  <h3>A thermal-physics survival platformer set beneath an unstable alpine glacier.</h3>
  <p>
    <strong>G1033</strong> · 2D Platformer · HTML5 Canvas · Vanilla JavaScript
  </p>
  <p>
    <a href="https://glacier-bimetallic.vercel.app/"><strong>▶ PLAY THE LIVE DEMO</strong></a>
  </p>
  <p>
    <a href="https://github.com/Santhosh-DataFetch/Glacier-Bimetallic">View Source</a>
    ·
    <a href="https://github.com/Santhosh-DataFetch/Glacier-Bimetallic/issues">Report an Issue</a>
  </p>
</div>

---

## The expedition

An abandoned research station lies buried inside an alpine glacier. Its emergency route is broken: crevasse bridges are controlled by experimental copper–steel bimetallic assemblies, circuit latches require precise thermal alignment, and the mountain itself is becoming increasingly unstable.

You are the station's last explorer. Heat and cool the mechanisms to bend the bridges into position, stabilize each circuit, cross the ice, and reach the airlock. Every movement is recorded by a hostile **three-second shadow echo** that retraces your route. In the exposed alpine sector, collapsing snow cornices and moving platforms add another layer of danger.

**The central challenge:** solve a temperature-and-angle alignment problem while moving through a platforming environment that punishes hesitation.

## Game at a glance

| | Details |
|---|---|
| Project | Glacier Bimetallic (G1033) |
| Genre | 2D physics / thermal puzzle platformer |
| Camera | Fixed side-view, single-screen stages |
| Rendering | HTML5 Canvas 2D |
| Runtime | Vanilla JavaScript ES modules, CSS, HTML |
| Stages | 2 hand-configured levels |
| Main systems | Bimetallic thermal simulation, movable bridges, timed shadow replay, snow hazards |
| External game engine | None |
| Build step | None required |

## Visual direction — Arctic Noir

The game uses a dark, cinematic glacier palette: midnight navy and deep blue ice, cyan frost highlights, copper and amber machinery, and a violet shadow presence. The environments are supported by layered Canvas rendering, weather effects, atmospheric fog, particles, lighting, and procedural character animation.

<table>
  <tr>
    <td width="50%">
      <img src="assets/bg_cavern.jpg" alt="Sub-zero research cavern environment" width="100%" />
      <p align="center"><strong>Sector 01 · Sub-zero research cavern</strong></p>
    </td>
    <td width="50%">
      <img src="assets/bg_alpine.jpg" alt="Exposed alpine storm crossing environment" width="100%" />
      <p align="center"><strong>Sector 02 · Exposed alpine crossing</strong></p>
    </td>
  </tr>
</table>

*The images above are the bundled environment backgrounds, not gameplay screenshots.*

## Gameplay

### 01 — The First Conduction

**Sector:** Sub-zero Research Lab  
**Focus:** Learn the thermal bridge system and the shadow echo.

- One bimetallic assembly controls the first crevasse bridge.
- Heat the strip to the level's target of **68°C**, aligning it to approximately **+25°**.
- Keep both temperature and angle inside their tolerance windows until the stabilization timer completes.
- Engage the circuit latch, cross the bridge, and reach the exit airlock.
- No snow cornices are configured in this introductory sector; the main pressure comes from the bridge puzzle and the delayed shadow.

### 02 — The Last Thermal Cycle

**Sector:** Exposed Alpine Crossing  
**Focus:** Manage two opposing thermal targets under active environmental hazards.

- Two separate assemblies must be latched before the exit opens.
- **High-heat span:** target **72°C** and **+27.5°**.
- **Cryo-cool return:** target **30°C** and **−20°**.
- Moving platforms require careful timing and repositioning.
- Two snow cornices cycle through warning, cracking, shearing, falling, unsafe, and recovery phases.
- The three-second shadow remains active throughout the expedition.

### The route to completion

1. Traverse the current sector and locate an unlatched thermal assembly.
2. Open its thermal console when you are close enough.
3. Adjust the strip with heat or cooling until both target readings are in range.
4. Hold the readings steady until stabilization is complete.
5. Engage the latch, which locks the associated bridge into place.
6. Repeat for every assembly in the sector, then reach the exit airlock.

The airlock only completes the level after **all assemblies are latched**.

## Core systems

### Bimetallic thermal simulation

Each assembly models two bonded metal layers with different thermal expansion behavior. Temperature changes drive a corresponding bend angle; the bridge follows that angle smoothly.

- Temperature range: **0–100°C**
- Neutral temperature: **50°C**
- Default bend limits: **−35° to +35°**
- Thermal inertia and ambient-temperature drift prevent instant, perfectly linear changes.
- Each assembly has its own configured target temperature, target angle, tolerances, and stabilization duration.

A latch is available only when **both** measurements are inside their configured windows and have remained there for the complete stabilization period. Releasing the controls too early or drifting outside either window resets stabilization. The player must then explicitly engage the latch.

### Three-second shadow echo

The shadow is not a conventional enemy with independent pathfinding. It replays timestamped samples of the explorer's own position and movement state, interpolated at a fixed **3.0-second delay**.

The result is a delayed duplicate of the player's route. Backtracking, lingering beside a console, or repeating a movement pattern can bring the echo into contact with the present explorer. Collision with the materialized shadow triggers defeat.

### Shearing snow cornices

The alpine sector's overhangs communicate danger before becoming hazardous. Their state sequence is:

`STABLE → WARNING → CRACKING → SHEARING → FALLING → UNSAFE → RECOVERY`

Visual fracture cues, falling debris, sound, and camera shake signal the change in state. The falling cornice and the debris field during its unsafe phase can defeat the player.

### Platforming and movement

The explorer supports left/right movement, variable-height jumping, jump buffering, and coyote time. The second sector also introduces horizontally and vertically moving platforms. Ice, snow, and metal surfaces are rendered with different visual treatments.

## Controls

| Input | Action | Context |
|---|---|---|
| `A` / `D` or `←` / `→` | Move left / right | Gameplay |
| `Space`, `W`, or `↑` | Jump (hold for variable height) | Gameplay |
| `E` | Open a nearby thermal console | Near an unlatched assembly |
| `Q` | Heat the bimetallic strip | Thermal console open; hold to heat |
| `R` | Cool the bimetallic strip | Thermal console open; hold to cool |
| `E` | Engage a stabilized latch | Thermal console open and alignment ready |
| `Esc` | Close the console, or pause/resume | Gameplay / interaction |
| Mouse click | Select menu items or a nearby assembly | Menus / gameplay |
| Mouse hold | Hold the Heat or Cool console button | Thermal console |
| HUD **RESTART** button | Restart the current sector | Gameplay |
| HUD **PAUSE** button | Pause the expedition | Gameplay |

After defeat, use **Enter**, **Space**, or **R** to retry, or use the on-screen retry button. The `R` key is the **cool** control while the thermal console is open.

## Run locally

Glacier Bimetallic is a static browser project. It uses native JavaScript ES modules and does not require a package installation, bundler, or compilation step.

### Requirements

- A modern desktop browser with Canvas 2D, ES module, and Web Audio API support (Chrome, Firefox, or Edge).
- Python 3 for the simplest local HTTP server, or Node.js if you prefer `serve`.

### Start the game

1. Clone the repository:

   ```bash
   git clone https://github.com/Santhosh-DataFetch/Glacier-Bimetallic.git
   cd Glacier-Bimetallic
   ```

2. Start a local server from the repository root:

   ```bash
   python3 -m http.server 8080
   ```

3. Open the game in your browser:

   ```text
   http://localhost:8080
   ```

Alternative with Node.js:

```bash
npx serve -p 8080 .
```

> **Important:** Do not open `index.html` directly with a `file://` URL. Browsers restrict native ES module loading from the local filesystem. Serve the folder over HTTP instead.

## Project structure

```text
Glacier-Bimetallic/
├── index.html              # Canvas host, menus, HUD, thermal console and overlays
├── styles.css              # Arctic Noir styling, responsive frame and interface
├── assets/
│   ├── bg_cavern.jpg        # Sector 01 cavern environment
│   └── bg_alpine.jpg        # Sector 02 alpine environment
└── src/
    ├── main.js              # Application entry point and game boot
    ├── game.js              # Main loop, scene state, level flow and win/lose logic
    ├── scenes.js             # Game-state constants and screen transitions
    ├── input.js              # Keyboard and mouse input manager
    ├── player.js             # Explorer movement, jump and world collision
    ├── physics.js            # Shared movement and collision helpers
    ├── levels.js             # Level layouts and per-assembly configuration
    ├── thermal.js            # Temperature, bend angle, stabilization and latch logic
    ├── bridge.js             # Bridge geometry and thermal-angle following
    ├── shadow.js             # Timestamped three-second movement replay
    ├── cornice.js            # Snow-cornice hazard state machine
    ├── renderer.js           # Canvas world, environment and HUD-adjacent rendering
    ├── animation.js          # Explorer and shadow character animation
    ├── particles.js          # Snow, frost, sparks, debris and screen effects
    ├── audio.js              # Procedural Web Audio sound design
    └── ui.js                 # Menus, HUD, thermal controls and overlays
```

## Architecture notes

The application boots from `src/main.js`, which creates the `Game` instance after the DOM is ready. The game then runs an animation-frame loop that updates the active state and renders the current scene.

The main state flow is explicit:

`BOOT → TITLE → LEVEL_INTRO → PLAYING ↔ INTERACTING → PAUSED`

Additional terminal/progression states include `PLAYER_DEAD`, `LEVEL_COMPLETE`, and `GAME_COMPLETE`. Level definitions are data-driven in `src/levels.js`; thermal assemblies, bridges, moving platforms, and cornices are constructed from each level's configuration.

The canvas uses a logical **1280 × 720** coordinate space and scales its backing resolution for high-DPI displays (capped at a device-pixel ratio of 2). CSS maintains a 16:9 game frame while adapting the surrounding layout to the viewport.

## Troubleshooting

| Issue | What to try |
|---|---|
| The page is blank or modules fail to load | Start the HTTP server from the repository root; do not use `file://`. |
| The game does not respond to keyboard input | Click the game window once, then try the controls again. |
| The heat/cool controls appear inactive | Move close to an unlatched assembly and press `E` to open its console. |
| The latch cannot be engaged | Check both temperature and angle, wait for stabilization to finish, then press `E`. |
| Audio is initially silent | Start the game or interact once; browsers may defer Web Audio until a user gesture. |
| The exit remains locked | Confirm that every thermal assembly in the current sector is latched. |

## Development notes

- Level geometry and tuning values live in `src/levels.js`; adjust targets and tolerances there rather than hard-coding them in the UI.
- The thermal model and latch eligibility are encapsulated in `src/thermal.js`.
- Shadow delay and replay sampling are handled by `src/shadow.js`.
- Cornice timings and hazardous collision phases are handled by `src/cornice.js`.
- Rendering, mechanics, input, audio, and UI are separated into individual modules to keep the game loop manageable.

## Repository

- **Source:** [Santhosh-DataFetch/Glacier-Bimetallic](https://github.com/Santhosh-DataFetch/Glacier-Bimetallic)
- **Default branch:** `main`
- **Play locally:** follow the instructions above.

There is no separate hosted demo URL documented in this repository at the moment. A GitHub repository page is the source-code location, not a playable deployment.

---

<div align="center">
  <strong>GLACIER BIMETALLIC · G1033</strong><br />
  <sub>Thermal precision. Frozen terrain. A shadow that remembers every step.</sub>
</div>
