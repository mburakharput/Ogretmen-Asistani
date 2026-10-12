"use client";
import { useEffect, useRef, useState } from "react";
const changed = "exam-preparation-preference-changed";
export default function usePreparationPreference<T>(key: string | null) {
  const [state, setState] = useState<{ key: string; value: T | null; ready: boolean; revision: number; userId: string }>({ key: "", value: null, ready: false, revision: 0, userId: "" });
  const [busy, setBusy] = useState(false), [message, setMessage] = useState("");
  const saving = useRef(false), activeKey = useRef(key), sequence = useRef(0);
  useEffect(() => { activeKey.current = key; }, [key]);
  useEffect(() => {
    if (key === null) return;
    const preferenceKey = key;
    let alive = true;
    async function load() {
      if (saving.current) return;
      const id = ++sequence.current;
      setState(s => ({ ...s, ready: false }));
      try {
        const response = await fetch("/api/hesap-ayar?key=" + encodeURIComponent(preferenceKey), { cache: "no-store", signal: AbortSignal.timeout(35000) });
        const data = await response.json();
        if (!response.ok) throw Error(data.error);
        if (!alive || id !== sequence.current) return;
        setState({ key: preferenceKey, value: data.payload, revision: data.revision, userId: data.userId, ready: true }); setMessage("");
      } catch (error) { if (alive && id === sequence.current) setMessage(error instanceof Error ? error.message : "Kayıtlar okunamadı."); }
    }
    const refresh = (event: Event) => { if (!(event instanceof CustomEvent) || event.detail === key) void load(); };
    void load();
    window.addEventListener(changed, refresh); window.addEventListener("focus", refresh);
    return () => { alive = false; window.removeEventListener(changed, refresh); window.removeEventListener("focus", refresh); };
  }, [key]);
  const ready = key !== null && state.key === key && state.ready;
  async function save(value: T) {
    if (!ready || saving.current) return false;
    const snapshot = state;
    saving.current = true; setBusy(true); setMessage("Hesabına kaydediliyor…");
    try {
      const response = await fetch("/api/hesap-ayar", { method: "PUT", headers: { "Content-Type": "application/json" }, signal: AbortSignal.timeout(35000), body: JSON.stringify({ key: snapshot.key, revision: snapshot.revision, userId: snapshot.userId, payload: value }) });
      const result = await response.json();
      if (!response.ok) throw Error(result.error);
      if (activeKey.current !== snapshot.key) return false;
      ++sequence.current;
      setState({ ...snapshot, value, revision: result.revision }); setMessage("Hesabına kaydedildi.");
      window.dispatchEvent(new CustomEvent(changed, { detail: key }));
      return true;
    } catch (error) { if (activeKey.current === snapshot.key) setMessage(error instanceof Error ? error.message : "Kayıt kaydedilemedi."); return false; }
    finally { saving.current = false; setBusy(false); }
  }
  return { value: state.key === key ? state.value : null, userId: state.key === key ? state.userId : "", ready, busy, message, save };
}
