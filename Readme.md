# 🧮 Math Pulse — Adaptive Brain Speed Trainer

[![Vue Version](https://img.shields.io/badge/Vue-3.x-emerald.svg)](https://vuejs.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-3.x-blue.svg)](https://tailwindcss.com/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

**Math Pulse** is a sleek, arcade-inspired, single-file Vue 3 web application engineered to gamify mental math arithmetic. Featuring a dynamic adaptive difficulty engine, custom responsive tactile controls, and fully integrated native audio synthesis, it challenges players to push their cognitive speed against a highly adjustable countdown timer.

---

## 🚀 Key Features

- **Four Core Arithmetic Modules:** Toggle individual or blended challenges across Addition, Subtraction, Multiplication, and Division.
- **Adjustable Match Timer:** Fully adjustable focus slider ranging from a 10-second sprint up to a 180-second mathematical marathon.
- **Web Audio Synth Engine:** Retro-modern acoustic feedback built strictly on the native HTML5 **Web Audio API**—zero external asset lag, zero dependencies.
- **Tactile Hybrid Input:** Features a dedicated mobile-friendly on-screen custom keypad mapped with simultaneous physical keyboard event listeners.
- **Granular Performance Log:** Analyzes calculation velocity (average seconds per equation), accurate scoring milestones, streak multi-caps, and an itemized answer history matrix.
- **Confetti Canvas Engine:** Uses a localized particle physics system to reward high-accuracy strings (>80%) upon simulation termination.

---

## 🛠️ Architecture & Built With

This project is built directly as an optimized, single-file application requiring zero node module compilation overhead.

- **Framework:** [Vue 3](https://vuejs.org/) (Composition API via CDN)
- **Styling:** [Tailwind CSS](https://tailwindcss.com/) (Just-In-Time CDN)
- **Typography:** Google Fonts (_Space Grotesk_ & _Plus Jakarta Sans_)
- **Audio Logic:** Web Audio API (`OscillatorNode` & `GainNode` synthesis)

---

## 📦 Quick Start & Local Deployment

Because Math Pulse relies entirely on CDN distributions and client-side processing, you do not need NPM, Node, or an internet server to run it.

1. **Clone the repository:**
   ```bash
   git clone [https://github.com/ANNO-Rity/MATH-PULSE-GAME.git](https://github.com/ANNO-Rity/MATH-PULSE-GAME.git)
   ```
