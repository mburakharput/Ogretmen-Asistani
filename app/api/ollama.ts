import { execFile } from "node:child_process";

const OLLAMA_URL = "http://127.0.0.1:11434";

const OLLAMA_APP_EXE = process.env.LOCALAPPDATA
  ? `${process.env.LOCALAPPDATA}\\Programs\\Ollama\\ollama app.exe`
  : "ollama app.exe";

let startingOllama: Promise<void> | null = null;

async function ollamaIsRunning() {
  try {
    const response = await fetch(`${OLLAMA_URL}/api/tags`, {
      signal: AbortSignal.timeout(1500),
      cache: "no-store",
    });

    return response.ok;
  } catch {
    return false;
  }
}

async function waitForOllama(timeoutMs = 30000) {
  const startedAt = Date.now();

  while (Date.now() - startedAt < timeoutMs) {
    if (await ollamaIsRunning()) {
      return;
    }

    await new Promise((resolve) => setTimeout(resolve, 500));
  }

  throw new Error(
    "Ollama otomatik başlatılamadı. Ollama kurulumunu kontrol edin."
  );
}

async function startOllama() {
  if (process.platform !== "win32") {
    throw new Error("Yerel yapay zekâ servisi çalışmıyor.");
  }

  if (await ollamaIsRunning()) {
    return;
  }

  await new Promise<void>((resolve, reject) => {
    const child = execFile(
      OLLAMA_APP_EXE,
      ["--hide", "--fast-startup"],
      {
        windowsHide: true,
      },
      (error) => {
        if (error && !startingOllama) {
          reject(error);
        }
      }
    );

    child.unref();

    waitForOllama()
      .then(resolve)
      .catch(reject);
  });
}

export async function ensureOllama() {
  if (await ollamaIsRunning()) {
    return;
  }

  if (!startingOllama) {
    startingOllama = startOllama().finally(() => {
      startingOllama = null;
    });
  }

  await startingOllama;
}

export async function ollamaFetch(
  path: string,
  init: RequestInit = {}
) {
  await ensureOllama();

  return fetch(`${OLLAMA_URL}${path}`, init);
}