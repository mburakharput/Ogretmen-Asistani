import ReadingProcessDetails from "./ReadingProcessDetails";
import {processReadingReview} from "./reading-process-questions";
import {AppDisclosure,DisclosureTitle} from "../components/AppDisclosure";
import type {ReadingText} from "./reading-bank";
import {textBlueprintReview} from './reading-text-blueprint-review';
import {readingBlueprint} from './reviewed-reading-catalog';
import {relatedFirstReadingPackages} from './first-reading-outcome-packages';
import {readingStrategyReview} from './reading-strategy-review';
import {surfaceMeaningReview} from './surface-meaning-review';

export default function ReadingTextDetails({text}:{text:ReadingText}){
 const notes=text.preparationNotes;
 const review=textBlueprintReview(text);
 const packets=relatedFirstReadingPackages(text);
 const process=processReadingReview(text);
 const strategy=readingStrategyReview(text);
 const surface=surfaceMeaningReview(text);
 return <div data-reading-genre={text.genre} className="reading-theme space-y-2 text-sm">
  {notes&&<>
   {(notes.readiness.startsWith("Bütünlüğü")||notes.readiness.startsWith("Bağımsız")||notes.readiness.startsWith("İki tam")||notes.readiness.startsWith("Üç tam"))&&<p className="px-1 text-xs leading-5 text-slate-600">{notes.readiness.split(". ")[0]}.</p>}
   <AppDisclosure className="reading-themed-disclosure rounded-xl border border-slate-200 bg-white p-3">
    <DisclosureTitle className="font-semibold">Çıktı ve alt bileşen incelemesi</DisclosureTitle>
    <p className="mt-3 text-slate-600">Güncel kurgu incelemeleri T.O.5.1, T.O.5.3, T.O.5.4, T.O.5.5 ve T.O.5.6 için kayıtlı. Diğer çıktıların eşleşmeleri yeniden inceleme bekliyor.</p>
    <ReadingProcessDetails text={text}/>
    {review.stale&&<p className="mt-2 text-amber-800">Metin veya kurgu kuralları değişti; önceki inceleme bu sürüm için geçerli değil.</p>}
    {!process.entry&&(review.entry?<details className="mt-3 rounded-xl border p-3"><summary className="cursor-pointer font-semibold">T.O.5.1 · Materyal seçimi — ek görev/materyal gerekli</summary><ul className="mt-3 space-y-3">{review.entry.records.map(r=><li key={r.taskId}><strong>{r.component} · {readingBlueprint(r.taskId)?.title}</strong><p>Bu metin tek başına yeterli değil. Gereken: {r.missingRequirements.join('; ')}.</p></li>)}</ul></details>:!review.stale&&<p className="mt-2">Bu metin sürümü için kayıtlı kurgu incelemesi yok.</p>)}
    {!!notes.candidates.length&&<details className="mt-3"><summary className="cursor-pointer">Önceki aday notları · yeniden incelenecek</summary><ul className="mt-3 space-y-3">{notes.candidates.map(c=><li key={c.component}><strong>{c.component}</strong> · {c.evidence}</li>)}</ul></details>}
    <p className="mt-3 text-slate-600">Ek materyal gereksinimi metnin tümüyle uygunsuz olduğu anlamına gelmez. Görev paketi tamamlandığında yeniden değerlendirilir.</p>
    {strategy.stale&&<p className="mt-2 text-amber-800">T.O.5.3 incelemesi bu metin/kurgu sürümü için eski.</p>}
    {surface.stale&&<p className="mt-2 text-amber-800">T.O.5.6 incelemesi bu metin/görsel/kurgu sürümü için eski; yeniden inceleme gerekir.</p>}
    {!surface.entry&&!surface.stale&&<p className="mt-2">Bu metin için T.O.5.6 incelemesi henüz yok.</p>}
    {surface.entry&&<details className="mt-3 rounded-xl border p-3"><summary className="cursor-pointer font-semibold">T.O.5.6 · Yüzey anlam · {surface.entry.records.reduce((n,r)=>n+r.drafts.length,0)} soru taslağı</summary><p className="mt-2 text-xs text-slate-600">Yalnız uygun kayıtlar soru hazırlama menüsünde gösterilir. Taslaklar öğretmen kontrolü bekler; havuza otomatik eklenmez.</p>{surface.entry.records.map(r=><details key={r.taskId} className="mt-3 border-t pt-2"><summary className="cursor-pointer">{r.component} · {readingBlueprint(r.taskId)?.title} · {r.status==='ready-draft'?`${r.drafts.length} soru taslağı hazır`:r.status==='needs-material'?'Ek materyal gerekli':'Uygun değil'}</summary><p className="mt-2">{r.reason}</p>{r.drafts.map((draft,index)=><details key={draft.id} className="mt-2 rounded-lg border p-2"><summary className="cursor-pointer font-semibold">{index+1}. {draft.question}</summary><div className="mt-2 space-y-2"><p>Cevap: {draft.answer}</p><p>Dayanak: {draft.evidence.join(' ')}</p><ul>{draft.criteria.map(c=><li key={c.criterion}>{c.criterion} · {c.points} puan</li>)}</ul><p>Doğru kabul edilebilir: {draft.acceptedAlternatives.join(' / ')}</p><p>Yanlış/eksik: {draft.wrongExamples.join(' / ')}</p></div></details>)}</details>)}</details>}
    {!process.entry&&strategy.entry&&<details className="mt-3 rounded-xl border p-3"><summary className="cursor-pointer font-semibold">T.O.5.3 · Okuma yolu seçimi</summary><ul className="mt-3 space-y-3">{strategy.entry.records.map(r=><li key={r.taskId}><strong>{r.component} · {readingBlueprint(r.taskId)?.title}</strong><p>{r.status==='unsupported'?'Uygun değil':'Görev koşulu gerekli'} · {r.reason}</p></li>)}</ul>{strategy.packages.map(p=><details key={p.id} className="mt-3 border-t pt-2"><summary className="cursor-pointer">Örnek paket · {p.title}</summary><p className="mt-2">{p.context}</p><details className="mt-2"><summary>Görev materyalini göster</summary><p className="whitespace-pre-line">{p.materials[0].displayText}</p></details><p className="mt-2 font-semibold">{p.question}</p><p>Cevap: {p.answer}</p><ul>{p.criteria.map(c=><li key={c.criterion}>{c.criterion} · {c.points} puan</li>)}</ul><p className="mt-2 text-xs text-slate-600">{p.notes||p.scope} Öğretmen kontrolü bekler.</p></details>)}</details>}
    {!!packets.length&&<details className="mt-3 rounded-xl border p-3"><summary className="cursor-pointer font-semibold">Bu metni içeren örnek görev paketleri ({packets.length})</summary><p className="mt-2 text-xs text-slate-600">Öğretmen kontrolü bekler. Diğer metinler ve verilen koşullar da paketin parçasıdır; tek metinden soru değildir.</p>{packets.map(packet=><details key={packet.id} className="mt-3 border-t pt-2"><summary className="cursor-pointer">{packet.title}</summary><p className="mt-2">{packet.context}</p>{packet.materials.map(m=><details key={m.label} className="mt-2"><summary>{m.label} · {m.title}</summary><p className="mt-2 whitespace-pre-line">{m.displayText}</p></details>)}{packet.questions.map(q=><div key={q.taskId} className="mt-3 space-y-1"><p className="font-semibold">{readingBlueprint(q.taskId)?.title}</p><p>{q.question}</p><p>Cevap: {q.answer}</p><ul>{q.criteria.map(c=><li key={c.criterion}>{c.criterion} · {c.points} puan</li>)}</ul></div>)}</details>)}</details>}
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
