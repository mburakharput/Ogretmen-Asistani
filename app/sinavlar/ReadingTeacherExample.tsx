import {readingTeacherExample,readingTeacherExamplePack} from './reading-teacher-examples';

export default function ReadingTeacherExample({taskId}:{taskId:string}){
 const record=readingTeacherExample(taskId);if(!record)return null;
 const p=record.positive;
 return <details className="rounded-xl border border-indigo-200 bg-indigo-50/50 p-3 text-sm">
  <summary className="cursor-pointer font-semibold">Kurgu örneği ve cevap değerlendirmesi · {record.title}</summary>
  <div className="mt-3 space-y-3">
   <p>{readingTeacherExamplePack.teacherApproved?'Öğretmen onaylı örnek seti.':'Öğretmen incelemesi bekleyen taslak. Yeni set henüz model öğretiminde kullanılmıyor.'}</p>
   <p><strong>Ölçülen davranış:</strong> {record.target}</p>
   <div className="rounded-lg border bg-white p-3"><strong>Uygun örnek metin</strong><p className="mt-2 whitespace-pre-wrap leading-6">{p.passageText}</p></div>
   <p><strong>Soru:</strong> {p.question}</p><p><strong>Beklenen cevap:</strong> {p.answer}</p>
   <div><strong>Kabul edilecek alternatifler</strong><ul className="mt-1 list-disc space-y-1 pl-5">{p.acceptedAnswers.map(answer=><li key={answer}>{answer}</li>)}</ul></div>
   <div><strong>Puanlama · {p.maxPoints} puan</strong><ul className="mt-1 space-y-1">{p.scoringCriteria.map(c=><li key={c.criterion}>{c.criterion} · {c.points} puan</li>)}</ul></div>
   <div className="overflow-x-auto"><table className="w-full border-collapse bg-white text-left"><caption className="mb-2 text-left font-semibold">Tam, kısmi ve yanlış cevap örnekleri</caption><thead><tr><th className="border p-2">Cevap</th><th className="border p-2">Puan</th><th className="border p-2">Gerekçe</th></tr></thead><tbody>{p.answerExamples.map(e=><tr key={e.answer}><td className="border p-2">{e.answer}</td><td className="border p-2">{e.classification==='full'?'Tam':e.classification==='partial'?'Kısmi':'Yanlış'} · {e.points}</td><td className="border p-2">{e.reason}</td></tr>)}</tbody></table></div>
   <p><strong>Metindeki dayanak:</strong> {p.evidence.join(' ')}</p>
   <div className="space-y-2 rounded-lg border border-amber-200 bg-white p-3"><strong>Bu kurguya uygun olmayan metin</strong><p className="leading-6">{record.negative.passageText}</p><p><strong>Neden soru üretilmez?</strong> {record.negative.reason}</p><p><strong>Hatalı soru örneği:</strong> {record.negative.invalidQuestion}</p><p>{record.negative.whyInvalid}</p></div>
   <p className="text-slate-600">Örnek cevapların aynen tekrarı aranmaz. Anlamca aynı, metne dayalı cevaplar kabul edilir. Bu tablo otomatik öğrenci puanlaması yapmaz.</p>
  </div>
 </details>;
}
