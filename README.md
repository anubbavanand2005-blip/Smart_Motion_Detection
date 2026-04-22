# 🔥 Hand FX

Real-time hand-tracked particle effects using **MediaPipe Hands** + **HTML Canvas**.  
Open your webcam, move your hands, and watch fire, ice, lightning, or plasma appear.

---

## ✨ Features

- 🔥 **Fire** (left hand) & ❄️ **Ice** (right hand)
- ⚡ **Lightning** — open both hands to charge and release bolts
- 🔴🔵 **Red / Blue plasma** mode
- 🖌️ **Pinch to draw** fire or ice trails (unlocks after 10 s)
- Cinematic dark overlay with dynamic radial glow per hand
- Multi-pass lightning rendering for realistic glow bloom

---

## 🕹️ Controls

| Key | Effect            |
|-----|-------------------|
| `1` | Fire + Ice mode   |
| `2` | Lightning mode    |
| `3` | Red + Blue mode   |

**Gestures:**
- **Open hand** → emit particles / charge lightning
- **Pinch (thumb + index)** → draw trails (fire_ice mode only)

---

## 🚀 How to Run

No build step or server required — just open the file directly in your browser:

```bash
# Clone the repo
git clone https://github.com/YOUR_USERNAME/hand-fx.git
cd hand-fx

# Open in browser
open index.html   # macOS
# or double-click index.html in your file explorer
```

> Allow camera access when prompted.

---

## 📁 Project Structure

```
hand-fx/
│
├── index.html          # HTML shell — loads CSS + scripts
├── README.md
│
├── css/
│   └── style.css       # Body, canvas, video styles
│
└── js/
    ├── config.js       # Global state & constants (HAND_CONNECTIONS, etc.)
    ├── particles.js    # spawnFire / spawnIce / spawnRed / spawnBlue / spawnLightning
    ├── handGestures.js # isPinching / isHandOpen gesture detection
    ├── renderer.js     # onResults() — main render loop
    └── main.js         # MediaPipe + Camera init, keyboard listener
```

---

## 🛠️ Tech Stack

- [MediaPipe Hands](https://google.github.io/mediapipe/solutions/hands) — real-time hand landmark detection
- Vanilla JavaScript — no framework, no bundler
- HTML5 Canvas — particle rendering with radial gradients & composite blending

---

## 📄 License

MIT
