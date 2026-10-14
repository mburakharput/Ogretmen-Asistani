export type SourceSentence={id:string;start:number;end:number;text:string};
export function sourceSentences(text:string):SourceSentence[]{
 const segments=new Intl.Segmenter('tr',{granularity:'sentence'}).segment(text);
 return Array.from(segments).filter(s=>s.segment.trim()).map((s,i)=>({id:'s'+(i+1),start:s.index,end:s.index+s.segment.length,text:s.segment}));
}
export type CharacterEffectEvidence={decision:'candidate'|'unsupported'|'review';reason:string;actor:string;action:string;affected:string;effect:string;sentenceIds:string[]};
export const characterEffectEvidenceSchema={type:'object',properties:{decision:{type:'string',enum:['candidate','unsupported','review']},reason:{type:'string',maxLength:600},actor:{type:'string',maxLength:600},action:{type:'string',maxLength:600},affected:{type:'string',maxLength:600},effect:{type:'string',maxLength:600},sentenceIds:{type:'array',items:{type:'string'},maxItems:6}},required:['decision','reason','actor','action','affected','effect','sentenceIds'],additionalProperties:false};
export const characterEffectConnectionsSchema={type:'object',properties:{records:{type:'array',minItems:1,maxItems:12,items:characterEffectEvidenceSchema}},required:['records'],additionalProperties:false};
export function validateCharacterEffectConnections(raw:unknown,sentences:SourceSentence[]):CharacterEffectEvidence[]{
 if(!raw||typeof raw!=='object'||!('records' in raw)||!Array.isArray(raw.records)||!raw.records.length||raw.records.length>12)throw Error('İlişkiler 1–12 ayrı kayıt olarak verilmelidir.');
 const seen=new Set<string>();
 return raw.records.map(item=>validateCharacterEffectEvidence(item,sentences)).filter(item=>{
  const key=JSON.stringify([item.decision,item.actor,item.action,item.affected,item.effect,[...item.sentenceIds].sort()]);
  if(seen.has(key))return false;seen.add(key);return true;
 });
}
export function characterEffectConnectionsPrompt(sentences:SourceSentence[]){
 return characterEffectExtractionPrompt(sentences)+`\nBU İSTEKTE ÇIKTI BİÇİMİ: {"records":[ilişki kaydı, ...]}. Metindeki farklı davranış–etki bağlantılarını ayrı kayıtlar olarak bul; en fazla 12 kayıt ver. Aynı karakterin farklı davranışları ayrı kayıt, karşılıklı iki etki iki ayrı kayıt, aynı davranışın farklı kişilere veya farklı sonuçlara etkisi ayrı kayıt olur. Kişiye göre birleştirme. Her kayıtta yalnız o davranışa bağlı etkiyi ve kendi kaynak cümlelerini kullan. Bir olayın davranışını başka olayın sonucuyla eşleştirme. Bağlantı dolaylı ama metinde açık ara olaylarla kurulmuşsa bu zincirin gerekli cümlelerini seç. Kayıtları tekrarlama. Hiç bağlantı yoksa bir unsupported kayıt ver; belirsiz bağlantıları review olarak ayır. Örnekler tek kaydın alanlarını öğretir, gerçek çıktıyı records dizisiyle ver. JSON dışında yazı yazma.`;
}
export type ReviewedCharacterEffectRecord={caseId:string;sourceText:string;record:CharacterEffectEvidence;teacherApproved:boolean;approvedRecord?:CharacterEffectEvidence;origin:'assistant-corrected'};
/** Onay yalnız aynı kaynak ve aynı kayıt için geçerlidir; bu kontrol anlam doğruluğu ölçmez. */
export function canUseReviewedCharacterEffect(item:ReviewedCharacterEffectRecord,currentText:string):boolean{
 if(!item.teacherApproved||!item.approvedRecord||JSON.stringify(item.approvedRecord)!==JSON.stringify(item.record)||item.sourceText!==currentText||item.record.decision!=='candidate')return false;
 try{validateCharacterEffectEvidence(item.record,sourceSentences(currentText));return true;}catch{return false;}
}
/** Kaynak bağlantısının biçimini doğrular; ilişkinin anlam doğruluğunu veya öğretmen onayını vermez. */
export function validateCharacterEffectEvidence(raw:unknown,sentences:SourceSentence[]):CharacterEffectEvidence{
 if(!raw||typeof raw!=='object'||Array.isArray(raw))throw Error('Kanıt kaydı nesne olmalı.');
 const item=raw as Record<string,unknown>;
 if(typeof item.decision!=='string'||!['candidate','unsupported','review'].includes(item.decision))throw Error('Kanıt kararı geçersiz.');
 for(const key of ['reason','actor','action','affected','effect'])if(typeof item[key]!=='string'||String(item[key]).length>600)throw Error('Kanıt alanları geçersiz.');
 if(!String(item.reason).trim())throw Error('Kanıt gerekçesi eksik.');
 if(!Array.isArray(item.sentenceIds)||item.sentenceIds.length>6||item.sentenceIds.some(id=>typeof id!=='string'||!sentences.some(s=>s.id===id)))throw Error('Kanıt cümlesi kimliği kaynakta yok.');
 if(new Set(item.sentenceIds).size!==item.sentenceIds.length)throw Error('Kanıt cümlesi tekrar ediyor.');
 if(item.decision==='candidate'&&(!item.sentenceIds.length||['actor','action','affected','effect'].some(key=>!String(item[key]).trim())))throw Error('İlişki adayı için kişi, davranış, etki ve dayanak gerekli.');
 return item as CharacterEffectEvidence;
}
export function characterEffectExtractionPrompt(sentences:SourceSentence[]){
 return `Görev: 5. sınıf öyküleyici metninde bir kahramanın davranışının başka bir kahramanı nasıl etkilediğini belirle. Soru, cevap anahtarı veya puanlama üretme.
Kararlar:
- candidate: yapan kişi, yaptığı davranış, etkilenen başka kişi ve ortaya çıkan etki gerçek metinde açıkça bağlantılı.
- unsupported: böyle bir bağlantı yok; yalnız iki kişi, sıra, niyet veya kişinin kendi işi var.
- review: etki olabilir ama nedeni belirsiz ya da birden fazla neden ayırt edilemiyor.
Etki iyilik veya zarar olabilir. Önce-sonra tek başına neden-sonuç değildir. Kişinin kendisi üzerindeki etki bu görev değildir. Örnekteki kişiler ve olaylar GERÇEK METNE taşınamaz.
Yapan alanına davranışı yapan kahramanı yaz; su, eşya veya başka bir ara mekanizmayı yapan kişi yerine koyma. Kişi adlarını metindeki yazımıyla koru. Etkiyi davranışın doğrudan değiştirdiği durum olarak yaz; daha sonra olan her olayı etki sayma. Kaynakta ıslanma veya kurutma yoksa bunları ekleme. Başlangıç engeli, davranış ve sonuç ayrı cümlelerdeyse gerekli cümleleri birlikte seç.
ÖĞRETİM ÖRNEĞİ 1:
s1: Lina anahtarını düşürdü.
s2: Can anahtarı bulup Lina’ya verdi.
s3: Lina anahtarla kilitli kapıyı açtı.
Kayıt: {"decision":"candidate","reason":"Anahtarın verilmesi Lina’nın kapıyı açmasını sağladı.","actor":"Can","action":"Anahtarı bulup vermesi","affected":"Lina","effect":"Kilitli kapıyı açabilmesi","sentenceIds":["s2","s3"]}
ÖĞRETİM ÖRNEĞİ 2:
s1: Lina kapıyı açtı.
s2: Can bahçede kitap okudu.
Kayıt: {"decision":"unsupported","reason":"İki kişinin işi arasında etki bağı verilmemiş.","actor":"","action":"","affected":"","effect":"","sentenceIds":[]}
ÖĞRETİM ÖRNEĞİ 3:
s1: Bora arkadaşına komik bir resim gösterdi.
s2: Aynı anda öğretmen güzel bir haber verdi.
s3: Arkadaşı gülümsedi; neye güldüğü anlatılmadı.
Kayıt: {"decision":"review","reason":"Gülümsemenin hangi olaydan kaynaklandığı belirtilmemiş.","actor":"","action":"","affected":"","effect":"","sentenceIds":["s1","s2","s3"]}
Yalnız GERÇEK METNİ değerlendir. reason bir kısa cümle olsun. candidate için dört ilişki alanını doldur; sentenceIds yalnız bağlantıyı destekleyen gerçek kimlikleri içersin. unsupported için ilişki alanları boş ve sentenceIds [] olsun. review durumunda belirsizliği açıkla; olmayan ilişkiyi tamamlamak yerine alanları boş bırakabilirsin. Alıntı yazma; kod kimliklerden değişmeden saklanan kaynak cümlesini getirecek. JSON dışında yazı yazma.
GERÇEK METİN CÜMLELERİ:
${JSON.stringify(sentences.map(s=>({id:s.id,text:s.text})))}`;
}
