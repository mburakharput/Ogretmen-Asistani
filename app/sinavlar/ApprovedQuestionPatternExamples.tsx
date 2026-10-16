import {approvedPatternsForTask} from './approved-question-pattern-migration';
export default function ApprovedQuestionPatternExamples({taskId}:{taskId:string}){
 const rows=approvedPatternsForTask(taskId);if(!rows.length)return null;
 return <details className="rounded-lg border p-3"><summary className="cursor-pointer text-sm font-medium">Uyarlanmış soru örnekleri ({rows.length})</summary><p className="mt-2 text-xs text-slate-600">Mevcut soru kalıplarından düzenlenen taslaklardır. Soru onayı ayrıca gerekir.</p>{rows.map(r=><article key={r.sourceIndex} className="mt-3 border-t pt-3 text-sm">{r.passage&&<p className="whitespace-pre-wrap text-slate-600">{r.passage}</p>}<p className="mt-2 font-medium">{r.text}</p><p className="mt-2">Cevap: {r.answer}</p><p className="mt-2 text-xs">{r.criteria.join(' · ')}</p>{r.decision!=='adapted-draft'&&<p className="mt-2 text-xs text-amber-800">Gerçek süreç veya materyal kaydı tamamlanmalıdır.</p>}</article>)}</details>;
}
