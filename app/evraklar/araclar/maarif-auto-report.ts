import {themeProcess} from "./maarif-process";
import {calendarEvents} from "../../data/work-calendar";
import {monthlyContext} from "./maarif-monthly-context";
import {reportContent} from "./draft-guidance";
import type {PlanScope,PlanWeek} from "../../planlama/plan-scope";
import {officialGradeFiveOutcomes} from "../../sinavlar/meb-2026-official-catalog";
import {officialDays} from "../../data/social-activities";

export const monthNames=["Ocak","Şubat","Mart","Nisan","Mayıs","Haziran","Temmuz","Ağustos","Eylül","Ekim","Kasım","Aralık"];
export type OutcomeInfo={code:string;title:string;grade:number};
export type TeachingRecord={outcome:string;status:"not-started"|"in-progress"|"done";date:string;note:string};
export type ExamInfo={title:string;date:string;classId:string};
export type AutoSelection={themes:string[];outcomes:string[];methods:string[];assessments:string[]};
export type AutoInput={grade:number;className:string;classId?:string;year:string;month:number;plan:PlanScope|null;outcomes:OutcomeInfo[];records:TeachingRecord[];exams:ExamInfo[];selection:AutoSelection|null};
export type AutoResult={fields:Record<string,string>;rows:string[][];warnings:string[];needsActual:string[];themes:{id:string;title:string;verified:boolean}[];outcomes:string[]};

