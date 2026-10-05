"use client";
import SectionMenu from "../../components/SectionMenu";
import ReturnLink from "../../components/ReturnLink";
import PageHeader from "../../components/PageHeader";

import { useState } from "react";

type DocumentItem = {
  id: string;
  name: string;
  status: "Hazırlanmadı" | "Hazır" | "Teslim edildi";
};

type Folder = {
  year: string;
  period: string;
  documents: DocumentItem[];
};

export default function TeslimPage() {
  const [folders, setFolders] = useState<Folder[]>([]);
  const [year, setYear] = useState("2026–2027");
  const [period, setPeriod] = useState("1. dönem sonu");
  const [name, setName] = useState("");

  const folder = folders.find(
    (item) => item.year === year && item.period === period
  );
  const documents = folder?.documents ?? [];

  function updateDocuments(
    update: (items: DocumentItem[]) => DocumentItem[]
  ) {
    setFolders((current) => {
      const existing = current.find(
        (item) => item.year === year && item.period === period
      );

      if (!existing) {
        return [
          ...current,
          { year, period, documents: update([]) },
        ];
      }

      return current.map((item) =>
        item.year === year && item.period === period
          ? { ...item, documents: update(item.documents) }
          : item
      );
    });
  }

  return (
    <main className="mx-auto max-w-4xl p-6">
      <PageHeader actions={<ReturnLink fallbackHref="/evraklar" className="ui-button ui-button-secondary">← Geri</ReturnLink>} title="Teslim Dosyası" description="Okulunuzun istediği evrakları dönem ve öğretim yılına göre listeleyin." icon="documents"/>

      <div className="mt-6"><SectionMenu groups={[{title:"Hazır Teslim Evrakları",items:[{id:"ders-kesim",title:"Ders Kesim Tutanağı",href:"/evraklar/teslim/ders-kesim",icon:"documents"},{id:"sinav-teslim",title:"Yazılı Kâğıtları Teslim Tutanağı",href:"/evraklar/teslim/sinav-teslim",icon:"documents"},{id:"tasnifli-teslim",title:"Tasnifli Yazılı Teslim Tutanağı",href:"/evraklar/teslim/tasnifli-teslim",icon:"documents"},{id:"tatil-adresi",title:"Yaz Tatili Adres Dilekçesi",href:"/evraklar/teslim/tatil-adresi",icon:"documents"}]}]}/></div>
<div className="mt-6 grid gap-4 rounded-2xl border bg-white p-5">
        <label>
          Öğretim yılı
          <select
            value={year}
            onChange={(event) => setYear(event.target.value)}
            className="mt-1 block w-full rounded-lg border p-3"
          >
            {["2025–2026", "2026–2027", "2027–2028", "2028–2029"].map(
              (value) => <option key={value}>{value}</option>
            )}
          </select>
        </label>

        <label>
          Teslim dönemi
          <select
            value={period}
            onChange={(event) => setPeriod(event.target.value)}
            className="mt-1 block w-full rounded-lg border p-3"
          >
            <option>1. dönem sonu</option>
            <option>2. dönem sonu</option>
            <option>Sene sonu</option>
          </select>
        </label>

        <form
          className="flex flex-wrap gap-2"
          onSubmit={(event) => {
            event.preventDefault();
            const trimmed = name.trim();
            if (!trimmed) return;

            const id = crypto.randomUUID();
            updateDocuments((items) => [
              ...items,
              { id, name: trimmed, status: "Hazırlanmadı" },
            ]);
            setName("");
          }}
        >
          <input
            required
            maxLength={150}
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="Teslim edilecek evrakın adı"
            aria-label="Evrak adı"
            className="min-w-0 flex-1 rounded-lg border p-3"
          />
          <button
            type="submit"
            className="rounded-lg bg-blue-600 px-4 py-3 text-white"
          >
            Listeye ekle
          </button>
        </form>

        {documents.length === 0 ? (
          <p className="text-sm text-slate-500">
            Bu dönem için henüz evrak eklenmedi.
          </p>
        ) : (
          <ul className="divide-y">
            {documents.map((item) => (
              <li
                key={item.id}
                className="flex flex-wrap items-center gap-3 py-3"
              >
                <span className="flex-1">{item.name}</span>

                <select
                  value={item.status}
                  aria-label={`${item.name} durumu`}
                  onChange={(event) => {
                    const status = event.target.value as DocumentItem["status"];
                    updateDocuments((items) =>
                      items.map((document) =>
                        document.id === item.id
                          ? { ...document, status }
                          : document
                      )
                    );
                  }}
                  className="rounded-lg border p-2"
                >
                  <option>Hazırlanmadı</option>
                  <option>Hazır</option>
                  <option>Teslim edildi</option>
                </select>

                <button
                  type="button"
                  onClick={() =>
                    updateDocuments((items) =>
                      items.filter((document) => document.id !== item.id)
                    )
                  }
                  className="text-sm text-red-600"
                >
                  Listeden çıkar
                </button>
              </li>
            ))}
          </ul>
        )}

        <p className="text-sm text-amber-700">
          Bu ilk sürümde teslim listesi geçicidir; sayfa kapatılır veya
          yenilenirse silinir. Buluta kaydetme sonraki adımda eklenecek.
        </p>
      </div>
    </main>
  );
}