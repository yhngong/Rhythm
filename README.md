# Rhythm! 🎵⚡

A **Friday Night Funkin'**-inspired 4-key & 6-key arcade rhythm battle game styled with glossy 3D pill & squircle UI, where **randomized beat-locked notes** scroll toward your **D · F · J · K** (or **S · D · F · J · K · L**) catchers—synced to tracks by **Creo**.

## Music Credits — Creo 🎷

All music featured in **Rhythm!** is composed and produced by **[Creo](https://creo-music.com)**:

- **Creo — Sphere** ([Newgrounds #739991](https://www.newgrounds.com/audio/listen/739991)) — `100 BPM`
- **Creo — Lost** ([Newgrounds #1237702](https://www.newgrounds.com/audio/listen/1237702)) — `144 BPM`
- **Creo — Dimension** ([Newgrounds #709578](https://www.newgrounds.com/audio/listen/709578)) — `115 BPM`
- **Creo — Epilogue** ([Newgrounds #723714](https://www.newgrounds.com/audio/listen/723714)) — `160 BPM`

Official links: [creo-music.com](https://creo-music.com) · [Creo on Newgrounds](https://creo.newgrounds.com) · [Creo on YouTube](https://www.youtube.com/@creomusic)

## Features

- **Clean Home Screen & Customizable Play Menu**:
  - Press **Play!** on the Home Screen to open the **Play Menu**, where you can mix and match:
    - **Key Count**: **4 Key** (`D · F · J · K`) or **6 Key** (`S · D · F · J · K · L`).
    - **Game Mode**: **Stage** (clear full track) or **Endless** (seamless infinite loop).
    - **Song Selection**: Pick **Random** or choose directly from **Sphere**, **Lost**, **Dimension**, or **Epilogue**.
    - **Scroll Speed & Direction**: Smooth slider (`360–1150 px/s`), one-click speed presets (`Chill` to `Ludicrous`), and **Downscroll / Upscroll** toggle.
    - **Stackable Modifiers** (with score multiplier bonuses):
      - 🚀 **Speed Ramp**: Scroll speed gets faster for every note you hit.
      - 💀 **Death Notes**: Red & black hazard notes—let them pass safely or get instantly KO'd on hit!
      - ⚡ **Random Speeds**: Dynamic scroll speed surges & slowdowns with advance countdown warning indicators and animated highway chevrons.
      - 👻 **Ghost Fade**: Notes cloak and fade invisible before reaching your catchers.
      - 🌊 **Wave Notes**: Notes weave side-to-side in a sine wave down the highway.
      - 🩸 **Vampire Drain**: Constant HP drain during active beats—keep hitting notes to survive.
      - 🔥 **Overdrive**: Unleashes dense 16th bullet streams, stairs, and extra multi-note chords.
      - 💥 **Sudden Death**: 1 Miss or Ghost Spam = Instant KO.
- **Music-Synced Visualizer Background**:
  - Full-screen WebAudio spectrum & beat-synced visualizer background that shifts colors on every beat/measure and cycles through 4 geometric pattern modes on musical phrase changes.
- **Strict Anti-Spam Mechanics**:
  - **No Ghost Tapping**: Pressing a lane key with no note in the catch window triggers a **Ghost Whiff** (resets combo, deducts score & health, and lowers accuracy).
  - **Bar Jam Lockout**: Rapid empty-lane mashing fills the **No-Spam Guard** meter and temporarily **jams** the spammed catcher bar(s).
- **Full Customization Settings (Persisted in `localStorage`)**:
  - **Note Shapes**: **Glossy Bar**, **Jelly Orb**, **Crystal Gem**, and **Funk Arrow** (`◀ ▼ ▲ ▶`).
  - **Note Color Palettes**: **Candy Classic**, **Cyber Neon**, **Pastel Pop**, **Solar Sunset**, or **2-Hand Split**.
  - **Independent Volume Controls** & **Dark / Light Modes**.

## Controls

| Key | Action |
| :--- | :--- |
| `D` `F` `J` `K` | Activate 4-Key Catcher Receptors |
| `S` `D` `F` `J` `K` `L` | Activate 6-Key Catcher Receptors |
| `Enter` / `Space` | Open Play Menu (from Home) / Start Run (from Play Menu) |
| `Esc` | Close Modal / Pause / Resume |
| `R` | Quick Retry with Current Play Setup |
| `M` | Mute / Unmute Sound |

## Run Locally

```bash
npm install
npm run dev
```

Build production bundle:

```bash
npm run build
```
