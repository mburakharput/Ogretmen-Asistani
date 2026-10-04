"use client";

import { speakerName } from "./konusmaci-adi";
import OzelGundemHavuzu from "./OzelGundemHavuzu";
export type Discussion = {
  agenda: string;
  speakerIds: string[];
  discussion: string;
  decision: string;
};

type Person = {
  id: string;
  full_name: string;
  branch: string;
  role?: string;
};

export default function GorusmeKararlar({
  documentType,
  chairId,
  people,
  items,
  onChange,
}: {
  documentType: string;
  chairId: string;
  people: Person[];
  items: Discussion[];
  onChange: (items: Discussion[]) => void;
}) {
  function update(index: number, patch: Partial<Discussion>) {
    onChange(
      items.map((item, i) =>
        i === index ? { ...item, ...patch } : item
      )
    );
  }

  return (
    <div className="mt-6 space-y-4">
      <h3 className="text-lg font-semibold">Görüşmeler ve kararlar</h3>

      {items.map((item, index) => (
        <section key={index} className="rounded-xl border bg-slate-50 p-4">
          <h4 className="font-semibold">
            {index + 1}. {item.agenda}
          </h4>

          <fieldset className="mt-3">
            <legend className="font-medium">Konuşmacılar</legend>
            <div className="mt-2 grid gap-2 sm:grid-cols-2">
              {people.map((person) => {
                const checked = item.speakerIds.includes(person.id);

                return (
                  <label
                    key={person.id}
                    className="flex items-center gap-2 text-sm"
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      disabled={!checked && item.speakerIds.length >= 3}
                      onChange={(event) =>
                        update(index, {
                          speakerIds: event.target.checked
                            ? [...item.speakerIds, person.id]
                            : item.speakerIds.filter(
                                (id) => id !== person.id
                              ),
                        })
                      }
                    />
                    {speakerName(person, documentType, chairId)}
                  </label>
                );
              })}
            </div>
            <p className="mt-2 text-xs text-slate-500">
              En fazla üç konuşmacı seçebilirsiniz.
            </p>
          </fieldset>

          <label className="mt-3 block">
            Görüşme metni
            <textarea
              rows={5}
              value={item.discussion}
              onChange={(event) =>
                update(index, { discussion: event.target.value })
              }
              className="mt-1 block w-full rounded-lg border bg-white p-3"
            />
          </label>

          <label className="mt-3 block">
            Karar metni
            <textarea
              rows={3}
              value={item.decision}
              onChange={(event) =>
                update(index, { decision: event.target.value })
              }
              className="mt-1 block w-full rounded-lg border bg-white p-3"
            />
          </label>
<OzelGundemHavuzu
  documentType={documentType}
  agenda={item.agenda}
  initialDecision={item.decision}
  initialSpeeches={item.discussion
    .split("\n\n")
    .filter((text) => text.trim())
    .map((text) => {
      for (const person of people) {
        const prefixes = [
  `${speakerName(person, documentType, chairId)}, `,
  `${person.full_name} (${person.branch}), `,
];

for (const prefix of prefixes) {
  if (text.startsWith(prefix)) {
    return text.slice(prefix.length);
  }
}
      }
      return text;
    })}
  onUse={(template) => {
    const speakers = item.speakerIds
      .map((id) => people.find((person) => person.id === id))
      .filter((person): person is Person => Boolean(person));

    if (!speakers.length) {
      window.alert("Önce en az bir konuşmacı seçin.");
      return;
    }

    if (
      (item.discussion.trim() || item.decision.trim()) &&
      !window.confirm("Mevcut görüşme ve karar kayıtlı taslakla değiştirilsin mi?")
    ) {
      return;
    }

    update(index, {
      discussion: speakers
        .map(
          (person, i) =>
            `${speakerName(person, documentType, chairId)}, ${
              template.speeches[i % template.speeches.length]
            }`
        )
        .join("\n\n"),
      decision: template.decision,
    });
  }}
/>
          <p className="mt-2 text-xs text-slate-500">
            Kararlarda “kararlaştırıldı”, “karar verildi” veya
            “planlandı” ifadeleri kullanılır.
          </p>
        </section>
      ))}
    </div>
  );
}