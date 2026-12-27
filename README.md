# System — Daily Strength & Habit Progression

> A mobile-first bodyweight fitness habit tracker and RPG progression system inspired by *Solo Leveling*. Turn daily workouts, steps, and recovery habits into stats, gear, dungeon clears, and streaks—completely offline-first with automatic Android OTA updates.

<p align="center">
  <img alt="React 19" src="https://img.shields.io/badge/React-19-0ea5e9?style=flat-square&logo=react&logoColor=white" />
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-7-3178c6?style=flat-square&logo=typescript&logoColor=white" />
  <img alt="Vite" src="https://img.shields.io/badge/Vite-8-646cff?style=flat-square&logo=vite&logoColor=white" />
  <img alt="Tailwind CSS" src="https://img.shields.io/badge/Tailwind_CSS-4-38bdf8?style=flat-square&logo=tailwindcss&logoColor=white" />
  <img alt="Capacitor Android" src="https://img.shields.io/badge/Capacitor-Android-119eff?style=flat-square&logo=capacitor&logoColor=white" />
  <a href="https://kaechesbord.github.io/sololeveling_system_irl/">
    <img alt="Live Web App" src="https://img.shields.io/badge/GitHub_Pages-Live-06b6d4?style=flat-square&logo=githubpages&logoColor=white" />
  </a>
</p>

<p align="center">
  <a href="https://kaechesbord.github.io/sololeveling_system_irl/"><strong>Launch Web App</strong></a>
  ·
  <a href="#screenshots">Screenshots</a>
  ·
  <a href="#features">Features</a>
  ·
  <a href="#android--ota-auto-updates">Android &amp; OTA Updates</a>
  ·
  <a href="#local-development">Local Development</a>
</p>

---

## Screenshots

<table>
  <tr>
    <td align="center" width="33%">
      <img src="docs/screenshots/daily-quest.jpg" alt="Daily Quest Screen" width="230" /><br />
      <strong>Daily Quest</strong><br />
      <sub>Midnight timer, streak bonus, rest countdown &amp; pocket sensor</sub>
    </td>
    <td align="center" width="33%">
      <img src="docs/screenshots/status-loadout.jpg" alt="Status and Equipped Gear Screen" width="230" /><br />
      <strong>Status &amp; Loadout</strong><br />
      <sub>5 core stats, gear bonuses, active title &amp; fatigue readout</sub>
    </td>
    <td align="center" width="33%">
      <img src="docs/screenshots/system-shop.jpg" alt="System Shop Screen" width="230" /><br />
      <strong>System Shop</strong><br />
      <sub>Level-locked gear, 50% sell-back &amp; categorized tabs</sub>
    </td>
  </tr>
  <tr>
    <td align="center" colspan="3">
      <table>
        <tr>
          <td align="center" width="50%">
            <img src="docs/screenshots/instant-dungeons.jpg" alt="Instant Dungeons Screen" width="230" /><br />
            <strong>Instant Dungeons</strong><br />
            <sub>Optional zero-penalty grind gates with live countdown</sub>
          </td>
          <td align="center" width="50%">
            <img src="docs/screenshots/ota-updater.jpg" alt="System Update OTA Gate Screen" width="230" /><br />
            <strong>OTA System Update</strong><br />
            <sub>Launcher-style bundle download &amp; auto-reload on Android</sub>
          </td>
        </tr>
      </table>
    </td>
  </tr>
</table>

---

## Features

### Daily Quest & Unified Countdown Timer
- **4 Balanced Daily Slots** — `Push`, `Pull / Posterior`, `Legs / Core`, and `Cardio / Run` scaling with your Hunter level, paired with a live midnight rollover countdown.
- **Timestamp-Accurate Countdown Timer** — Shared across all timed exercises (Plank, Wall Sit, Dead Hang, Stretching, and Penalty Mobility) using `endTime` delta tracking and **Screen Wake Lock** so timers stay exact even when the screen dims or switches tabs. Includes an optional 5-second prep countdown, `5..1` final tick cues, completion chime, haptic vibration, and automatic rep/duration logging.
- **Inline Rest Timer** — Built into strength exercise cards (base `60s`, reduced by Agility down to `20s`). Completing a full rest grants bonus `+VIT` / `+XP`.
- **Daily Habits** — Track `2L+ Water` and `7h+ Sleep` to grow Intelligence (`INT`).

### Pocket-Optimized Cardio Sensors
- **Running Pedometer & Jump Rope Modes** — Real-time motion tracking with Wake Lock, pocket standby/resume audio cues, and milestone alerts at `25%`, `50%`, `75%`, and `100%`.
- **Native Android Foreground Service** — Keeps step tracking responsive when your phone stays locked in your pocket during runs or recovery walks.