export const methodOptions=[
 {id:"rehberli-okuma",label:"Rehberli okuma ve metin çözümleme",text:"Öğrenciler metni öğretmen rehberliğinde okur; ana fikir, ayrıntı ve söz varlığı üzerinde konuşur."},
 {id:"tartisma",label:"Sınıf içi tartışma",text:"Sınıf, metindeki düşünceleri gerekçeleriyle tartışır; dinleme ve söz alma kuralları birlikte hatırlanır."},
 {id:"yazma-atolyesi",label:"Yazma atölyesi",text:"Öğrenciler plan, taslak, geri bildirim ve düzeltme basamaklarıyla kısa yazılı ürün oluşturur."},
 {id:"dinleme-izleme",label:"Dinleme/izleme çalışması",text:"Dinlenen veya izlenen metin üzerinde not alma ve soruya yanıt verme çalışması yapılır."},
 {id:"grup-calismasi",label:"İş birliğine dayalı grup çalışması",text:"Öğrenciler görev dağılımıyla küçük gruplarda çalışır ve ürünlerini sınıfla paylaşır."},
 {id:"sesli-okuma",label:"Sesli okuma ve konuşma",text:"Öğrenciler hazırlıklı okuma ve kısa konuşma yaparak akıcılık ve vurgu üzerine geri bildirim alır."},
];
export const assessmentOptions=[
 {id:"gozlem",label:"Gözlem formu",text:"Öğrencilerin ders içi katılımı ve beceri kullanımı gözlem formuyla izlenir."},
 {id:"kontrol-listesi",label:"Kontrol listesi",text:"Çıktıya ilişkin gözlenebilir davranışlar kontrol listesiyle işaretlenir."},
 {id:"rubrik",label:"Dereceli puanlama anahtarı",text:"Yazılı veya sözlü ürünler ölçütleri önceden paylaşılan dereceli puanlama anahtarıyla değerlendirilir."},
 {id:"cikis-bileti",label:"Çıkış bileti",text:"Ders sonunda kısa yazılı yanıtlarla öğrenme ihtiyacı belirlenir."},
 {id:"urun-dosyasi",label:"Öğrenci ürün dosyası",text:"Öğrenci ürünleri dönem boyunca dosyada toplanır ve gelişim üzerinden geri bildirim verilir."},
 {id:"kisa-sinav",label:"Kısa yazılı / sözlü yoklama",text:"Kazanımın kapsamına uygun kısa yoklama yapılır; sonuçlar öğrenme ihtiyacını belirlemek için kullanılır."},
];
const skillNames:Record<string,string>={D:"Dinleme/izleme",K:"Konuşma",O:"Okuma",Y:"Yazma"};
const fieldOf=(code:string)=>code.split(".")[1];
const pad=(n:number)=>String(n).padStart(2,"0");
const shortDate=(s:string)=>`${s.slice(8,10)}.${s.slice(5,7)}`;
export function hashText(s:string):string{let h=5381;for(let i=0;i<s.length;i++)h=(h*33^s.charCodeAt(i))>>>0;return h.toString(36);}
export function calendarYear(academicYear:string,month:number):number{const [a,b]=academicYear.replace(/[–—]/g,"-").split("-").map(Number);if(!Number.isFinite(a))return new Date().getFullYear();return month>=9?a:(Number.isFinite(b)?b:a+1);}
export function monthRange(academicYear:string,month:number){const y=calendarYear(academicYear,month),last=new Date(Date.UTC(y,month,0)).getUTCDate();return {start:`${y}-${pad(month)}-01`,end:`${y}-${pad(month)}-${pad(last)}`};}
/** Last weekday excluding full public/religious holidays in the available calendar. */
export function lastWorkingDay(academicYear:string,month:number){
 const end=monthRange(academicYear,month).end;
 const date=new Date(end+"T12:00:00Z");
 for(let i=0;i<31;i++){
  const iso=date.toISOString().slice(0,10),day=date.getUTCDay();
  const fixedHoliday=["01-01","04-23","05-01","05-19","07-15","08-30","10-29"].includes(iso.slice(5));
  const holiday=fixedHoliday||calendarEvents.some(e=>(e.kind==="public"||e.kind==="religious")&&!e.title.includes("yarım gün")&&e.start<=iso&&e.end>=iso);
  if(day!==0&&day!==6&&!holiday)return iso;
  date.setUTCDate(date.getUTCDate()-1);
 }
 return end;
}
export function monthWeeks(plan:PlanScope,academicYear:string,month:number):PlanWeek[]{const {start,end}=monthRange(academicYear,month);return plan.weeks.filter(w=>w.start<=end&&w.end>=start).sort((a,b)=>a.start.localeCompare(b.start));}
export function weekOutcomes(plan:PlanScope,w:PlanWeek):string[]{return [...new Set(w.explicit?w.outcomes:w.themeIds.flatMap(id=>plan.themes.find(t=>t.id===id)?.outcomes??[]))];}
export function monthScope(plan:PlanScope|null,academicYear:string,month:number){
 if(!plan)return {weeks:[] as PlanWeek[],themes:[] as PlanScope["themes"],outcomes:[] as string[]};
 const weeks=monthWeeks(plan,academicYear,month),ids=[...new Set(weeks.flatMap(w=>w.themeIds))];
 return {weeks,themes:ids.map(id=>plan.themes.find(t=>t.id===id)).filter((t):t is PlanScope["themes"][number]=>!!t),outcomes:[...new Set(weeks.flatMap(w=>weekOutcomes(plan,w)))]};
}
export function recommendMethodsAndAssessments(codes:string[],planWeeks:PlanWeek[]=[],exams:ExamInfo[]=[]):{methods:string[];assessments:string[]}{
 const fields=[...new Set(codes.map(fieldOf))];
 const methods:string[]=[];
 const assessments:string[]=[];
 if(fields.includes("O")){methods.push("rehberli-okuma");assessments.push("kontrol-listesi");}
 if(fields.includes("Y")){methods.push("yazma-atolyesi");assessments.push("rubrik");}
 if(fields.includes("D")){methods.push("dinleme-izleme");assessments.push("gozlem");}
 if(fields.includes("K")){methods.push("sesli-okuma");assessments.push("gozlem");}
 const weekTexts=planWeeks.map(w=>w.text||"").join(" ");
 if(/tartış|münazara|görüş|fikir\s+alışveriş/i.test(weekTexts)){methods.push("tartisma");}
 if(/grup|iş\s*birli|takım|birlikte/i.test(weekTexts)){methods.push("grup-calismasi");}
 if(exams.length>0||/sınav|yazılı\s+yoklama/i.test(weekTexts)){assessments.push("kisa-sinav");}
 if(fields.includes("Y")&&(exams.length>0||/ürün|dosya|portfolyo/i.test(weekTexts))){assessments.push("urun-dosyasi");}
 if(methods.length===0)methods.push("rehberli-okuma");
 if(assessments.length===0)assessments.push("gozlem","kontrol-listesi");
 return {methods:[...new Set(methods)],assessments:[...new Set(assessments)]};
}
export function buildMaarifReport(input:AutoInput):AutoResult{
 const {grade,year,month,plan,records,exams}=input,monthName=monthNames[month-1],range=monthRange(year,month);
 const scope=monthScope(plan,year,month),warnings:string[]=[],needsActual:string[]=[];
 const sel=input.selection;
 const themes=sel?scope.themes.filter(t=>sel.themes.includes(t.id)):scope.themes;
 const themeOutcomes=new Set(themes.flatMap(t=>t.outcomes));
 const scoped=scope.outcomes.filter(c=>!themes.length||themeOutcomes.has(c)||scope.weeks.some(w=>w.explicit&&w.outcomes.includes(c)));
 const candidateOutcomes=themes.length?scoped:scope.outcomes;
 const codes=(sel?candidateOutcomes.filter(c=>sel.outcomes.includes(c)):candidateOutcomes);
 const info=(c:string)=>(grade===5?officialGradeFiveOutcomes.find(o=>o.code===c):undefined)??input.outcomes.find(o=>o.code===c);
 if(!plan)warnings.push(`${grade}. sınıf için ${year} yıllık planı seçilmedi; tema ve çıktılar otomatik getirilemedi.`);
 else if(!scope.weeks.length)warnings.push(`${monthName} ayına denk gelen plan haftası bulunamadı.`);
 for(const t of themes)if(!t.verified)warnings.push(`"${t.title}" teması için çıktı eşleşmesi doğrulanmamış; resmî olarak etiketlenmedi.`);
 const rec=grade===5?records.filter(r=>codes.includes(r.outcome)&&r.date>=range.start&&r.date<=range.end).sort((a,b)=>b.date.localeCompare(a.date)):[];
 const recOf=(c:string)=>rec.find(r=>r.outcome===c);
 const official=(c:string)=>grade===5?officialGradeFiveOutcomes.find(o=>o.code===c):undefined;
 const ongoing=codes.filter(c=>recOf(c)?.status==="in-progress"),unknown=codes.filter(c=>!recOf(c));
 if(grade!==5)warnings.push("Öğretmen işlenme kayıtları ve resmî süreç bileşenleri bu sürümde yalnızca 5. sınıf için doğrulanmıştır.");
 if(unknown.length&&grade===5)needsActual.push(`${unknown.length} çıktı için işlenme kaydı bekleniyor`);
 if(!records.length&&grade===5)needsActual.push("fiilî işlenme / ders defteri kayıtları");
 const f:Record<string,string>={};
 f.grade=String(grade);f.month=monthName;
 f.themes=themes.length?`${monthName} ayı Türkçe dersi planlamasında ${themes.map(t=>t.title).join(" ve ")} ${themes.length===1?"temasına":"temalarına"} yönelik çalışmalar yapıldı.`:"";
 if(!codes.length){
  f.outcomes="";
 }else{
  const outcomeBlocks=codes.map(c=>{
   const o=info(c),of=official(c);
   let s=`• ${c} · ${o?.title??"Öğrenme çıktısı"}`;
   if(of&&of.processComponents.length){
    s+=`\n  - Süreç bileşenleri:\n`+of.processComponents.map(p=>`    ${p.letter}) ${p.text}`).join("\n");
   }
   return s;
  });
  const assigned=new Set<string>();
  const grouped=themes.flatMap(t=>{
   const indices=codes.map((c,i)=>t.outcomes.includes(c)&&!assigned.has(c)?i:-1).filter(i=>i>=0);
   indices.forEach(i=>assigned.add(codes[i]));
   return indices.length?[`${t.title}\n\n${indices.map(i=>outcomeBlocks[i]).join("\n\n")}`]:[];
  });
  const remaining=outcomeBlocks.filter((_,i)=>!assigned.has(codes[i]));
  f.outcomes=[...grouped,...remaining].join("\n\n");

 }

 const fields=[...new Set(codes.map(fieldOf))].filter(k=>skillNames[k]);
 const themeText=themes.map(t=>t.title).join(" ve ");
 const focus=codes.map(c=>info(c)?.title).filter((t):t is string=>!!t);
 f.skills=fields.map(k=>`${skillNames[k]}: ${codes.filter(c=>fieldOf(c)===k).map(c=>info(c)?.title||c).join("; ")}.`).join("\n\n");
 const monthExams=exams.filter(e=>e.date>=range.start&&e.date<=range.end&&(input.classId?e.classId===input.classId:e.classId.startsWith(`${grade}-`)));
 const recommendations=recommendMethodsAndAssessments(codes,scope.weeks,monthExams);
 const methods=sel?methodOptions.filter(m=>sel.methods.includes(m.id)):methodOptions.filter(m=>recommendations.methods.includes(m.id));
 const assessments=sel?assessmentOptions.filter(a=>sel.assessments.includes(a.id)):assessmentOptions.filter(a=>recommendations.assessments.includes(a.id));
 const weekTexts=[...new Set(scope.weeks.map(w=>w.text.trim()).filter(Boolean))];
 const completedMethods:Record<string,string>={"rehberli-okuma":"Metinler bölüm bölüm okundu; metnin konusu, önemli bilgileri ve anlatım özellikleri üzerinde duruldu.","tartisma":"Metindeki olay ve düşünceler üzerine sınıf içi konuşmalar yapıldı; görüşlerin gerekçeleriyle açıklanmasına yer verildi.","yazma-atolyesi":"Yazma öncesinde düşünceler düzenlendi; taslak oluşturma, metni gözden geçirme ve düzeltme çalışmaları yapıldı.","dinleme-izleme":"Dinleme öncesi hazırlık, dinleme sırasında not alma ve dinleme sonrasında anlamayı yoklayan çalışmalar yapıldı.","grup-calismasi":"Ortak görevler üzerinden düşünce paylaşımı ve birlikte çalışma etkinliklerine yer verildi.","sesli-okuma":"Sesli okuma ve kısa konuşma çalışmalarında vurgu, tonlama ve anlaşılır anlatım üzerinde duruldu."};
 f.methods=methods.length?`${monthName} ayında ${themeText?`“${themeText}” temaları çerçevesinde`:"seçilen öğrenme çıktıları doğrultusunda"} ders çalışmaları yürütüldü. ${methods.map(m=>completedMethods[m.id]||`${m.label} çalışmalarına yer verildi.`).join(" ")}`:"";
 if(weekTexts.length)f.methods+=`${f.methods?"\n\n":""}Çalışmalarda ele alınan metin ve etkinlikler:\n${weekTexts.map(t=>`• ${t}`).join("\n")}`;
 const literacy=focus.filter(t=>/söz varlığı|kelime|okuryazarlık|yazım|noktalama|dil yapı|görsel|grafik/i.test(t));
 f.literacy=literacy.length?`${monthName} ayında söz varlığı ve dil kullanımı metinlerle birlikte ele alındı. Kelimelerin bağlam içindeki anlamları ve anlatıma katkıları üzerinde duruldu. Çalışmalar şu öğrenme çıktılarıyla ilişkilendirildi:\n${literacy.map(t=>`• ${t}`).join("\n")}`:"";
 f.assessment=assessments.length?`${monthName} ayındaki değerlendirme çalışmalarında ${assessments.map(a=>a.label.toLocaleLowerCase("tr-TR")).join(", ")} esas alındı. Metne verilen cevaplar, sözlü anlatımlar ve yazılı ürünler ilgili öğrenme çıktıları açısından ele alındı. Değerlendirme, öğrencilerin sonraki çalışmalarına yön verecek geri bildirimlerle ilişkilendirildi.`:"";
 if(monthExams.length){
  f.assessment+=`${f.assessment?"\n\n":""}Sınav takvimi: ${monthExams.map(e=>`${e.title} (${shortDate(e.date)})`).join("; ")}.`;
  needsActual.push("sınav sonuçlarının sınıf içi yorumu");
 }
 needsActual.push("öğrenme kanıtı ve gözlem ayrıntıları","destekleme ve zenginleştirme uygulamaları","veli ve zümre görüşmeleri","karşılaşılan güçlükler");
 const support:string[]=[];
 if(fields.includes("O")||fields.includes("D"))support.push("Anlamayı desteklemek için metni kısa bölümler hâlinde ele alma, önemli bilgileri işaretleme ve yönlendirici sorularla yeniden inceleme.");
 if(fields.includes("Y"))support.push("Yazılı anlatımda kısa bir plan ve örnek başlangıç kullanma; düzeltmeyi tek seferde bütün metne yaymak yerine belirli bir ölçüte odaklama.");
 if(fields.includes("K"))support.push("Konuşma öncesinde anahtar kelimelerle hazırlık yapma ve kısa prova için zaman ayırma.");
 f.support=support.length?`${monthName} ayında destekleme çalışmaları metinleri kısa bölümlerde ele alma, yönergeleri aşamalı verme ve örneklerle açıklama üzerinde yoğunlaştırıldı. ${fields.includes("Y")?"Yazılı anlatımda plan oluşturma ve metni belirli ölçütlerle gözden geçirme çalışmalarına yer verildi. ":""}${fields.includes("K")?"Konuşma hazırlığında anahtar kelimeler ve kısa provalar kullanıldı.":""}`:"";
 f.enrichment=fields.length?`${themeText?`“${themeText}” temalarıyla ilgili`:"Seçilen çıktılarla ilgili"} çalışmalarda derinleşmek amacıyla ${[
  fields.includes("O")?"aynı konuyu ele alan iki metnin anlatımını ve gerekçelerini karşılaştırma":"",
  fields.includes("Y")?"metni farklı bir okuyucuya veya anlatım türüne göre yeniden yazma":"",
  fields.includes("D")?"dinlenen metindeki görüşleri başka bir kaynakla karşılaştırma":"",
  fields.includes("K")?"görüşünü örneklerle gerekçelendiren kısa bir sunum hazırlama":""
 ].filter(Boolean).join("; ")} çalışmalarına yer verildi.`:"";
 const days=officialDays.filter(d=>d.months.includes(month)).map(d=>d.title);
 f.schoolBased=days.length?`${monthName} ayı etkinlik takvimi: ${days.join("; ")}.\n${themeText?`“${themeText}” temalarıyla bağlantılı çalışmaların`:"Dersle bağlantılı çalışmaların"} okulun etkinlik planıyla ilişkisi üzerinde duruldu.`:"";
 const monthly=monthlyContext(month,monthName,themeText,fields.map(k=>skillNames[k]));
 f.values=monthly.values;
 const notes=rec.filter(r=>r.note.trim()).map(r=>`${r.outcome} (${shortDate(r.date)}): ${r.note.trim()}`);
 if(notes.length)f.assessment+=`${f.assessment?"\n\n":""}Ders kayıtlarından notlar:\n${notes.join("\n")}`;
 f.family=monthly.family;
 f.challenges=monthly.challenges;
 f.evidence=fields.map(k=>({O:"Okuma: Metne ilişkin cevaplar, kısa özetler ve anlamı açıklayan örnekler.",D:"Dinleme/izleme: Dinleme notları, anlama soruları ve içerikle ilgili kısa anlatımlar.",K:"Konuşma: Konu bütünlüğü, anlaşılır anlatım ve söz sırasını gözetmeye ilişkin çalışma örnekleri.",Y:"Yazma: Plan, yazı taslağı ve gözden geçirilmiş metinler."}[k])).filter(Boolean).join("\n");
 f.methods=themeProcess(plan,themes,codes,c=>info(c)?.title||c,monthName,range.start,range.end);
 f.skills=fields.map(k=>`${skillNames[k]} alanındaki çalışmalar temanın metinleri ve anlatım etkinlikleriyle birlikte ele alındı.`).join("\n");
 f.conceptual="Karşılaştırma, çözümleme ve tahmin etme çalışmaları metindeki bilgi ve olaylarla ilişkilendirildi. Düşüncelerin metinden örneklerle açıklanması üzerinde duruldu.";
 f.dispositions=`${monthName} ayında merak, dikkatini sürdürme ve bağımsız çalışma eğilimleri metin hazırlığı ve anlatım görevleriyle ele alındı. Düşünce paylaşımında farklı görüşleri dinleme ve sorumluluk alma üzerinde duruldu.`;
 f.socialEmotional="İletişim, iş birliği ve kendi çalışmasını gözden geçirme; sözlü anlatımlar, ortak görevler ve yazı düzeltme çalışmalarıyla ilişkilendirildi.";
 f.interdisciplinary=/atatürk|millî|milli/i.test(themeText)?"Tema metinleri Sosyal Bilgiler dersindeki tarih, vatandaşlık ve ortak yaşam konularıyla ilişkilendirildi. Görsellerin yorumlanmasında görsel anlatım, kaynak kullanımında bilgiye erişim üzerinde duruldu.":/oyun|spor/i.test(themeText)?"Tema metinleri Beden Eğitimi ve Spor dersindeki oyun kuralları ve birlikte hareket etme konularıyla ilişkilendirildi. Görsel ve yazılı kaynakların incelenmesinde bilgiye erişim ve görsel anlatım üzerinde duruldu.":"Tema metinlerinin günlük yaşam, sosyal çevre ve görsel anlatımla bağlantıları ele alındı. Kaynak kullanımında bilgiye erişim ve bilgiyi düzenleme üzerinde duruldu.";
 f.skillRelations="Metindeki bilgileri toplama, sıralama ve ilişkilendirme çalışmaları sözlü ve yazılı anlatıma taşındı. Dinleme ve okumada ele alınan içerik, konuşma ve yazma görevlerinde kullanıldı.";
 f.keyConcepts=[...new Set(focus.flatMap(t=>t.match(/söz varlığı|noktalama|yazım|hikâye|öyküleyici metin|beden dili|strateji|tahmin|yüzey anlam|ana düşünce/gi)||[]))].join(", ")||"Metnin konusu, anlam, anlatım, düşünceleri düzenleme ve söz varlığı";
 f.research=`“${themeText||monthName+" ayı"}” kapsamındaki konulara ilişkin bilgi toplama ve kısa notlar oluşturma çalışmaları yapıldı. Kaynaklardan seçilen bilgilerin kendi cümleleriyle anlatılması, metinlerle bağlantı kurulması ve sözlü ya da yazılı sunuma dönüştürülmesi üzerinde duruldu.`;
 f.summary=`${monthName} ayında “${themeText||"seçilen temalar"}” çerçevesinde ${fields.map(k=>skillNames[k].toLocaleLowerCase("tr-TR")).join(", ")} çalışmaları birlikte ele alındı. Öğrenme çıktıları metinlerin anlaşılması, düşüncelerin ifade edilmesi ve öğrenci ürünlerinin gözden geçirilmesiyle ilişkilendirildi. Destekleme ve zenginleştirme çalışmalarında temanın içeriği ve anlatım görevleri esas alındı.`;
 if(grade===5&&themes.length&&themes.every(t=>/oyun dünyası|atatürk.?ü tanımak/i.test(t.title))){
  f.skills="TAB1. Dinleme/İzleme\nTAB2. Okuma\nTAB3. Konuşma\nTAB4. Yazma";
  f.conceptual="KB1. Temel Beceriler\nKB2.4. Çözümleme\nKB2.12. Mevcut Bilgiye/Veriye Dayalı Tahmin Etme";
  f.dispositions="E1.1. Merak\nE2.1. Empati\nE2.4. Güven\nE2.5. Oyunseverlik\nE3.2. Odaklanma\nE3.3. Yaratıcılık";
  f.socialEmotional="SDB2.1. İletişim\nSDB2.2. İş Birliği\nSDB1.3. Kendine Uyarlama (Öz Yansıtma)\nSDB3.2. Esneklik";
  f.values="D1. Adalet\nD4. Dostluk\nD8. Mahremiyet\nD14. Saygı"+(/atatürk/i.test(themeText)?"\nD11. Özgürlük\nD16. Sorumluluk\nD19. Vatanseverlik":"");
  f.literacy="OB2. Dijital Okuryazarlık\nOB4. Görsel Okuryazarlık\nOB5. Kültür Okuryazarlığı"+(/atatürk/i.test(themeText)?"\nOB1. Bilgi Okuryazarlığı\nOB6. Vatandaşlık Okuryazarlığı":"");
  f.skillRelations="KB2.6. Bilgi Toplama\nKB2.13. Yapılandırma";
 }
 const detailedScope=`${monthName} ayında “${themeText||"seçilen temalar"}” kapsamında`;
 f.evidence+=`\n\n${detailedScope} öğrenme kanıtları yalnızca doğru cevap sayısı üzerinden değil, öğrencinin düşüncesini açıklama biçimi, metne dayanması ve çalışmasını gözden geçirmesi üzerinden ele alındı. Sözlü cevaplar, kısa notlar, yazı taslakları ve düzeltilmiş ürünler öğrenme sürecinin farklı aşamalarıyla ilişkilendirildi. Metni anlama ile anlatım becerileri aynı çalışma içinde birlikte değerlendirildi. Bir sonraki çalışmanın içeriği belirlenirken örnekler üzerinden yeniden ele alınması gereken kavramlar esas alındı.`;
 if(f.assessment)f.assessment+=`\n\n${detailedScope} değerlendirme, dersin sonunda yapılan tek bir etkinlikle sınırlandırılmadı. Metin öncesi sorularla ön bilgiler, metin sırasında verilen cevaplarla anlama süreci ve metin sonrasındaki anlatımlarla bilgiyi kullanma ele alındı. Yazılı çalışmalarda konu bütünlüğü, düşüncelerin sırası, kelime seçimi ve yazım özellikleri birlikte gözden geçirildi. Konuşma çalışmalarında anlaşılır ifade, dinleyiciye yönelme ve düşüncesini gerekçelendirme üzerinde duruldu. Geri bildirimlerde yalnızca yanlışın gösterilmesi yerine düzeltmenin nasıl yapılabileceği örneklerle açıklandı.`;
 f.conceptual+=`\n\n${detailedScope} metindeki önemli bilgileri seçme, olayları sıralama ve kişi ya da durumları karşılaştırma çalışmaları yapıldı. Tahminler metin ilerledikçe yeniden ele alındı; ilk düşünce ile metinden elde edilen bilginin ilişkisi açıklandı. Çözümleme çalışmalarında bütünün parçaları ve parçalar arasındaki bağlantılar üzerinde duruldu. Bilgi toplama ve düzenleme, sözlü ve yazılı anlatımın hazırlık aşamalarına taşındı.`;
 f.dispositions+=`\n\nTema metinlerinin başlıkları ve görselleri üzerinden merak uyandıran sorulara yer verildi. Çalışmanın amacını belirleme, dikkatini ilgili bilgiye yöneltme ve başladığı görevi sürdürme üzerinde duruldu. Farklı cevapların dinlenmesi ve metindeki kişilerin yaşantılarına farklı açılardan yaklaşılması ele alındı. Bireysel hazırlık ile ortak düşünce paylaşımı arasında bağlantı kuruldu; bağımsız düşünme ve sorumluluk alma, anlatım görevleriyle birlikte işlendi.`;
 f.socialEmotional+=`\n\n${detailedScope} söz sırasını gözetme, arkadaşının açıklamasını tamamlamasına fırsat verme ve farklı görüşleri saygılı biçimde ele alma üzerinde duruldu. Ortak görevlerde işin bölümlerini belirleme ve katkıları bir araya getirme çalışmaları yapıldı. Kendi metnini ya da anlatımını yeniden inceleyerek güçlü ve geliştirilmesi gereken yönleri ifade etme ele alındı. Görüş ayrılıkları metindeki gerekçeler ve örnekler üzerinden konuşularak iletişim çalışmaları dersin içeriğiyle ilişkilendirildi.`;
 f.values+=`\n\n${detailedScope} değerler ayrı bir öğüt listesi olarak değil, metindeki kişi ve olayların davranışları üzerinden işlendi. Davranışların başkalarını nasıl etkilediği ve farklı bir durumda nasıl hareket edilebileceği üzerine konuşmalar yapıldı. Ortak görevlerde sorumluluk alma, emeğe saygı ve adil paylaşım üzerinde duruldu. Sözlü ve yazılı anlatımlarda düşüncesini saygılı biçimde açıklama ve başka bir kişinin bakış açısını dikkate alma ele alındı.`;
 f.literacy+=`\n\nYazılı metin, görsel ve başlık arasındaki ilişki üzerinde duruldu. Görselin hangi bilgiyi verdiği ve metnin anlamına nasıl katkıda bulunduğu sorularla ele alındı. Bilgi içeren ifadeler seçilerek kendi cümleleriyle kısa notlar oluşturma çalışmaları yapıldı. Kaynaklardan yararlanılan görevlerde bilginin konuyla ilgisi ve farklı anlatımlarda nasıl kullanılacağı işlendi; metinlerdeki kültürel ve toplumsal unsurlar günlük yaşamla ilişkilendirildi.`;
 f.interdisciplinary+=`\n\nBağlantılar kurulurken Türkçe dersinin anlama ve anlatım amaçları korundu. Diğer alanlara ilişkin bilgiler, metindeki olay ve açıklamaları anlamlandırmak için kullanıldı. Kavramların farklı derslerdeki kullanım biçimleri örneklerle ele alındı; aynı konunun farklı bir metin, görsel veya açıklamada nasıl sunulduğu karşılaştırıldı. Böylece tema içeriği sözlü ve yazılı anlatım görevleri için anlamlı bir bağlam oluşturdu.`;
 f.skillRelations+=`\n\nDinleme ya da okumada seçilen önemli bilgiler konuşmanın hazırlığında kullanıldı. Konuşmada açıklanan düşünceler yazı planına taşındı; yazılan metinlerin yeniden okunmasıyla anlatım gözden geçirildi. Tahmin etme, karşılaştırma ve nedenlerini açıklama aynı metnin farklı aşamalarında uygulandı. Öğrenme çıktıları arasında bağlantılar kurularak tek bir etkinlikte birden fazla becerinin birlikte kullanılması üzerinde duruldu.`;
 f.keyConcepts+=`\n\nKavramlar metinlerden seçilen örneklerle işlendi. İlk karşılaşmada kısa açıklamalara yer verildi; sonraki çalışmalarda kavramın aynı ve farklı bağlamlardaki kullanımı ele alındı. Kelimenin sözlük anlamı ile metindeki anlamı arasındaki ilişki üzerinde duruldu. Yeni kelime ve ifadelerin kısa konuşmalarda ve yazılı anlatımlarda kullanılması için örnek cümle çalışmaları yapıldı.`;
 f.research+=`\n\nAraştırmanın hazırlığında konu sınırlandırıldı ve cevap aranacak sorular belirlenerek bilgi toplama süreci düzenlendi. Uzun metinleri doğrudan aktarmak yerine önemli bilgileri seçme ve kısa notlar hâline getirme üzerinde duruldu. Bilgiler tema metinleriyle ilişkilendirilerek açıklayıcı anlatıma dönüştürüldü. Kaynak kullanımında konuya uygunluk, bilginin anlaşılması ve kendi cümleleriyle ifade edilmesi esas alındı. Yazılı sunumlarda başlık, düşünce sırası ve sonuç bölümü üzerinde çalışıldı.`;
 f.enrichment+=`\n\n${detailedScope} aynı konunun farklı metinlerdeki anlatımı karşılaştırıldı. Bir görüşün gerekçesini genişletme, farklı bir bakış açısından kısa anlatım oluşturma ve metnin içeriğini başka bir anlatım biçimine dönüştürme çalışmaları yapıldı. Açık uçlu görevlerde yalnızca daha uzun ürün oluşturma değil, düşünceyi ayrıntılandırma ve örneklerle destekleme üzerinde duruldu. Kelime seçimi, anlatımın okuyucuya uygunluğu ve düşünceler arasındaki bağlantılar gözden geçirildi.`;
 f.support+=`\n\nMetni anlama çalışmalarında uzun yönergeler kısa basamaklara ayrıldı. Önemli bilgiler işaretlenerek metnin ilgili bölümüne yeniden dönüldü; cevapların dayanağını bulmaya yönelik yönlendirici sorular kullanıldı. Anlatım görevlerinde anahtar kelimeler, kısa planlar ve örnek başlangıçlar üzerinde çalışıldı. Düzeltme aşamasında içerik ve anlatım ayrı ayrı ele alındı; bir ölçüt üzerinden yapılan kısa tekrarın ardından aynı beceri farklı bir örnekle yeniden uygulandı.`;
 f.summary+=`\n\nAy boyunca tema hazırlığı, metin işleme, anlatım ve değerlendirme çalışmaları arasında bağlantı kuruldu. Öğrenme çıktıları tek tek sıralanmakla kalmadı; metni anlama ve düşüncesini ifade etme görevlerinde birlikte işlendi. Önceki metinlerde ele alınan kavramlar yeni çalışmalarda yeniden kullanıldı. Öğrenci ürünlerini gözden geçirme ve örnek üzerinden düzeltme çalışmalarıyla sonraki öğrenmelere geçiş hazırlandı. Gelecek ayın tema ve çıktılarına yönelik planlamada bu çalışma sürekliliği esas alındı.`;
 f.family+=`\n\nEvde sürdürülebilecek okuma çalışmalarının dersin içeriğiyle bağlantısı ele alındı. Öğrencinin yerine metin yazılması yerine kendi anlatımını oluşturmasına fırsat verilmesi üzerinde duruldu. Zümre çalışmalarına temel oluşturabilecek metin seçimi, ortak değerlendirme ölçütleri ve destek ihtiyacı aynı çerçevede değerlendirildi. İş birliğinin odağı düzenli okuma, bağımsız çalışma ve okulda ele alınan kavramların günlük yaşamda kullanılması olarak belirlendi.`;
 f.challenges+=`\n\nAnlama ve anlatım görevlerinde ortaya çıkabilecek güçlükler metnin uzunluğu, yönergelerin karmaşıklığı ve önceki öğrenmelerle ilişki açısından ele alındı. Tek bir cevap üzerinden öğrencinin bütün becerilerine ilişkin yargıya varılmadı; farklı çalışma örnekleri birlikte değerlendirme yaklaşımı benimsendi. Destek çalışmalarında kısa tekrar, somut örnek, kelime çalışması ve aşamalı anlatım uygulandı. Sonraki metinlerde aynı beceriyi farklı bağlamda yeniden ele alma üzerinde duruldu.`;
 const nm=month===12?1:month+1;
 // After August the next September belongs to a new academic year, not the old one.
 const nextScope=plan&&month!==8?monthScope(plan,year,nm):null;
 f.next=nextScope?.themes.length?`${monthNames[nm-1]} ayının çalışma başlıkları: ${nextScope.themes.map(t=>t.title).join(", ")}.\n${nextScope.outcomes.map(c=>`${c}${info(c)?` · ${info(c)!.title}`:""}`).join("\n")}`:"";
 if(ongoing.length)f.next+=`${f.next?"\n\n":""}İşlenişi devam eden çıktılar için takip: ${ongoing.join(", ")}.`;
 if(f.schoolBased)f.schoolBased+=`\n\nOkulun etkinlik takvimindeki konular, tema metinlerinin anlama ve anlatım çalışmalarıyla ilişkilendirildi. Belirli günlerin anlamı üzerinde durulurken kısa konuşma, bilgilendirici metin ve görsel yorumlama çalışmalarının dersin öğrenme çıktılarıyla bağlantısı ele alındı. Farklı ders ve etkinlik alanlarıyla kurulacak ilişkilerde öğrencinin kendi düşüncesini ifade etmesi, bilgi toplaması ve bilgiyi düzenlemesi esas alındı.`;
 if(f.next)f.next+=`\n\nSonraki ay yeni temaya geçmeden önce önceki metinlerde ele alınan temel kavramların kısa çalışmalarla hatırlatılması planlandı. Metni anlama, söz varlığı ve düşünceleri düzenleme çalışmalarının yeni içerikle birlikte sürdürülmesi kararlaştırıldı. Yazılı ürünleri gözden geçirme ve konuşmayı kısa bir planla hazırlama çalışmalarının yeni temada da kullanılması öngörüldü. Destek ve zenginleştirme görevlerinin metinlerin niteliğine ve ders içi çalışma örneklerine göre çeşitlendirilmesi planlandı.`;
 const rows=scope.weeks.filter(w=>!sel||w.themeIds.some(id=>sel.themes.includes(id))||w.explicit&&w.outcomes.some(c=>codes.includes(c))).map(w=>{
  const wc=plan?weekOutcomes(plan,w).filter(c=>codes.includes(c)):[];
  const wt=w.themeIds.filter(id=>!sel||sel.themes.includes(id)).map(id=>plan?.themes.find(t=>t.id===id)?.title).filter(Boolean).join(", ");
  const recorded=rec.filter(r=>wc.includes(r.outcome)&&r.date>=w.start&&r.date<=w.end);
  const done=recorded.filter(r=>r.status==="done");
  const activity=done.length?`İşlenen çıktılar: ${done.map(r=>r.outcome).join(", ")}`:w.text.trim()?`${w.text.trim()} metni ve etkinlikleri üzerinde çalışıldı.`:"Tema kapsamındaki okuma ve anlatım çalışmaları yapıldı.";
  const weeklySkills=[...new Set(wc.map(fieldOf))].filter(k=>skillNames[k]);
  const evidence=weeklySkills.map(k=>({O:"Metne ilişkin cevaplar, kısa özet ve metinden seçilen gerekçeler",D:"Dinleme notları ve anlama sorularına verilen cevaplar",K:"Kısa konuşma veya sunum sırasında anlatım ve dinleme ölçütleri",Y:"Yazı taslağı, gözden geçirilmiş metin ve düzeltme örnekleri"}[k])).filter(Boolean).join("; ");
  const noteText=recorded.filter(r=>r.note.trim()).map(r=>r.note.trim()).join("; ");
  const next=recorded.some(r=>r.status==="in-progress")?"Devam eden çıktılar kısa tekrar ve tamamlayıcı çalışmalarla takip edilecek.":weeklySkills.includes("Y")?"Yazılı ürünler içerik ve anlatım bakımından gözden geçirilecek; ihtiyaç duyulan noktalarda kısa düzeltme çalışmaları yapılacak.":weeklySkills.includes("D")?"Anlama soruları ve kısa anlatımlarla öğrenme izlenecek; ihtiyaç duyulan bölümler yeniden dinleme ve yönlendirici sorularla ele alınacak.":"Metne ilişkin cevaplar ve kısa anlatımlar üzerinden öğrenme izlenecek; ihtiyaçlara göre tekrar ve destek çalışmaları düzenlenecek.";
  return [`${w.number}. hafta\n${shortDate(w.start)}–${shortDate(w.end)}`,`${wt}${weeklySkills.length?`\n${weeklySkills.map(k=>skillNames[k]).join(", ")}`:""}`,activity,noteText||evidence||"Çalışmaya ilişkin öğrenci cevapları ve ürün örnekleri",next];
 });

 return {fields:f,rows,warnings,needsActual:[...new Set(needsActual)],themes:scope.themes.map(t=>({id:t.id,title:t.title,verified:t.verified})),outcomes:scope.outcomes};
}
export type MergeResult={fields:Record<string,string>;sig:Record<string,string>;replaced:string[];protectedKeys:string[]};
export function parseSig(text:string|undefined):Record<string,string>{try{const v=JSON.parse(text||"{}");return v&&typeof v==="object"&&!Array.isArray(v)?Object.fromEntries(Object.entries(v).filter(([,x])=>typeof x==="string")) as Record<string,string>:{};}catch{return {};}}
// A section is rewritten only when empty, still identical to the last generated text, or explicitly forced.
export function mergeAuto(current:Record<string,string>,auto:Record<string,string>,force:string[]=[],limit:(key:string)=>number=()=>8000):MergeResult{
 const sig=parseSig(current.autoSig),fields={...current},replaced:string[]=[],protectedKeys:string[]=[],nextSig={...sig};
 for(const [k,v] of Object.entries(auto)){
  if(k==="grade"||k==="month")continue;
  const cur=current[k]??"",free=!reportContent(k,cur).trim()||sig[k]===hashText(cur)||force.includes(k);
  if(cur===v){nextSig[k]=hashText(v);continue;}
  if(free){fields[k]=v.slice(0,limit(k));nextSig[k]=hashText(fields[k]);replaced.push(k);}else protectedKeys.push(k);
 }
 return {fields,sig:nextSig,replaced,protectedKeys};
}
export const autoFieldLabels:Record<string,string>={grade:"Sınıf",month:"Ay",themes:"Temalar",outcomes:"Öğrenme çıktıları",skills:"Beceriler",methods:"Tema işlenişi",evidence:"Öğrenme kanıtları",conceptual:"Kavramsal beceriler",dispositions:"Eğilimler",socialEmotional:"Sosyal-duygusal beceriler",interdisciplinary:"Disiplinler arası ilişkiler",skillRelations:"Beceriler arası ilişkiler",keyConcepts:"Anahtar kavramlar",research:"Araştırma görevleri",summary:"Genel değerlendirme",literacy:"Okuryazarlık",assessment:"Ölçme ve değerlendirme",support:"Destekleme",enrichment:"Zenginleştirme",schoolBased:"Okul temelli",values:"Değerler",family:"Veli ve zümre",challenges:"Güçlükler",next:"Sonraki ay"};
