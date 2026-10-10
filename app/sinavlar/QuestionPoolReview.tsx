"use client";
import { useState } from "react";
import type { Store } from "./model";
import { applyPoolReview, reviewQuestion, restoreRemovedQuestion } from "./question-pool-review";
import { resolveSkillsForOutcome } from "./grade5-question-skill-resolution";
import { questionTypeCatalog } from "./outcome-skill-catalog";
import { adaptQuestionPool, adaptReviewedQuestion, paperTaskEligible } from "./question-task-adaptation";

export default function QuestionPoolReview({store,disabled,onSave}:{store:Store;disabled:boolean;onSave:(store:Store)=>boolean}) {
  const [message,setMessage]=useState("");
  const rows=store.questions.map(question=>({question,review:reviewQuestion(question)}));
  const pending=rows.filter(r=>r.review && !r.question.pedagogicalReview);
  const count=(decision:string)=>pending.filter(r=>r.review?.decision===decision).length;
  const adaptable=store.questions.filter(q=>adaptReviewedQuestion(q,"2026-10-10T00:00:00Z"));
  const adapted=store.questions.filter(q=>q.adaptation);
  return <section aria-label="Soru havuzu pedagojik incelemesi" className="space-y-3 rounded-2xl border border-blue-200 bg-blue-50 p-5">
    <h3 className="font-bold">Öğrenme çıktısı → Alt beceri → Soru türü</h3>
    <p className="text-sm">İçeriği, cevap anahtarı ve puanlaması incelenen mevcut 5. sınıf soruları. Sınıflandırma öğretmen onayı yerine geçmez. Kodlar başka çıktılarla değiştirilmez.</p>
    {adaptable.length>0&&<div className="space-y-2 rounded-xl bg-white p-3"><p>{adaptable.length} eski soru güncel kurgulara uyarlanabilir. Materyal, yönerge, cevap ve puanlama birlikte güncellenir; önceki sürüm korunur ve öğretmen onayı yeniden gerekir.</p><button type="button" disabled={disabled} className="ui-button ui-button-primary" onClick={()=>{if(onSave(adaptQuestionPool(store,new Date().toISOString())))setMessage("Sorular güncel kurgulara uyarlandı. Önceki sürümler korundu; öğretmen onayı bekliyor.");}}>Eski havuzu güncel kurgulara uyarla</button></div>}
    {adapted.length>0&&<p role="status">{adapted.length} soru güncel kurguya bağlı · {adapted.filter(q=>!paperTaskEligible(q)).length} süreç gözlemi görevi · Öğretmen onayı ayrıca gerekir.</p>}
    {pending.length>0 && <>
      <p role="status" className="text-sm">{pending.length} soru incelendi · {count("retain")} sınıflandırılabilir · {count("remove")} havuzdan çıkarılacak · {count("repair")} düzeltme bekleyecek</p>
      <details className="rounded-xl bg-white p-3"><summary className="cursor-pointer font-semibold">İnceleme sonuçlarını ve çıkarma gerekçelerini göster</summary>
        <div className="mt-3 space-y-3">{pending.map(({question:q,review:r})=><article key={q.id} className="border-b pb-3 text-sm">
          <p className="font-semibold">{q.outcome} · {r!.decision==="remove"?"Havuzdan çıkar":r!.decision==="repair"?"Düzeltme gerekiyor":"Sınıflandır"}</p>
          <p>{q.text}</p><p className="mt-1 text-slate-600">{r!.reason}</p>
          {r!.skillIds.length>0&&<p>{r!.skillIds.map(id=>{const s=resolveSkillsForOutcome(q.outcome).selectedSkills.find(s=>s.id===id);return s?.measurableBehavior||id;}).join(" / ")} → {questionTypeCatalog.find(t=>t.id===r!.questionType)?.name}</p>}
        </article>)}</div>
      </details>
      <button type="button" disabled={disabled} className="ui-button ui-button-primary" onClick={()=>{
        if(onSave(applyPoolReview(store,new Date().toISOString())))setMessage("İnceleme uygulandı. Uygun olmayan sorular aktif havuzdan çıkarıldı; geçmiş sınavlar korundu.");
      }}>İncelemeyi uygula ve uygun olmayanları havuzdan çıkar</button>
    </>}
    {message&&<p role="status" className="text-sm">{message}</p>}
    <details className="rounded-xl bg-white p-3"><summary className="cursor-pointer font-semibold">Çıkarılan sorular · {store.removedQuestions?.length||0}</summary>
      <p className="mt-2 text-sm">Bu sorular sınav seçiminde görünmez. Geri alınan soru düzeltme bekler; kendiliğinden onaylanmaz.</p>
      <div className="mt-3 space-y-3">{store.removedQuestions?.map(entry=><article key={entry.question.id} className="border-b pb-3 text-sm"><p className="font-semibold">{entry.question.outcome}</p><p>{entry.question.text}</p><p className="text-slate-600">{entry.reason}</p><button type="button" disabled={disabled} className="ui-button ui-button-secondary mt-2" onClick={()=>onSave(restoreRemovedQuestion(store,entry.question.id))}>Düzeltmek için geri al</button></article>)}</div>
    </details>
  </section>;
}