### Penalty Zone & Fatigue Shields
- **Fatigue Shield Protection** — Missing a day triggers Vitality-scaled shields, Recovery Rest Passes, or Stealth Stones before sending you to the Penalty Zone.
- **Sensor-Driven Recovery** — Clear Penalty Quests with a **10-minute Mobility countdown** (manual fallback available) and a **1,500-step Pocket Recovery Walk**.
- **Redemption Mechanics** — Complete same-day recovery to salvage 50% of your streak, or risk escalating Day-2 penalties.

### Instant Dungeons & Dimensional Gates
- **Repeatable Instant Dungeons** — Optional, zero-penalty extra training tiers with a **2/day Fatigue soft cap** on full XP rewards and safe retreat at any time:
  - **E-Rank — Goblin Hideout**: Quick warmup with squats, push-ups, and a timed plank.
  - **D-Rank — Abandoned Subway**: Cardio run using jump rope or 1,000 pocket-tracked steps.
  - **C-Rank — Wolf Den**: Endurance session with 2 strength rounds and a 60s plank.
- **Random Gates & Boss Raids** — Perception-driven Dimensional Gate spawns (E–S Rank & Red Gates), Boss Raid encounters, and `Instance Dungeon Keys`.

### System Shop & Gear Loadout
- **4 Categorized Tabs** — `Weapons`, `Armor / Accessories`, `Keys & Dungeons`, and `Consumables`.
- **Level-Locking & 50% Sell-Back** — Equipment unlocks from **Lv. 10 (C-Rank)** to **Lv. 65 (S-Rank Mythic)** and can be sold back for 50% of its Gold cost when unequipped.
- **Equipable Gear & Set Bonuses** — Includes iconic *Solo Leveling* weapons (*Kasaka's Venom Fang*, *Knight Killer*, *Baruka's Dagger*, *Demon King's Daggers*, *Kamish's Wrath*), armor (*High Knight's Chestplate*, *Red Knight's Helmet*), the 3-piece *Demon King* accessory set, plus consumables (*XP Potion*, *Blessed Loot Box*, *Mana Potion*, *Stealth Stone*, *Elixir of Life*).

### Audio, Localization & Themes
- **Synthesized Web Audio & Haptics** — High-gain System alerts, countdown ticks, milestone chimes, completion fanfare, and a master volume slider.
- **Full Localization** — Instant switching between **English (EN)** and **Bosnian (BS)**.
- **Themes** — Dark, Light, and an unlockable Shadow Monarch violet theme.
- **4-Tab Navigation** — Focused single-player layout (`Quest`, `Status`, `Shop`, `System`) with the leaderboard cleanly decoupled for a future server release.

<details>
<summary><strong>Spoiler: Hidden Mechanic</strong></summary>

If you naturally keep training after finishing 100% of your Daily Quest, the System silently tracks your extra effort in the background with zero pre-trigger UI hints. Reaching **200% of every Daily Quest target** in the same calendar day triggers the hidden **Secret Quest: *Courage of the Weak***:

- High-priority System alert chime and double haptic vibration.
- **+100% bonus XP & Gold** relative to that day's Daily Clear reward.
- **1× Blessed Loot Box** added directly to your inventory.
- Unlocks the hidden permanent title **"One Who Breaks Their Limits"** (`+5%` XP from all workouts) on first completion.

</details>

---

## Tech Stack

- **Frontend**: React 19, TypeScript, Vite 8, Tailwind CSS 4, Framer Motion (`motion`), Lucide Icons
- **Mobile Runtime**: Capacitor 9 (Android) with `@capacitor/haptics`, `@capacitor/local-notifications`, and `@capgo/capacitor-updater`
- **Persistence**: Offline-first `localStorage` with full **JSON export/import** and compact **`SOLO1:`** backup codes
- **Audio**: Zero-asset procedural Web Audio API synthesizer

---

## Android & OTA Auto-Updates

The Android build includes a **launcher-style Boot/Update Gate** powered by `@capgo/capacitor-updater`:

1. On launch, the app checks **GitHub Pages (`version.json`)** first and falls back to the **GitHub Releases API** if unreachable.
2. When a newer web bundle is detected, a sleek **System Update** screen displays download progress, applies the new bundle, and reloads automatically—no manual APK reinstall needed.
3. On boot, `notifyAppReady()` confirms the bundle loaded cleanly to prevent unwanted rollbacks.
4. Native APKs are built and permanently signed via **GitHub Actions** with ProGuard/R8 rules preserving `androidx.work`, `androidx.room.RoomDatabase`, and `ee.forgr.capacitor_updater`.

---

## Local Development

```bash
# Install dependencies
npm install

# Start the Vite dev server (http://localhost:3000)
npm run dev

# Type-check with TypeScript
npm run lint

# Build for production
npm run build

# Preview production build
npm run preview
