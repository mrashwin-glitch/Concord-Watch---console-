# ◈ CONCORD WATCH — Thalassia Prime Dome Command Console

![Concord Watch Banner](https://screenshots.shipstatic.com/turbo-bloom-jzl047v/72e3f616a8a4ca88)

> 🏆 **Hackathon Round 2 Prototype** — Fully interactive frontend dashboard built for the fictional deep-sea universe of **Thalassia Prime**.

---

## 🌊 Universe Story

In the depths of Earth's oceans lies **Thalassia Prime** — an underwater civilization of 12 bio-organic domes built by humanity's descendants. The domes are powered by **Lumincore algae reactors** and protected by **reef-alloy hulls**. Every few months, the trench unleashes a catastrophic **Abyssal Surge** — a high-pressure thermal wave that threatens to collapse the grid.

Three factions work together to keep the domes alive:
- 🧬 **The Luminaries** — Bio-engineers who cultivate algae reactors and oxygen cycles
- 🧱 **The Deep Wardens** — Structural engineers who reinforce reef-alloy hulls
- ◈ **The Current Keepers** — Navigators who route Photon Spores and resources across the grid

**YOU** are a Current Keeper. The next surge — **Surge Delta-4** — arrives in **T-04:12:07**. Can you stabilize all 12 domes in time?

---

## 🚀 Live Demo

🌐 **[https://turbo-bloom-jzl047v.shipstatic.com](https://turbo-bloom-jzl047v.shipstatic.com)**

---

## ✨ Features

| Feature | Description |
|---------|-------------|
| 🕸 **Interactive SVG Dome Map** | 12 clickable nodes across 3 depth zones (Bathyal → Hadal). Color-coded by health status. |
| 📊 **Live Radial Gauges** | Real-time Oxygen, Hull Integrity & Lumincore algae metrics per dome with animated fills |
| ⛊ **Resource Redistribution Terminal** | Transfer Photon Spores or Oxygen between domes — animated particle travels the conduit line |
| ⚠ **Live Alert Feed** | Filterable real-time event logs with severity levels (Critical / Warning / Resolved) |
| 📈 **Surge Forecast Chart** | SVG pressure trend line that updates every 3 seconds showing incoming surge peak |
| 🛡 **Faction Registry** | View roles of Luminaries, Deep Wardens & Current Keepers — execute faction overrides |
| 📉 **Historical Surge Logs** | Records of all past Abyssal Surge events with faction response data |
| 💥 **Abyssal Surge Simulator** | Trigger a live surge — screen shakes, pink crisis glow, dome health decays in real-time |
| 🔊 **Web Audio Engine** | Fully synthesized sonar pings, alarms, transfer sounds & deep-ocean ambient drone |

---

## 🎮 How to Use

1. **Open** the dashboard and click **🔊 AUDIO ON** for full immersion
2. **Click any dome node** on the map to load its live telemetry
3. **Go to RESOURCE REROUTING tab** — select a stable source dome and a failing target dome, adjust slider and click **INITIATE SECURE REDISTRIBUTION**
4. **Click 💥 Trigger Abyssal Surge** from the sidebar to simulate a crisis (screen shake, red alerts, health decay)
5. **Click 🛡 Faction Reinforcement** to dispatch all factions and restore dome stability
6. **Visit FACTION REGISTRY** tab to execute emergency protocol overrides per faction

---

## 🛠 Tech Stack

| Technology | Purpose |
|------------|---------|
| **HTML5** | Semantic structure, SVG-based interactive dome map |
| **CSS3** | Glassmorphism panels, bioluminescent glow animations, responsive grid layout |
| **Vanilla JavaScript (ES6+)** | State management, real-time simulation engine, DOM manipulation |
| **SVG** | Dome network map, radial gauge meters, surge forecast chart |
| **Web Audio API** | Synthesized sounds — sonar, alarm, transfer chirps, ambient hum |

> No frameworks, no external dependencies, no backend — **100% pure frontend**.

---

## 📁 Project Structure

```
concord-watch/
│
├── index.html       # Main layout — panels, SVG map, gauges, tabs, modal
├── styles.css       # Bio-organic theme — colors, glassmorphism, animations
├── app.js           # Simulation engine — dome state, gauges, chart, sounds
└── README.md        # This file
```

---

## 🎨 Design System

| Token | Color | Usage |
|-------|-------|-------|
| Abyss Navy | `#062028` | Main background |
| Deep Teal | `#0d3b47` | Panel backgrounds |
| Bioluminescent Cyan | `#2FE8D9` | Stable domes, active UI |
| Coral Gold | `#FFD76A` | At-risk domes, warnings |
| Bio-Pink | `#FF6EC7` | Critical domes, alerts, surge |

---

## 🏃 Run Locally

Simply open `index.html` in any modern browser — no installation required:

```bash
# Option 1: Direct open
double-click index.html

# Option 2: Serve locally with Node
npx http-server . -p 8000
# then open http://localhost:8000
```

---

## 📦 Theme & Universe

- **Universe**: Thalassia Prime (Fictional deep-sea civilization)
- **Mission**: Concord Watch — stabilize 12 domes before the next Abyssal Surge
- **Season**: Season of the Abyssal Surge (Surge Delta-4 incoming)
- **Hackathon**: Round 2 — Prototype Development

---

## 🤝 Faction Credits

| Faction | Role | Status |
|---------|------|--------|
| The Luminaries | Bio-Reactor Engineers | 🟢 Active |
| The Deep Wardens | Structural Defense | 🟡 On Alert |
| The Current Keepers | Resource Navigation | 🔴 Emergency Mode |

---

*Built with ◈ by the Current Keepers.*
