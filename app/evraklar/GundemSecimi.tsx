"use client";

import OzelGundemHavuzu from "./OzelGundemHavuzu";
import { useState } from "react";
import { gundemler } from "./gundemler";

export default function GundemSecimi({
  type,
  value,
  onChange,
}: {
  type: string;
  value: string;
  onChange: (value: string) => void;
}) {
  const [newItem, setNewItem] = useState("");
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [editIndex, setEditIndex] = useState<number | null>(null);
  const [editText, setEditText] = useState("");

  const items = value.split("\n").map((x) => x.trim()).filter(Boolean);
  const pool = gundemler[type] ?? [];
  const editing = editIndex !== null;

  function save(next: string[]) {
    onChange(next.join("\n"));
  }

  function move(from: number, to: number) {
    if (editing || from === to || to < 0 || to >= items.length) return;
    const next = [...items];
    const [item] = next.splice(from, 1);
    next.splice(to, 0, item);
    save(next);
  }

  const buttonClass =
    "rounded-lg border px-3 py-2 text-sm disabled:opacity-40";

  return (
    <div className="rounded-xl border bg-slate-50 p-4">
      <h3 className="font-semibold">Toplantı gündemi</h3>

      <div className="mt-3 flex gap-2">
        <button
          type="button"
          disabled={editing}
          onClick={() => save([...new Set([...items, ...pool])])}
          className={buttonClass}
        >
          Hepsini seç
        </button>
        <button
          type="button"
          disabled={editing}
          onClick={() => save([])}
          className={buttonClass}
        >
          Seçimleri temizle
        </button>
      </div>

      <div className="mt-4 grid gap-2">
        {pool.map((item) => (
          <label key={item} className="flex items-start gap-3 text-sm">
            <input
              type="checkbox"
              disabled={editing}
              checked={items.includes(item)}
              className="mt-1"
              onChange={(event) =>
                save(
                  event.target.checked
                    ? [...items, item]
                    : items.filter((x) => x !== item)
                )
              }
            />
            <span>{item}</span>
          </label>
        ))}
      </div>

<OzelGundemHavuzu
  documentType={type}
  onUse={(template) => {
    if (editing) return;

    const agenda = template.agenda.trim();
    if (!items.includes(agenda)) {
      save([...items, agenda]);
    }
  }}
/>
      <h4 className="mt-6 font-semibold">Seçilen gündemlerin sırası</h4>
      <p className="mt-1 text-sm text-slate-600">
        Tutamaçtan sürükleyerek veya oklarla sıralayın.
      </p>

      <ol className="mt-3 space-y-3">
        {items.map((item, index) => (
          <li
            key={index}
            onDragOver={(event) => event.preventDefault()}
            onDrop={(event) => {
              event.preventDefault();
              if (dragIndex !== null) move(dragIndex, index);
              setDragIndex(null);
            }}
            className="rounded-xl border bg-white p-3"
          >
            <div className="flex flex-wrap items-center gap-2">
              <span
                draggable={!editing}
                onDragStart={(event) => {
                  setDragIndex(index);
                  event.dataTransfer.effectAllowed = "move";
                  event.dataTransfer.setData("text/plain", String(index));
                }}
                onDragEnd={() => setDragIndex(null)}
                title="Sürükleyerek sırala"
                className="cursor-grab select-none px-2 text-xl"
              >
                ⠿
              </span>

              <span className="font-semibold">{index + 1}.</span>
              <span className="min-w-0 flex-1 wrap-break-word">{item}</span>

              <button
                type="button"
                disabled={editing || index === 0}
                onClick={() => move(index, index - 1)}
                aria-label="Yukarı taşı"
                className={buttonClass}
              >
                ↑
              </button>
              <button
                type="button"
                disabled={editing || index === items.length - 1}
                onClick={() => move(index, index + 1)}
                aria-label="Aşağı taşı"
                className={buttonClass}
              >
                ↓
              </button>
              <button
                type="button"
                disabled={editing}
                onClick={() => {
                  setEditIndex(index);
                  setEditText(item);
                }}
                className={buttonClass}
              >
                Düzenle
              </button>
              <button
                type="button"
                disabled={editing}
                onClick={() => save(items.filter((_, i) => i !== index))}
                className={`${buttonClass} text-red-600`}
              >
                Sil
              </button>
            </div>

            {editIndex === index && (
              <div className="mt-3">
                <input
                  autoFocus
                  aria-label="Gündem maddesini düzenle"
                  value={editText}
                  maxLength={500}
                  onChange={(event) => setEditText(event.target.value)}
                  className="w-full rounded-lg border p-3"
                />
                <div className="mt-2 flex gap-2">
                  <button
                    type="button"
                    disabled={!editText.trim()}
                    onClick={() => {
                      const next = [...items];
                      next[index] = editText.trim();
                      save(next);
                      setEditIndex(null);
                    }}
                    className={buttonClass}
                  >
                    Kaydet
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditIndex(null)}
                    className={buttonClass}
                  >
                    Vazgeç
                  </button>
                </div>
              </div>
            )}
          </li>
        ))}
      </ol>

      {items.length === 0 && (
        <p className="mt-3 text-sm">Henüz gündem seçilmedi.</p>
      )}

      <label className="mt-5 block text-sm font-medium">
        Yeni gündem maddesi
        <input
          value={newItem}
          disabled={editing}
          maxLength={500}
          onChange={(event) => setNewItem(event.target.value)}
          className="mt-1 block w-full rounded-lg border bg-white p-3"
          onKeyDown={(event) => {
            if (event.key === "Enter") event.preventDefault();
          }}
        />
      </label>

      <button
        type="button"
        disabled={editing || !newItem.trim()}
        onClick={() => {
          const text = newItem.trim();
          if (!items.includes(text)) save([...items, text]);
          setNewItem("");
        }}
        className="mt-2 rounded-lg bg-blue-600 px-4 py-2 text-white disabled:opacity-40"
      >
        Kaydet ve gündeme ekle
      </button>
    </div>
  );
}