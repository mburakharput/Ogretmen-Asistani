import type {ReadingText} from "./reading-bank";
import type {QuestionVariationId} from "./question-variations";
import {explicitDefinitionQuestion} from "./explicit-definition-pilot";

export const controlledReadingTasks=new Set(['reviewed-reading:T.O.5.6:b:1','reviewed-reading:T.O.5.6:b:4','reviewed-reading:T.O.5.14:b:2']);
const reject=(reason:string)=>({supported:false as const,reason,prompt:'',answer:'',criteria:[],evidence:''});
const normalize=(text:string)=>text.replace(/\s+/g,' ').trim();

export function explicitRequestQuestion(passage:ReadingText,variation:QuestionVariationId){
  if(!['standard','source-location','linked-items'].includes(variation))return reject('Bu açık talep kurgusunda seçilen varyasyon desteklenmiyor.');
  // Only source-labelled requests; story morals and descriptions are not requests.
  const matches=[...passage.text.matchAll(/(?:^|(?<=[.!?])\s+|\n)(?:Uyarı|Duyuru|Talep):\s*([^.!?\n]+[.!])/gu)]
    .map(match=>({answer:match[1].trim(),evidence:match[0].trim().replace(/^[.!?]\s*/, '')}));
  const requests=matches.filter(match=>/(?:ınız|iniz|unuz|ünüz|mayın|meyin|lütfen|rica olunur|istenmektedir|yasaktır)/iu.test(match.answer));
  if(matches.length!==requests.length)return reject('Etiketli ifade açık bir talep olarak doğrulanamadı; betimleme veya dolaylı bilgi olabilir.');
  if(!requests.length)return reject('Doğrulanabilen etiketli bir açık talep/uyarı yok. Hikâyeden öğüt çıkarılarak soru oluşturulmadı.');
  const selected=variation==='linked-items'?requests:requests.slice(0,1);
  if(variation==='linked-items'&&selected.length<2)return reject('Çoklu varyasyon için en az iki açık talep gerekir.');
  if(selected.length>4)return reject('Çok sayıda talep var; kullanılacak metin bölümünü daraltınız.');
  const clues=selected.map((request,index)=>`Metindeki ${requests.length>1?`${index+1}. `:''}etiketli talep veya uyarıda okurdan ne isteniyor?`);
  const prompt=clues.join('\n')+(variation==='source-location'?' Talep cümlesini metinden gösteriniz.':'');
  const criteria=selected.map(request=>`Açık talebi anlamını koruyarak belirtme: ${request.answer}`);
  if(variation==='source-location')criteria.push('Talebi içeren kaynak cümlesini doğru gösterme');
  return {supported:true as const,reason:'',prompt,answer:selected.map(request=>request.answer).join('\n'),criteria,evidence:selected[0].evidence};
}

export function chronologicalQuestion(passage:ReadingText,variation:QuestionVariationId){
  if(variation!=='standard')return reject('Bu kontrollü zaman ilişkisi görevinde yalnız temel sıralama varyasyonu destekleniyor.');
  const candidates=[...passage.text.matchAll(/(?:^|(?<=[.!?])\s+|\n)((?:1[5-9]\d{2}|20\d{2})\s+yılında\s+([^.!?\n]+)[.!])/gu)]
    .map(match=>({year:Number(match[1].slice(0,4)),event:normalize(match[2]),evidence:match[1].trim()}));
  if(candidates.length<2||candidates.length>4)return reject('İki ile dört arasında açık tarih–gelişme bağlantısı doğrulanmalı; kullanılacak bölümü daraltınız.');
  if([...passage.text.matchAll(/\b\d{4}\s+yılında/gu)].length!==candidates.length)return reject('Bazı tarih–gelişme cümleleri doğrulanamadı; yalnız bir kısmı seçilerek sıra oluşturulmadı.');
  if(new Set(candidates.map(event=>event.year)).size!==candidates.length)return reject('Aynı yıl içindeki gelişmelerin önce–sonra ilişkisi açık değil; sıra tahmin edilmedi.');
  if(candidates.some(event=>/plan|hedef|tasarla|düşünül|olabilir|beklen|değil|madı|medi/iu.test(event.event)||!/(?:kuruldu|açıldı|başladı|tamamlandı|eklendi|taşındı|kazandı|bitirdi|yayımlandı|yapıldı)[.!]?$/iu.test(event.event)))return reject('Bazı tarihli ifadeler gerçekleşmiş gelişme olarak doğrulanamadı; plan veya varsayım sıralanmadı.');
  if(new Set(candidates.map(event=>event.event.toLocaleLowerCase('tr-TR'))).size!==candidates.length)return reject('Aynı olay farklı tarihlerle tekrar edilmiş; sıra belirsiz.');
  const chronological=[...candidates].sort((a,b)=>a.year-b.year);
  // Reverse chronology for displayed choices; do not reveal dates in choices.
  const displayed=[...chronological].reverse();
  const letters=['A','B','C','D'];
  const prompt='Metne göre aşağıdaki gelişmeleri gerçekleşme sırasına koyunuz.\n'+displayed.map((event,index)=>`${letters[index]}) ${event.event}`).join('\n');
  if(prompt.length>600)return reject('Gelişmeler kısa soru sınırını aşıyor; daha kısa kaynak bölümü seçiniz.');
  const answer=chronological.map(event=>letters[displayed.indexOf(event)]).join(' → ');
  return {supported:true as const,reason:'',prompt,answer,criteria:chronological.slice(1).map((event,index)=>`“${chronological[index].event}” gelişmesini “${event.event}” gelişmesinden önce konumlandırma`),evidence:candidates.map(event=>event.evidence).join('\n')};
}

export function controlledReadingQuestion(passage:ReadingText,taskId:string,variation:QuestionVariationId){
  if(taskId==='reviewed-reading:T.O.5.6:b:1')return explicitDefinitionQuestion(passage,variation);
  if(taskId==='reviewed-reading:T.O.5.6:b:4')return explicitRequestQuestion(passage,variation);
  if(taskId==='reviewed-reading:T.O.5.14:b:2')return chronologicalQuestion(passage,variation);
  throw Error('Bu kurgu kontrollü üretime bağlı değil.');
}
