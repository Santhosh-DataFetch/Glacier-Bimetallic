# GLACIER BIMETALLIC (G1033)

**Dark Cinematic HD 2D Physics-Thermal Survival Platformer**

Navigate an abandoned research station buried inside an alpine glacier. Heat and cool bonded copper-steel bimetallic assemblies to bend mechanical crevasse bridges into alignment, engage circuit latches at precise thermal thresholds, dodge shearing snow cornices, and outmaneuver your own three-second shadow echo.

---

## Launch Instructions

Because the project uses native ES Modules (`<script type="module">`), serve the folder over a local HTTP server rather than opening `index.html` via `file://`:

### Option 1 — Python 3
```bash
cd /home/sash/.gemini/antigravity/scratch/glacier-bimetallic
python3 -m http.server 8080
```
Then open `http://localhost:8080` in Chrome, Edge, or Firefox.

### Option 2 — Node.js
```bash
cd /home/sash/.gemini/antigravity/scratch/glacier-bimetallic
npx serve -p 8080 .
```

---

## Controls

| Input | Action |
|---|---|
| `A` / `D` or `←` / `→` | Move Left / Right |
| `Space` (or `W` / `↑`) | Jump (variable height; coyote time & jump buffer) |
| `E` | Open Thermal Console / Engage Stabilized Latch |
| `Q` | Heat Bimetallic Strip (while console open) |
| `R` | Cool Bimetallic Strip (while console open) |
| `Esc` | Close Console / Pause / Resume |
| **Mouse** | Navigate menus, click assemblies, hold Heat/Cool, click Engage Latch, adjust audio sliders |

---

## Core Mechanics

1. **Bimetallic Thermal Simulation**:
   Each assembly simulates bonded copper and steel-nickel layers (`0–100°C`, `neutral = 50°C`, clamped `[-35°, +35°]`) with thermal inertia and ambient drift. Heating bends the bridge upward; cooling bends it downward.
2. **Circuit Latch Requirements**:
   Both temperature and strip angle must enter their configured tolerance windows and remain stable for the full stabilization duration before the player can explicitly engage the latch.
3. **Three-Second Shadow Echo**:
   A timestamped position/state buffer replays the explorer's exact movement 3.0 seconds behind. Standing motionless at a console for 3 seconds allows your echo to converge on your position.
4. **Shearing Snow Cornices (Level 2)**:
   Overhead snow overhangs cycle through 7 states (`STABLE → WARNING → CRACKING → SHEARING → FALLING → UNSAFE → RECOVERY`) with visual fracture telegraphs, debris bursts, and camera shake.

---

## Local Assets

All artwork and audio are bundled locally:
- `assets/bg_cavern.jpg` — Custom Arctic Noir glacier research cavern backdrop.
- `assets/bg_alpine.jpg` — Custom Arctic Noir exposed alpine storm chasm backdrop.
- Procedural Canvas 2D layered parallax, character/shadow animation, bimetallic machinery, and Web Audio API sound synthesis.
