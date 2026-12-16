<p align="center">
  <img src="assets/icon.png" alt="Logo Swoop" width="96" height="96" />
</p>

<h1 align="center">Swoop</h1>

<p align="center">
  <strong>Jednoduchá a rychlá desktopová aplikace pro stahování videí a zvuku z YouTube, Shorts, TikTok, Instagram Reels a 1 000+ dalších webů.</strong>
</p>

<p align="center">
  <a href="README.md">🇬🇧 English</a> · <a href="README.cs.md"><strong>🇨🇿 Česky</strong></a>
</p>

<p align="center">
  <a href="https://github.com/trappyklaban/swoop/releases/latest">
    <img src="https://img.shields.io/github/v/release/trappyklaban/swoop?style=flat-square&color=2563EB&label=St%C3%A1hnout" alt="Nejnovější verze" />
  </a>
  <img src="https://img.shields.io/badge/Electron-35-47848F?style=flat-square&logo=electron&logoColor=white" alt="Electron" />
  <img src="https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=black" alt="React" />
  <img src="https://img.shields.io/badge/TypeScript-5-3178C6?style=flat-square&logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Jádro-yt--dlp-FF0000?style=flat-square" alt="yt-dlp" />
  <img src="https://img.shields.io/badge/Licence-MIT-22C55E?style=flat-square" alt="MIT Licence" />
</p>

---

## ✨ Ukázka aplikace

<table>
  <tr>
    <td><img src="assets/preview-light.png" alt="Swoop světlý režim (CZ)" /></td>
    <td><img src="assets/preview-dark.png" alt="Swoop tmavý režim (EN)" /></td>
  </tr>
  <tr>
    <td align="center"><sub>Světlý režim · Čeština</sub></td>
    <td align="center"><sub>Tmavý režim · English</sub></td>
  </tr>
</table>

---

## 🚀 Hlavní funkce

- 🎬 **Video i zvuk** — Stahuj videa v MP4 (`Nejlepší`, `1080p`, `720p`, `480p`) nebo jen čistou zvukovou stopu (`MP3`, `M4A`).
- 🌐 **Podpora 1 000+ webů** — Funguje s **YouTube**, **YouTube Shorts**, **TikTok**, **Instagram Reels**, **X / Twitter**, Reddit, Vimeo, SoundCloud a stovkami dalších díky `yt-dlp`.
- ⚡ **Bez složitého nastavování** — `ffmpeg` je přibalen automaticky a `yt-dlp` si aplikace při prvním spuštění sama stáhne.
- 🌍 **Čeština i angličtina** — Přepnutí mezi **CZ** a **EN** jedním kliknutím kdykoliv v horní liště.
- 🌗 **Světlý a tmavý režim** — Čistý minimalistický design bez reklam a zbytečného balastu.
- 📋 **Chytré vložení a fronta stahování** — Vložení ze schránky, okamžitý náhled videa s délkou, živá rychlost stahování, zrušení/opakování i rychlé otevření složky.

---

## ⬇️ Stažení pro Windows

Nejnovější hotovou verzi najdeš přímo v **[GitHub Releases](https://github.com/trappyklaban/swoop/releases/latest)**:

- **Instalátor:** `Swoop-Setup-1.0.0.exe` — klasický Windows instalátor se zástupcem v nabídce Start a na ploše
- **Portable verze:** `Swoop-Portable-1.0.0.exe` — spustíš rovnou bez instalace

> Nic dalšího není potřeba instalovat — `ffmpeg` je součástí balíčku a `yt-dlp` se při prvním spuštění stáhne automaticky.

---

## 🛠️ Spuštění ze zdrojového kódu

### Požadavky
- [Node.js](https://nodejs.org/) 20 nebo novější

### Spuštění ze zdrojového kódu
```bash
git clone https://github.com/trappyklaban/swoop.git
cd swoop
npm install
npm run dev
```

### Sestavení Windows `.exe` (instalátor + portable verze)
```bash
npm run build:win
```
Hotová aplikace se uloží do složky `release/`.

> **Poznámka pro npm 11+ / Node 26:** Pokud npm při `npm install` přeskočí nativní postinstall skripty, povol je příkazem `npm install-scripts approve electron esbuild ffmpeg-static sharp`.

---

## 🧩 Použité technologie

- **Desktop:** Electron 35 (zabezpečený preload + IPC)
- **Rozhraní:** React 19, TypeScript, Tailwind CSS, Lucide Icons, Plus Jakarta Sans
- **Stahovací jádro:** [`yt-dlp`](https://github.com/yt-dlp/yt-dlp) + [`ffmpeg-static`](https://github.com/eugeneware/ffmpeg-static)

---

## 📄 Poznámka a licence

Swoop je určen pro stahování obsahu, ke kterému máš práva, souhlas autora nebo je volně dostupný pod otevřenou licencí. Respektuj podmínky použitých platforem a platné autorské právo.

Vydáno pod licencí [MIT](LICENSE).
