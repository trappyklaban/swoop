<p align="center">
  <img src="assets/icon.png" alt="Swoop Logo" width="96" height="96" />
</p>

<h1 align="center">Swoop</h1>

<p align="center">
  <strong>Simple, fast desktop app for downloading video &amp; audio from YouTube, Shorts, TikTok, Instagram Reels, and 1,000+ sites.</strong>
</p>

<p align="center">
  <a href="README.md"><strong>🇬🇧 English</strong></a> · <a href="README.cs.md">🇨🇿 Česky</a>
</p>

<p align="center">
  <a href="https://github.com/trappyklaban/swoop/releases/latest">
    <img src="https://img.shields.io/github/v/release/trappyklaban/swoop?style=flat-square&color=2563EB&label=Download" alt="Latest Release" />
  </a>
  <img src="https://img.shields.io/badge/Electron-35-47848F?style=flat-square&logo=electron&logoColor=white" alt="Electron" />
  <img src="https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=black" alt="React" />
  <img src="https://img.shields.io/badge/TypeScript-5-3178C6?style=flat-square&logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Powered%20by-yt--dlp-FF0000?style=flat-square" alt="yt-dlp" />
  <img src="https://img.shields.io/badge/License-MIT-22C55E?style=flat-square" alt="MIT License" />
</p>

---

## ✨ Preview

<table>
  <tr>
    <td><img src="assets/preview-dark.png" alt="Swoop Dark Mode (EN)" /></td>
    <td><img src="assets/preview-light.png" alt="Swoop Light Mode (CZ)" /></td>
  </tr>
  <tr>
    <td align="center"><sub>Dark mode · English</sub></td>
    <td align="center"><sub>Light mode · Čeština</sub></td>
  </tr>
</table>

---

## 🚀 Features

- 🎬 **Video & Audio** — Download MP4 videos (`Best`, `1080p`, `720p`, `480p`) or extract clean audio (`MP3`, `M4A`).
- 🌐 **1,000+ Supported Sites** — Works out of the box with **YouTube**, **YouTube Shorts**, **TikTok**, **Instagram Reels**, **X / Twitter**, Reddit, Vimeo, SoundCloud, and more via `yt-dlp`.
- ⚡ **Zero Manual Setup** — Bundles `ffmpeg` automatically and fetches the latest `yt-dlp` binary on first launch.
- 🌍 **Czech & English UI** — Switch between **CZ** and **EN** anytime with one click.
- 🌗 **Light & Dark Themes** — Clean, distraction-free interface designed to stay out of your way.
- 📋 **One-Click Paste & Live Queue** — Paste a link, preview thumbnail & duration, track live speed/ETA, cancel or retry, and jump straight to the downloaded file.

---

## ⬇️ Download (Windows)

Grab the latest ready-to-use build from **[GitHub Releases](https://github.com/trappyklaban/swoop/releases/latest)**:

- **Installer:** `Swoop-Setup-1.0.0.exe` — standard Windows installer with Start Menu & Desktop shortcuts
- **Portable:** `Swoop-Portable-1.0.0.exe` — run directly without installation

> No extra setup needed — `ffmpeg` is bundled and `yt-dlp` downloads automatically on first launch.

---

## 🛠️ Run from Source

### Prerequisites
- [Node.js](https://nodejs.org/) 20 or newer

### Run in Development
```bash
git clone https://github.com/trappyklaban/swoop.git
cd swoop
npm install
npm run dev
```

### Build Windows Installer / Portable `.exe`
```bash
npm run build:win
```
The packaged app will be generated inside the `release/` folder.

> **Note for npm 11+ / Node 26 users:** If npm skips native postinstall scripts on `npm install`, approve them with `npm install-scripts approve electron esbuild ffmpeg-static sharp` and re-run install.

---

## 🧩 Tech Stack

- **Desktop Shell:** Electron 35 (context-isolated preload IPC)
- **UI:** React 19, TypeScript, Tailwind CSS, Lucide Icons, Plus Jakarta Sans
- **Media Engine:** [`yt-dlp`](https://github.com/yt-dlp/yt-dlp) + [`ffmpeg-static`](https://github.com/eugeneware/ffmpeg-static)

---

## 📄 Disclaimer & License

Swoop is intended for downloading content you own, have permission to download, or that is freely available under an open license. Please respect the terms of service of the platforms you use and copyright laws in your country.

Released under the [MIT License](LICENSE).
