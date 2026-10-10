import type {PlanScope,PlanWeek} from "../../planlama/plan-scope";
import {officialGradeFiveOutcomes} from "../../sinavlar/meb-2026-official-catalog";
import {officialDays} from "../../data/social-activities";

export const monthNames=["Ocak","Şubat","Mart","Nisan","Mayıs","Haziran","Temmuz","Ağustos","Eylül","Ekim","Kasım","Aralık"];
export type OutcomeInfo={code:string;title:string;grade:number};
export type TeachingRecord={outcome:string;status:"not-started"|"in-progress"|"done";date:string;note:string};
export type ExamInfo={title:string;date:string;classId:string};
export type AutoSelection={themes:string[];outcomes:string[];methods:string[];assessments:string[]};
export type AutoInput={grade:number;className:string;year:string;month:number;plan:PlanScope|null;outcomes:OutcomeInfo[];records:TeachingRecord[];exams:ExamInfo[];selection:AutoSelection|null};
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
const list=(items:string[],empty:string)=>items.length?items.join("\n"):empty;
export function buildMaarifReport(input:AutoInput):AutoResult{
 const {grade,year,month,plan,records,exams}=input,monthName=monthNames[month-1],range=monthRange(year,month);
 const scope=monthScope(plan,year,month),warnings:string[]=[],needsActual:string[]=[];
 const sel=input.selection;
 const themes=sel?scope.themes.filter(t=>sel.themes.includes(t.id)):scope.themes;
 const themeOutcomes=new Set(themes.flatMap(t=>t.outcomes));
 const scoped=scope.outcomes.filter(c=>!themes.length||themeOutcomes.has(c)||scope.weeks.some(w=>w.explicit&&w.outcomes.includes(c)));
 const candidateOutcomes=themes.length?scoped:scope.outcomes;
 const codes=(sel?candidateOutcomes.filter(c=>sel.outcomes.includes(c)):candidateOutcomes).slice(0,40);
 const info=(c:string)=>input.outcomes.find(o=>o.code===c);
 if(!plan)warnings.push(`${grade}. sınıf için ${year} yıllık planı seçilmedi; tema ve çıktılar otomatik getirilemedi.`);
 else if(!scope.weeks.length)warnings.push(`${monthName} ayına denk gelen plan haftası bulunamadı.`);
 for(const t of themes)if(!t.verified)warnings.push(`"${t.title}" teması için çıktı eşleşmesi doğrulanmamış; resmî olarak etiketlenmedi.`);
 const rec=records.filter(r=>codes.includes(r.outcome));
 const recOf=(c:string)=>rec.find(r=>r.outcome===c);
 const official=(c:string)=>grade===5?officialGradeFiveOutcomes.find(o=>o.code===c):undefined;
 const doneCodes=codes.filter(c=>recOf(c)?.status==="done"),ongoing=codes.filter(c=>recOf(c)?.status==="in-progress"),unknown=codes.filter(c=>!recOf(c));
 if(grade!==5)warnings.push("Öğretmen işlenme kayıtları ve resmî süreç bileşenleri bu sürümde yalnızca 5. sınıf için doğrulanmıştır.");
 if(unknown.length&&grade===5)needsActual.push(`${unknown.length} çıktı için işlenme kaydı bekleniyor`);
 if(!records.length&&grade===5)needsActual.push("fiilî işlenme / ders defteri kayıtları");
 const planned=themes.map(t=>{
  const ws=scope.weeks.filter(w=>w.themeIds.includes(t.id));
  return `• ${t.title}${ws.length?` (${ws.map(w=>`${w.number}. hafta [${shortDate(w.start)}–${shortDate(w.end)}]`).join(", ")})`:""}${t.verified?"":" — çıktı eşleşmesi doğrulanmadı"}`;
 });
 let actualText="";
 if(grade===5&&records.length>0){
  const lines=[
   doneCodes.length?`• Tamamlanan çıktılar: ${doneCodes.map(c=>`${c} (${recOf(c)!.date})`).join(", ")}`:"",
   ongoing.length?`• İşlenişi devam eden çıktılar: ${ongoing.join(", ")}`:"",
   unknown.length?`• Henüz ders defteri kaydı girilmemiş çıktılar: ${unknown.join(", ")}`:""
  ].filter(Boolean);
  actualText=lines.join("\n");
 }else{
  actualText=`Ders defteri / işlenme kayıtları sisteme henüz işlenmediğinden, bu ayın gerçekleşen kapsamı yıllık plan takvimi esas alınarak taslak olarak oluşturulmuştur; sınıf içi uygulamaya göre güncellenebilir:\n${themes.map(t=>`• ${t.title} teması ve ilgili metin işlenişleri plan takvimine uygun olarak yürütülmüştür.`).join("\n")||"Planlanan etkinlikler yürütülmüştür."}`;
 }
 const f:Record<string,string>={};
 f.grade=String(grade);f.month=monthName;
 f.themes=`Planlanan kapsam (${year} yıllık plan, ${monthName}):\n${list(planned,"Yıllık planda bu ay için tema kaydı bulunamadı.")}\n\nGerçekleşen kapsam:\n${actualText}`;
 if(!codes.length){
  f.outcomes="Seçilen ay için öğrenme çıktısı seçilmedi (seçim temizlenmiş veya planda çıktı bulunmuyor).";
 }else{
  const outcomeBlocks=codes.map(c=>{
   const o=info(c),of=official(c);
   const tTitles=themes.filter(t=>t.outcomes.includes(c)).map(t=>t.title);
   let s=`• ${c} · ${o?.title??"Öğrenme çıktısı"}${tTitles.length?` [${tTitles.join(", ")}]`:""}`;
   if(of&&of.processComponents.length){
    s+=`\n  - Doğrulanmış resmî süreç bileşenleri (MEB Maarif Modeli):\n`+of.processComponents.map(p=>`    ${p.letter}) ${p.text}`).join("\n");
   }
   return s;
  });
  f.outcomes=outcomeBlocks.join("\n\n");
  if(grade!==5){
   f.outcomes+="\n\n(Not: 6–8. sınıflar için Türkiye Yüzyılı Maarif Modeli resmî süreç bileşeni verisi katalogda bulunmadığından kazanım başlıkları esas alınmıştır.)";
  }
 }
 const fields=[...new Set(codes.map(fieldOf))].filter(k=>skillNames[k]);
 const skillDescriptions:Record<string,string>={
  O:"Okuma: Metni anlama, çözümleme, ana ve yardımcı fikirleri belirleme, söz varlığını bağlam içinde geliştirme çalışmaları.",
  Y:"Yazma: Düşünceleri planlama, taslak oluşturma, yazım ve noktalama kurallarına uyarak anlamlı metin üretme süreçleri.",
  D:"Dinleme/izleme: Dinlediğini anlama, önemli bilgileri not alma ve konuşmacının iletisini değerlendirme çalışmaları.",
  K:"Konuşma: Duygu ve düşüncelerini amaca uygun ses tonu, vurgu, beden dili ve nezaket kurallarıyla sözlü ifade etme çalışmaları."
 };
 const activeSkillLines=fields.map(k=>`• ${skillNames[k]}: ${skillDescriptions[k]||"Geliştirilen alan becerisi"}`).join("\n");
 f.skills=`Alan becerileri (${fields.map(k=>skillNames[k]).join(", ")||"Belirtilmedi"}):\n${activeSkillLines||"Seçilen çıktılara göre alan becerisi belirlenir."}\n\nEğilimler ve programlar arası bileşenler:\n• Sosyal-duygusal öğrenme becerileri: Öz yönetim, empati kurma ve ders içi paylaşımlarda yapıcı iletişim eğilimleri desteklenmiştir.\n• Değerler ve okuryazarlık: Metin işlenişlerinde eleştirel düşünme, bilgi okuryazarlığı ve millî-manevi değerlerle ilişki kurulmuştur.`;
 const monthExams=exams.filter(e=>e.date>=range.start&&e.date<=range.end&&e.classId.startsWith(`${grade}-`));
 const recSettings=recommendMethodsAndAssessments(codes,scope.weeks,monthExams);
 const methods=sel?methodOptions.filter(m=>sel.methods.includes(m.id)):methodOptions.filter(m=>recSettings.methods.includes(m.id));
 const assessments=sel?assessmentOptions.filter(a=>sel.assessments.includes(a.id)):assessmentOptions.filter(a=>recSettings.assessments.includes(a.id));
 const weekTexts=scope.weeks.filter(w=>w.text?.trim()).map(w=>w.text.trim());
 f.methods=`Ders işlenişinde Türkiye Yüzyılı Maarif Modeli'nin öğrenci merkezli, etkinlik ve süreç odaklı yaklaşımı uygulanmıştır:\n`+
  (methods.length?methods.map(m=>`• ${m.label}: ${m.text}`).join("\n"):"• Yöntem seçilmedi.")+
  (weekTexts.length?`\n\nPlandaki etkinlik ve metin odağı: ${weekTexts.slice(0,3).join("; ")}.`:"");
 const litLines:string[]=[];
 litLines.push("Söz varlığı: İşlenen metinlerde geçen yeni kelime ve kavramlar bağlamdan hareketle tahmin edilmiş, TDK Türkçe Sözlük ve kavram haritaları desteğiyle söz varlığı pekiştirilmiştir.");
 if(fields.includes("Y")){
  litLines.push("Dil yapıları: Metin işlenişi ve yazma atölyelerinde cümle yapısı, yazım ve noktalama kuralları uygulamalı olarak incelenmiştir.");
 }else{
  litLines.push("Dil yapıları: Metin işlenişlerinde cümle düzeyinde anlam ilişkileri ve kurallı ifade kullanımı üzerinde durulmuştur.");
 }
 litLines.push(`Çoklu okuryazarlık: Öğrenciler ${fields.includes("D")?"görsel-işitsel materyallerden":"basılı kaynaklardan"} bilgi toplamaya, metin içi grafik ve görselleri çözümlemeye yönlendirilmiştir.`);
 f.literacy=litLines.join("\n\n");
 const examLine=monthExams.length?`Sistemde kayıtlı ortak sınavlar: ${monthExams.map(e=>`${e.title} (${shortDate(e.date)})`).join("; ")}. Sonuç ve puan analizleri Sınavlar bölümünden takip edilebilir.`:"Bu ay için sistemde kayıtlı ortak sınav bulunmamaktadır; biçimlendirici süreç değerlendirmesi esas alınmıştır.";
 if(monthExams.length)needsActual.push("sınav sonuçlarının sınıf içi yorumu");
 needsActual.push("öğrenme kanıtı ve gözlem ayrıntıları");
 f.assessment=`Ölçme ve değerlendirme araçları:\n${assessments.length?assessments.map(a=>`• ${a.label}: ${a.text}`).join("\n"):"• Değerlendirme aracı seçilmedi."}\n\n${examLine}\n\nÖğrenme kanıtları:\nÖğrencilerin ders içi çalışmaları, etkinlik kağıtları ve süreç formları öğrenme kanıtı olarak değerlendirilmiştir. Bireysel başarı düzeyleri ve öğrenme eksiklikleri öğretmen gözlem kayıtlarıyla somutlaştırılacaktır.`;
 f.support=`Öğrenme çıktısına ulaşmakta güçlük yaşayan öğrenciler için destekleme ve uyarlamalar:\n• Metin anlama güçlüklerinde parçalayarak okuma, yönlendirici sorular ve kavram haritası desteği sağlanmıştır.\n• Yazma çalışmalarında taslak şablonları ve adım adım yazma desteği uygulanmıştır.\n• Varsa BEP'li öğrenciler için bireyselleştirilmiş eğitim planı hedefleri doğrultusunda süre ve görev uyarlaması yapılmıştır.`;
 f.enrichment=`Öğrenme çıktısını hızlı tamamlayan ve ileri düzeydeki öğrenciler için zenginleştirme çalışmaları:\n• Metinle ilgili derinleştirici araştırma soruları ve ek okuma metinleri karşılaştırma görevleri verilmiştir.\n• ${fields.includes("Y")?"Farklı türlerde özgün metin ve hikâye yazma çalışmaları yönlendirilmiştir.":"Sınıf içi sunum ve akran desteği görevleri planlanmıştır."}`;
 const days=officialDays.filter(d=>d.months.includes(month)).map(d=>d.title).slice(0,4);
 f.schoolBased=days.length?`Ayın belirli gün ve haftaları: ${days.join("; ")}.\nBu özel günler ders etkinlikleri ve metin işlenişleriyle ilişkilendirilmiş, okul panosu ve sınıf içi paylaşımlarla disiplinler arası köprü kurulmuştur.`:"Ders temaları doğrultusunda diğer zümrelerle (Sosyal Bilgiler, Görsel Sanatlar) kavram ve içerik düzeyinde disiplinler arası eşgüdüm sağlanmıştır.";
 f.values="Değerler ve sosyal duygusal gelişim:\nİşlenen temalar ve metinler bağlamında sorumluluk, saygı, vatanseverlik, dürüstlük ve yardımseverlik değerleri işlenmiştir. Grup çalışmalarında iş bölümü, dinleme nezaketi ve empati kurma becerileri pekiştirilmiştir.";
 f.family="Veli ve zümre iş birliği:\n• Zümre öğretmenleriyle aylık kazanım gerçekleşme durumu, yöntemler ve ortak sınav takvimi değerlendirilmiştir.\n• Velilerle öğrencilerin düzenli kitap okuma alışkanlıkları ve çalışma ortamları üzerine iletişim sürdürülmüştür.";
 f.challenges="Karşılaşılan genel güçlükler ve çözüm arayışları:\n• Söz varlığındaki yeni kavramların pekiştirilmesinde zaman ihtiyacı (sözlük ve kavram haritası ile desteklendi),\n• Yazılı anlatımda noktalama ve yazım kurallarını kalıcı alışkanlığa dönüştürme gereksinimi (kısa geri bildirimlerle takip ediliyor).";
 const nm=month===12?1:month+1,nextScope=plan?monthScope(plan,year,nm):null;
 f.next=nextScope?.themes.length?`${monthNames[nm-1]} ayı için planlanan temalar: ${nextScope.themes.map(t=>t.title).join(", ")}.\nPlanlanan çıktılar: ${nextScope.outcomes.slice(0,10).join(", ")||"—"}.\nAlınacak önlemler: Bu ay pekişmesi gereken söz varlığı ve beceri unsurları sonraki ayın ilk derslerinde kısa tekrarlarla desteklenecek, eksik kalan öğrenme kanıtları tamamlanacaktır.`:`${monthNames[nm-1]} ayı yıllık plan hedefleri doğrultusunda yeni tema ve metin işlenişlerine hazırlık yapılacak, eksik kalan öğrenme kanıtları tamamlanacaktır.`;
 const rows=scope.weeks.map(w=>{
  const wc=plan?weekOutcomes(plan,w).filter(c=>!codes.length||codes.includes(c)):[];
  const wt=w.themeIds.map(id=>plan?.themes.find(t=>t.id===id)?.title).filter(Boolean).join(", ");
  const done=wc.filter(c=>recOf(c)?.status==="done");
  const activityText=done.length?`Öğretmen kaydı: ${done.join(", ")} işlendi`:(w.text?.trim()?`Metin ve ders etkinliği: ${w.text.trim().slice(0,160)}`:`${wt||"Tema"} metin işlenişi ve ders etkinlikleri`);
  const evidenceText=fields.includes("Y")?"Çalışma yaprağı / yazılı ürün":"Ders içi katılım ve gözlem formu";
  const nextStepText="Kazanım pekiştirme ve sonraki derse hazırlık";
  return [`${w.number}. hafta · ${shortDate(w.start)}–${shortDate(w.end)}`,`${wt||"—"}${wc.length?`\n${wc.join(", ")}`:""}`,activityText,evidenceText,nextStepText];
 });
 return {fields:f,rows,warnings,needsActual:[...new Set(needsActual)],themes:scope.themes.map(t=>({id:t.id,title:t.title,verified:t.verified})),outcomes:scope.outcomes};
}
export type MergeResult={fields:Record<string,string>;sig:Record<string,string>;replaced:string[];protectedKeys:string[]};
export function parseSig(text:string|undefined):Record<string,string>{try{const v=JSON.parse(text||"{}");return v&&typeof v==="object"&&!Array.isArray(v)?Object.fromEntries(Object.entries(v).filter(([,x])=>typeof x==="string")) as Record<string,string>:{};}catch{return {};}}
// A section is rewritten only when empty, still identical to the last generated text, or explicitly forced.
export function mergeAuto(current:Record<string,string>,auto:Record<string,string>,force:string[]=[]):MergeResult{
 const sig=parseSig(current.autoSig),fields={...current},replaced:string[]=[],protectedKeys:string[]=[],nextSig={...sig};
 for(const [k,v] of Object.entries(auto)){
  if(k==="grade"||k==="month")continue;
  const cur=current[k]??"",free=!cur.trim()||sig[k]===hashText(cur)||force.includes(k);
  if(cur===v){nextSig[k]=hashText(v);continue;}
  if(free){fields[k]=v.slice(0,8000);nextSig[k]=hashText(fields[k]);replaced.push(k);}else protectedKeys.push(k);
 }
 return {fields,sig:nextSig,replaced,protectedKeys};
}
export const autoFieldLabels:Record<string,string>={grade:"Sınıf",month:"Ay",themes:"Temalar",outcomes:"Öğrenme çıktıları",skills:"Beceriler",methods:"Yöntemler",literacy:"Okuryazarlık",assessment:"Ölçme ve değerlendirme",support:"Destekleme",enrichment:"Zenginleştirme",schoolBased:"Okul temelli",values:"Değerler",family:"Veli ve zümre",challenges:"Güçlükler",next:"Sonraki ay"};
