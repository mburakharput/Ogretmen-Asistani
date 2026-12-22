<p align="center">
  <img src="public/ogretmen-asistani-icon.png" alt="Öğretmen Asistanı Logo" width="96" height="96" />
</p>

<h1 align="center">Öğretmen Asistanı</h1>

<p align="center">
  <strong>A modern Windows desktop application for exam preparation, listening assessments, class-specific outputs, and teacher workflows.</strong>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Next.js-16-000000?logo=nextdotjs&logoColor=white" alt="Next.js" />
  <img src="https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black" alt="React" />
  <img src="https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Electron-Desktop-47848F?logo=electron&logoColor=white" alt="Electron" />
  <img src="https://img.shields.io/badge/Platform-Windows-0078D6?logo=windows&logoColor=white" alt="Windows" />
  <img src="https://img.shields.io/badge/License-MIT-indigo" alt="MIT License" />
</p>

<p align="center">
  <a href="README.md"><img src="https://img.shields.io/badge/Dil-Türkçe-E30A17?style=for-the-badge" alt="Türkçe" /></a>
  <a href="README.en.md"><img src="https://img.shields.io/badge/Language-English-2563EB?style=for-the-badge" alt="English" /></a>
</p>

---

## Key Features

- **Exam & Material Preparation:** Class-specific exam papers, PDF/Word (`.docx`) and Excel (`.xlsx`) import/export, and QR-coded outputs.
- **Listening Exams & Local Text-to-Speech:** Listening exam creation with optional local **VoxCPM2** text-to-speech support.
- **Local AI Question Suggestions:** Generate question suggestions without relying on an internet connection through local **Ollama / Qwen3** integration.
- **e-Okul Extension Bridge:** Secure student roster and class synchronization with the [e-Okul Assistant Extension](https://github.com/mburakharput/e-Okul-Yardimcisi-Eklentisi), developed in a separate repository.
- **Signed Update Security:** Secure in-app update architecture with Ed25519 signature verification and SHA-256 integrity checks.

---

## Installation & Development

> **Requirements:** Node.js 24+, Windows 10/11 (for Electron desktop builds)

```powershell
git clone https://github.com/mburakharput/Ogretmen-Asistani.git
cd Ogretmen-Asistani
npm ci
```

### Development & Verification Commands
```powershell
npx tsc --noEmit
npm run lint
npm run build
node --test desktop/tests/*.test.cjs
```

### Windows Application Build
```powershell
.\build-windows.ps1 -Version 1.0.19
```
*(For detailed build and packaging instructions, see [WINDOWS-DERLEME.md](WINDOWS-DERLEME.md).)*

---

## Project Structure

```text
Ogretmen-Asistani/
├── app/                # Next.js App Router pages and API routes
├── desktop/            # Electron desktop shell, update verification, and tests
├── lib/                # Business logic and helper services
├── utils/              # Document processing, exports, and shared utilities
├── supabase/           # Database schemas and migrations
├── docs/               # Technical documentation
├── baslat.bat          # Quick launcher
└── build-windows.ps1   # Windows build script
```

---

## Download & Distribution

Published Windows installer packages for end users are available in the central [Software Releases](https://github.com/mburakharput/Software-Releases) repository.

---

## License

This project is licensed under the [MIT License](LICENSE).
