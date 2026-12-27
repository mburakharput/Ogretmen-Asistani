"use client";

import { downloadWord } from "../components/FormExports";

import { personRole } from "./konusmaci-adi";
import { useRef, useState } from "react";
import type { Discussion } from "./GorusmeKararlar";

type Person = {
  id: string;
  full_name: string;
  branch: string;
  role?: string;
};

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (character) => {
    const replacements: Record<string, string> = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };
    return replacements[character];
  });
}

export default function TutanakOnizleme({
  documentType,
  schoolName,
  academicYear,
  term,
  className,
  meetingDate,
  meetingPlace,
  chairId,
  people,
  discussions,
}: {
  documentType: string;
  schoolName: string;
  academicYear: string;
  term: string;
  className: string;
  meetingDate: string;
  meetingPlace: string;
  chairId: string;
  people: Person[];
  discussions: Discussion[];
}) {
  const frame = useRef<HTMLIFrameElement>(null);
  const [loadedHtml, setLoadedHtml] = useState("");

  const title =
    documentType === "zumre"
      ? "TÜRKÇE ZÜMRE ÖĞRETMENLER KURULU TOPLANTI TUTANAĞI"
      : `${className} ŞUBE ÖĞRETMENLER KURULU TOPLANTI TUTANAĞI`;

  const chair = people.find((person) => person.id === chairId);
  const date = meetingDate.split("-").reverse().join(".");
  const paragraph = (text: string) =>
    text
      .split(/\n\s*\n/)
      .filter((part) => part.trim())
      .map((part) => `<p>${escapeHtml(part).replace(/\n/g, "<br>")}</p>`)
      .join("");

  const incomplete =
    !schoolName.trim() ||
    !chair ||
    !discussions.length ||
    discussions.some(
      (item) =>
        !item.discussion.trim() ||
        !item.decision.trim() ||
        !item.speakerIds.length
    );

  const uncovered = people.filter(
    (person) =>
      !discussions.some((item) => item.speakerIds.includes(person.id))
  );

  const html = `<!doctype html>
<html lang="tr">
<head>
<meta charset="utf-8">
<title>${escapeHtml(title)}</title>
<style>
  @page {
    size: A4;
    margin: 20mm;
  }

  * {
    box-sizing: border-box;
  }

  body {
    margin: 0;
    padding: 32px;
    background: #fff;
    color: #000;
    font-family: "Times New Roman", serif;
    font-size: 12pt;
    line-height: 1.45;
  }

  .heading {
    margin: 4px 0;
    text-align: center;
    font-weight: bold;
    font-size: 12pt;
  }

  h1 {
    margin: 12px 0 22px;
    text-align: center;
    font-size: 13pt;
    line-height: 1.4;
  }

  h2 {
    margin: 24px 0 12px;
    padding-bottom: 5px;
    border-bottom: 1px solid #000;
    font-size: 12pt;
    break-after: avoid;
  }

  h3 {
    margin: 16px 0 6px;
    font-size: 12pt;
    break-after: avoid;
  }

  p {
    margin: 8px 0;
    text-align: justify;
    overflow-wrap: anywhere;
    orphans: 3;
    widows: 3;
  }

  ol {
    margin: 8px 0;
    padding-left: 24px;
  }

  li {
    margin-bottom: 7px;
    padding-left: 3px;
  }

  table {
    width: 100%;
    margin-top: 14px;
    border-collapse: collapse;
    table-layout: fixed;
    font-size: 11pt;
  }

  th,
  td {
    border: 1px solid #000;
    padding: 10px;
    text-align: left;
    vertical-align: middle;
    overflow-wrap: anywhere;
  }

  th {
    text-align: center;
    font-weight: bold;
  }

  tr {
    break-inside: avoid;
  }

  thead {
    display: table-header-group;
  }

  .signatures td {
    height: 56px;
  }

  .signature {
    padding: 0;
  }

  @media print {
  body {
    padding: 0;
  }

  .new-page {
    break-before: page;
    page-break-before: always;
    margin-top: 0;
  }
}
</style>
</head>
<body>
<p class="heading">${escapeHtml(schoolName)}</p>
<p class="heading">${escapeHtml(academicYear)} EĞİTİM ÖĞRETİM YILI</p>
<h1>${escapeHtml(title)}</h1>
<p><strong>Dönem:</strong> ${escapeHtml(term)}</p>
<p><strong>Toplantı tarihi:</strong> ${escapeHtml(date)}</p>
<p><strong>Toplantı yeri:</strong> ${escapeHtml(meetingPlace)}</p>
<p><strong>${
  documentType === "zumre" ? "Zümre Başkanı" : "Sınıf Rehber Öğretmeni"
}:</strong> ${escapeHtml(chair?.full_name ?? "")}</p>

<h2>GÜNDEM MADDELERİ</h2>
<ol>${discussions
    .map((item) => `<li>${escapeHtml(item.agenda)}</li>`)
    .join("")}</ol>

<h2>GÜNDEM MADDELERİNİN GÖRÜŞÜLMESİ</h2>
${discussions
    .map(
      (item, index) =>
        `<h3>${index + 1}. ${escapeHtml(item.agenda)}</h3>${paragraph(
          item.discussion
        )}`
    )
    .join("")}

<h2 class="new-page">ALINAN KARARLAR</h2>
${discussions
    .map(
      (item, index) =>
        `<h3>${index + 1}. ${escapeHtml(item.agenda)}</h3>${paragraph(
          item.decision
        )}`
    )
    .join("")}

<h2 class="new-page">KATILIMCILAR VE İMZALAR</h2>
<table class="signatures">
<colgroup>
  <col style="width:40%">
  <col style="width:35%">
  <col style="width:25%">
</colgroup>
<thead>
  <tr>
    <th>Ad Soyad</th>
    <th>Görevi</th>
    <th>İmza</th>
  </tr>
</thead>
<tbody>${people
  .map((person) => {
    const role = personRole(person, documentType, chairId);

    return `<tr>
      <td>${escapeHtml(person.full_name)}</td>
      <td>${escapeHtml(role)}</td>
      <td class="signature"></td>
    </tr>`;
  })
  .join("")}</tbody>
</table>
</body>
</html>`;

  function download() {
    const url = URL.createObjectURL(
      new Blob([html], { type: "text/html;charset=utf-8" })
    );
    const link = document.createElement("a");
    link.href = url;
    link.download = `${documentType}-${meetingDate}-tutanak.html`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  return (
    <section className="mt-6 rounded-xl border bg-white p-4">
      <h3 className="text-lg font-semibold">Tutanak önizlemesi</h3>

      {incomplete && (
        <p className="mt-2 text-sm text-red-700">
          İndirmeden önce okul adını, konuşmacıları, görüşmeleri ve
          kararları tamamlayın.
        </p>
      )}

      {uncovered.length > 0 && (
        <p className="mt-2 text-sm text-amber-700">
          Henüz konuşmacı olarak yer almayanlar:{" "}
          {uncovered.map((person) => person.full_name).join(", ")}
        </p>
      )}

      <div className="my-4 flex flex-wrap gap-3">
        <button
          type="button"
          disabled={incomplete || uncovered.length > 0}
          onClick={() => downloadWord(html, `${documentType}-${meetingDate}-tutanak`, false)}
          className="rounded-lg bg-emerald-600 px-4 py-2 text-white disabled:opacity-40"
        >
          Word (.docx) indir
        </button>

        <button
          type="button"
          disabled={incomplete || uncovered.length > 0}
          onClick={download}
          className="rounded-lg bg-blue-600 px-4 py-2 text-white disabled:opacity-40"
        >
          HTML indir
        </button>

        <button
          type="button"
          disabled={
            incomplete || uncovered.length > 0 || loadedHtml !== html
          }
          onClick={() => {
            frame.current?.contentWindow?.focus();
            frame.current?.contentWindow?.print();
          }}
          className="rounded-lg border px-4 py-2 disabled:opacity-40"
        >
          Yazdır / PDF kaydet
        </button>
      </div>

      <iframe
        ref={frame}
        title="Toplantı tutanağı önizlemesi"
        srcDoc={html}
        onLoad={() => setLoadedHtml(html)}
        className="h-[650px] w-full rounded-lg border bg-white"
      />

      <p className="mt-3 text-xs text-slate-500">
        İndirme HTML biçimindedir. PDF için yazdırma ekranında
        “PDF olarak kaydet” seçin. Metinleri gerçek toplantıya göre
        kontrol edin. Bu adım tutanağı buluta kaydetmez.
      </p>
    </section>
  );
}