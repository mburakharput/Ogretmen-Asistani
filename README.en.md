<p align="center">
  <img src="public/ogretmen-asistani-icon.png" alt="Öğretmen Asistanı Logo" width="96" height="96" />
</p>

<h1 align="center">Öğretmen Asistanı (Teacher Assistant)</h1>

<p align="center">
  <strong>A 100% local Windows desktop application for exam creation, listening assessments, Maarif Model templates, official school documents, and classroom management.</strong>
</p>

<p align="center">
  <a href="README.md"><img src="docs/readme-assets/tr.svg" width="24" height="16" alt="" />&nbsp; Türkçe</a> · <a href="README.en.md"><img src="docs/readme-assets/gb.svg" width="24" height="16" alt="" />&nbsp; English</a>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Next.js-16-000000?logo=nextdotjs&logoColor=white" alt="Next.js" />
  <img src="https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black" alt="React" />
  <img src="https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/SQLite-Local-003B57?logo=sqlite&logoColor=white" alt="SQLite" />
  <img src="https://img.shields.io/badge/Electron-Desktop-47848F?logo=electron&logoColor=white" alt="Electron" />
  <img src="https://img.shields.io/badge/Platform-Windows-0078D6?logo=windows&logoColor=white" alt="Windows" />
  <img src="https://img.shields.io/badge/License-MIT-indigo" alt="MIT License" />
</p>

---

## Key Features

- **100% Local Data (No Supabase, No Cloud):** All classes, students, exams, preferences, and uploaded files are stored locally under `%APPDATA%\OgretmenAsistani\` using SQLite (`ogretmen-asistani.db`) and a local file archive (`dosyalar\`). No cloud account, external backend, or login screen is required.
- **No Browser Extension Data Transfer:** All inbound and outbound data transfer via browser extensions has been completely removed and disabled for privacy and security. e-Okul workflows rely strictly on manual local file import/export.
- **Universal File Format Support (up to 25 MB):** Student rosters, annual/daily plans, exams, MEB scenarios, book/parent sheets, and committee/Maarif archives support `PDF`, `DOCX`, `XLSX`, `XLS`, `ODS`, `CSV`, `TSV`, `TXT`, `MD`, and `RTF` (plus `JPG`, `PNG`, and `WEBP` where applicable).
- **Exam & Material Creation:** Step-by-step exam preparation workflow (covered outcomes → MEB scenarios → scope check → exam wizard), QR-coded exam papers, and Word/PDF/Excel exports.
- **Maarif Model Template Studio:** Editable templates aligned with Grade 5–8 Turkish language themes and official learning outcomes, automatically populating school, teacher, and student info from local settings and uploaded annual plans.
- **Official Petitions, Minutes & Ceremony Docs:** Two-level cascading Turkish ready-made reason selectors, standard official formatting preview, and automatic school/signature population from Settings.
- **Listening Assessments & Local AI:** Optional local **VoxCPM2** audio generation and offline question suggestions powered by **Ollama / Qwen3**.
- **Integrity & Backup Security:** SHA-256 verified full local backup/restore and Ed25519 signed update verification architecture.

---

## Installation & Development

> **Requirements:** Node.js 24+, Windows 10/11

```powershell
git clone https://github.com/mburakharput/Ogretmen-Asistani.git
cd Ogretmen-Asistani
npm install
```

### Quick Start (Windows)
```powershell
.\baslat.bat
```
*(Builds the production bundle on first run if needed, then launches quickly via `npm run start` and opens `http://localhost:3000` in your browser.)*

### Development & Verification Commands
```powershell
npx tsc --noEmit
npm run lint
npm test
npm run build
```

### Windows Application Build
```powershell
.\build-windows.ps1 -Version 1.0.19
```

---

## Project Structure

```text
Ogretmen-Asistani/
├── app/                # Next.js App Router pages, modules, and local API routes
├── desktop/            # Electron shell, local SQLite/file layer, backups, and tests
├── lib/                # Business logic, template assets, and helper services
├── utils/              # Local database adapters (utils/local-db) and shared utilities
├── public/             # Static assets, PDF worker, and Maarif theme template packs
├── docs/               # Technical documentation (including YEREL-MASAUSTU-GECIS.md)
├── baslat.bat          # Fast (production) local launcher
└── build-windows.ps1   # Windows build script
```

---

## Downloads & Releases

Published Windows installer packages for end users are distributed in the central [Software Releases](https://github.com/mburakharput/Software-Releases) repository.

---

## License

This project is licensed under the [MIT License](LICENSE).
