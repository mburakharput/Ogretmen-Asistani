import {AppDisclosure,DisclosureTitle} from "../components/AppDisclosure";
import type {ReadingText} from "./reading-bank";

export default function ReadingTextDetails({text}:{text:ReadingText}){
 const notes=text.preparationNotes;
 return <div data-reading-genre={text.genre} className="reading-theme space-y-2 text-sm">
  {notes&&<>
   {(notes.readiness.startsWith("Bütünlüğü")||notes.readiness.startsWith("Bağımsız")||notes.readiness.startsWith("İki tam")||notes.readiness.startsWith("Üç tam"))&&<p className="px-1 text-xs leading-5 text-slate-600">{notes.readiness.split(". ")[0]}.</p>}
   <AppDisclosure className="reading-themed-disclosure rounded-xl border border-slate-200 bg-white p-3">
    <DisclosureTitle className="font-semibold">Soru hazırlamaya uygun çıktı ve alt bileşenler</DisclosureTitle>
    <ul className="mt-3 space-y-3">{notes.candidates.map(c=><li key={c.component}><strong>{c.component}</strong> · {c.evidence}</li>)}</ul>
    <p className="mt-3 text-slate-600">Eşleşmeler soru tasarımı için adaydır; öğretmen onayı anlamına gelmez.</p>
   </AppDisclosure>
   <AppDisclosure className="reading-themed-disclosure rounded-xl border border-slate-200 bg-white p-3">
    <DisclosureTitle className="font-semibold">Metin yapısı ve söz varlığı</DisclosureTitle>
    <p className="mt-3"><strong>Metin yapısı:</strong> {notes.structure}</p>
    <p className="mt-3"><strong>Söz varlığı:</strong> {notes.vocabulary.join(", ")||"Bu metinde ayrıca listelenmedi."}</p>
   </AppDisclosure>
  </>}
  <AppDisclosure className="reading-themed-disclosure rounded-xl border border-slate-200 bg-white p-3">
   <DisclosureTitle className="font-semibold">Kaynak ve hazırlanış bilgileri</DisclosureTitle>
   <div className="mt-3 space-y-3 break-words">
    <p><strong>Kaynak:</strong> {notes?`${notes.sourcePublisher} · ${notes.sourceTitle}`:text.source}</p>
    {text.author&&<p><strong>Yazar / derleyen:</strong> {text.author}</p>}
    {notes&&<>
     <p><strong>Yayın tarihi:</strong> {notes.sourceDate||"Bu incelemede doğrulanmadı."}</p>
     <p><strong>Hazırlanışı:</strong> {notes.treatment}</p>
     <p><strong>Kaynak incelemesi:</strong> {notes.sourceInspection}</p>
     {/^https?:\/\//.test(notes.sourceUrl)&&<a className="block text-blue-700 underline" href={notes.sourceUrl} target="_blank" rel="noreferrer">Kaynak metni aç ↗</a>}
    </>}
   </div>
  </AppDisclosure>
  {notes&&<AppDisclosure className="reading-themed-disclosure rounded-xl border border-slate-200 bg-white p-3">
   <DisclosureTitle className="font-semibold">Kullanım ve düzey notları</DisclosureTitle>
   <p className="mt-3">{notes.limits}</p>
   <p className="mt-3 text-slate-600">{notes.wordCount} sözcük · {notes.readiness}</p>
  </AppDisclosure>}
 </div>;
}
