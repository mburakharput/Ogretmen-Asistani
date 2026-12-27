import {classes} from "../../data/school";
import {dailySections} from "./daily-auto-plan";
import {reportContent} from "./draft-guidance";
import {teacherTools} from "./tool-catalog";
import {rubricTotal,type ToolDocument} from "./tool-model";
import {categoryOf} from "./occasion-profiles";
import {longDate} from "./occasion-drafts";
export const escapeHtml=(s:string)=>s.replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]!));
// Each source line is a separate paragraph: forced line breaks stretch justified Word lines.
export const dailyParagraphs=(s:string)=>s.split(/\n/).filter(p=>p.trim()).map(p=>`<p${/^(?:T\.[A-ZÇĞİÖŞÜ]\.|[a-zçğıöşü]\)|[•–-]\s)/iu.test(p.trim())?' style="text-align:left;text-indent:0"':''}>${escapeHtml(p.trim())}</p>`).join("");
const e=escapeHtml,lines=(s:string)=>e(s||"—").replace(/\n/g,"<br>"),section=(title:string,text:string)=>`<h3>${e(title)}</h3><p>${lines(text)}</p>`;
const table=(heads:string[],rows:string[][])=>`<table><thead><tr>${heads.map(h=>`<th>${e(h)}</th>`).join("")}</tr></thead><tbody>${rows.map(row=>`<tr>${row.map(c=>`<td>${lines(c)}</td>`).join("")}</tr>`).join("")}</tbody></table>`;

// Category colour palettes for pano cards — also used by PanoRenderer
export const panoPaletteMap:Record<string,{bg:string;accent:string;border:string;text:string}>={
 milli: {bg:"#eff6ff",accent:"#1d4ed8",border:"#3b82f6",text:"#1e3a8a"},
 ogretmen:{bg:"#fdf4ff",accent:"#7e22ce",border:"#a855f7",text:"#4a044e"},
 okuma:  {bg:"#f0fdf4",accent:"#15803d",border:"#22c55e",text:"#14532d"},
 cevre:  {bg:"#f0fdf4",accent:"#16a34a",border:"#4ade80",text:"#166534"},
 toplum: {bg:"#fff7ed",accent:"#c2410c",border:"#fb923c",text:"#7c2d12"},
 saglik: {bg:"#fff1f2",accent:"#be123c",border:"#fb7185",text:"#881337"},
 bilim:  {bg:"#f0f9ff",accent:"#0369a1",border:"#38bdf8",text:"#0c4a6e"},
};
export const panoDefaultPalette={bg:"#f8fafc",accent:"#475569",border:"#94a3b8",text:"#1e293b"};

// Decorative SVG for each category
export const panoSvgIcon=(cat:string):string=>{
 if(cat==="milli")return`<svg width="48" height="48" viewBox="0 0 48 48" fill="none"><rect width="48" height="48" rx="12" fill="#dbeafe"/><path d="M8 24 L16 14 L24 24 L32 14 L40 24" stroke="#1d4ed8" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M8 30 L40 30" stroke="#1d4ed8" stroke-width="2.5" stroke-linecap="round"/><rect x="18" y="32" width="12" height="6" rx="2" fill="#1d4ed8"/></svg>`;
 if(cat==="ogretmen")return`<svg width="48" height="48" viewBox="0 0 48 48" fill="none"><rect width="48" height="48" rx="12" fill="#f3e8ff"/><rect x="10" y="28" width="28" height="12" rx="3" fill="#7e22ce" opacity="0.2"/><path d="M24 12 L30 20 L24 26 L18 20 Z" fill="#7e22ce"/><path d="M14 36 L34 36" stroke="#7e22ce" stroke-width="2" stroke-linecap="round"/><circle cx="24" cy="18" r="5" fill="#a855f7" opacity="0.7"/></svg>`;
 if(cat==="okuma")return`<svg width="48" height="48" viewBox="0 0 48 48" fill="none"><rect width="48" height="48" rx="12" fill="#dcfce7"/><rect x="10" y="10" width="18" height="26" rx="2" fill="#15803d" opacity="0.15"/><rect x="14" y="10" width="18" height="26" rx="2" fill="#22c55e" opacity="0.3"/><rect x="18" y="10" width="18" height="26" rx="2" fill="#15803d" opacity="0.8"/><path d="M22 18 L32 18 M22 22 L32 22 M22 26 L28 26" stroke="white" stroke-width="1.5" stroke-linecap="round"/></svg>`;
 if(cat==="cevre")return`<svg width="48" height="48" viewBox="0 0 48 48" fill="none"><rect width="48" height="48" rx="12" fill="#dcfce7"/><path d="M24 36 L24 22" stroke="#16a34a" stroke-width="3" stroke-linecap="round"/><path d="M24 22 Q16 16 18 8 Q26 12 24 22" fill="#16a34a"/><path d="M24 26 Q32 20 30 12 Q22 16 24 26" fill="#4ade80" opacity="0.8"/></svg>`;
 if(cat==="toplum")return`<svg width="48" height="48" viewBox="0 0 48 48" fill="none"><rect width="48" height="48" rx="12" fill="#ffedd5"/><circle cx="17" cy="20" r="5" fill="#fb923c" opacity="0.6"/><circle cx="31" cy="20" r="5" fill="#c2410c" opacity="0.6"/><path d="M10 36 Q10 28 17 28 Q24 28 24 28 Q24 28 31 28 Q38 28 38 36" fill="#c2410c" opacity="0.3"/><path d="M14 32 Q14 28 20 28 Q26 28 26 28" fill="#fb923c" opacity="0.4"/></svg>`;
 if(cat==="saglik")return`<svg width="48" height="48" viewBox="0 0 48 48" fill="none"><rect width="48" height="48" rx="12" fill="#ffe4e6"/><rect x="21" y="11" width="6" height="26" rx="3" fill="#be123c" opacity="0.8"/><rect x="11" y="21" width="26" height="6" rx="3" fill="#be123c" opacity="0.8"/></svg>`;
 if(cat==="bilim")return`<svg width="48" height="48" viewBox="0 0 48 48" fill="none"><rect width="48" height="48" rx="12" fill="#e0f2fe"/><circle cx="24" cy="20" r="8" fill="none" stroke="#0369a1" stroke-width="2.5"/><path d="M24 28 L24 36" stroke="#0369a1" stroke-width="2.5" stroke-linecap="round"/><path d="M16 36 L32 36" stroke="#0369a1" stroke-width="2.5" stroke-linecap="round"/><circle cx="24" cy="20" r="3" fill="#38bdf8"/></svg>`;
 return`<svg width="48" height="48" viewBox="0 0 48 48" fill="none"><rect width="48" height="48" rx="12" fill="#f1f5f9"/><circle cx="24" cy="24" r="12" fill="#94a3b8" opacity="0.4"/></svg>`;
};

function panoBoardHtml(d:ToolDocument,contextId?:number):string{
 const cat=contextId?categoryOf(contextId):"toplum";
 const p=panoPaletteMap[cat]||panoDefaultPalette;
 const icon=panoSvgIcon(cat);
 const cards=d.rows.map(r=>`
  <div class="pano-card" style="background:${p.bg};border-color:${p.border}">
   <div class="pano-card-header" style="color:${p.accent}">${e(r[0])}</div>
   <div class="pano-card-body" style="color:${p.text}">${lines(r[1])}</div>
  </div>`).join("");
 const extraPage=`<div class="pagebreak"></div>
  <div class="pano-header" style="background:${p.bg};border-bottom:4px solid ${p.border}">
   <div class="pano-icon">${icon}</div>
   <div><h1 style="color:${p.accent}">${e(d.title)}</h1><p class="meta" style="color:${p.text}">${e(d.school)} · ${e(d.year)}</p></div>
  </div>
  ${section("Şiir / okuma",d.fields.poem)}
  ${section("Katıl, düşün, üret",d.fields.activity)}
  <p class="kaynak-notu">Not: Şiir bölümü öğretmen tarafından lisanslı veya özgün bir eserle doldurulmalıdır.</p>`;
 return `<!doctype html><html lang="tr"><head><meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'">
<title>${e(d.title)}</title>
<style>
@page{size:A4 portrait;margin:12mm}
body{font-family:'Arial',sans-serif;color:#172554;background:white;padding:16px}
h1{font-size:22pt;text-align:center;margin-bottom:4px}
h2{font-size:14pt}h3{font-size:11pt;margin-bottom:4px}
p{line-height:1.6;white-space:normal}
.meta{text-align:center;font-size:10pt;color:#64748b}
.pano-header{display:flex;align-items:center;gap:18px;padding:16px 20px;border-radius:12px;margin-bottom:18px}
.pano-icon{flex-shrink:0}
.pano-grid{display:grid;grid-template-columns:repeat(2,1fr);gap:14px;margin-top:8px}
.pano-card{border:3px solid;border-radius:14px;padding:18px 16px;break-inside:avoid}
.pano-card-header{font-size:13pt;font-weight:700;margin-bottom:8px}
.pano-card-body{font-size:11pt;line-height:1.5}
.pagebreak{break-before:page}
.kaynak-notu{font-size:8pt;color:#94a3b8;margin-top:24px;border-top:1px solid #e2e8f0;padding-top:8px}
.petition-document{color:#000}.petition-document h2{font-size:12pt;margin:6pt 0}.petition-document p{line-height:1.25}.petition-document .petition-signature p{line-height:1.2}@media print{body{padding:0}}
</style>
</head><body>
<div class="pano-header" style="background:${p.bg};border-bottom:4px solid ${p.border}">
 <div class="pano-icon">${icon}</div>
 <div><h1 style="color:${p.accent}">${e(d.title)}</h1><p class="meta" style="color:${p.text}">${e(d.school)} · ${e(d.year)}</p></div>
</div>
<div class="pano-grid">${cards}</div>
${extraPage}
</body></html>`;
}

export function toolHtml(d:ToolDocument):string{
 const def=teacherTools[d.kind],classLabel=d.kind==="gunluk"?`${classes.find(c=>c.id===d.classId)?.grade||5}. sınıf`:d.kind==="maarif-aylik"?`${d.fields.grade||"5"}. sınıf`:d.kind==="bep"?d.fields.className||`${d.fields.grade||"5"}. sınıf`:d.classId.toUpperCase().replace("-","/"),displayDate=d.date.includes("-")?d.date.split("-").reverse().join("."):d.date,header=["kutlama","pano"].includes(d.kind)?`<p style="text-align:center;font-weight:bold;font-size:13pt;line-height:1.25;margin:0 0 18pt;">${e(d.school.toLocaleUpperCase("tr-TR"))}<br/>${e(d.year)} EĞİTİM ÖĞRETİM YILI<br/>${e(d.title.toLocaleUpperCase("tr-TR"))}</p>`:`<p style="text-align:right;margin:0 0 8pt;">${e(displayDate)}</p><p style="text-align:center;font-weight:bold;font-size:13pt;line-height:1.25;margin:0 0 18pt;">${e(d.school.toLocaleUpperCase("tr-TR"))}<br/>${e(d.year)} EĞİTİM ÖĞRETİM YILI<br/>${e(d.title.toLocaleUpperCase("tr-TR"))}<br/>(${e(classLabel.toLocaleUpperCase("tr-TR"))})</p>`;
 const reportClass=classes.find(c=>c.id===d.classId&&(d.kind!=="maarif-aylik"||!d.fields.grade||c.grade===Number(d.fields.grade)));
 const reportHeader=d.kind==="maarif-aylik"?`<div class="report-header" style="text-align:center"><p style="text-align:center;font-weight:bold">${e(d.year)} EĞİTİM ÖĞRETİM YILI<br>${e(d.school.toLocaleUpperCase("tr-TR"))}<br>AYLIK MAARİF RAPORU</p><p class="report-details" style="text-align:right;font-size:12pt">Ay: ${e(d.fields.month||"")}<br>Sınıf/Şube: ${e(reportClass?`${reportClass.grade}/${reportClass.section}`:classLabel)}</p></div>`:header;
 const reportOrder=["themes","outcomes","skills","conceptual","dispositions","socialEmotional","values","literacy","interdisciplinary","skillRelations","keyConcepts","evidence","methods","research","assessment","enrichment","support","summary","schoolBased","family","challenges","next"];
 const orderedFields=d.kind==="maarif-aylik"?[...def.fields].sort((a,b)=>reportOrder.indexOf(a.key)-reportOrder.indexOf(b.key)):def.fields;
 const student=d.students.find(s=>s.id===d.studentId);
 let body=d.kind==="tutanak"?'<h2>TUTANAKTIR</h2><p style="margin:0">&nbsp;</p>':reportHeader;
 if(d.kind==="dilekce")body=`<p class="petition-top-space" style="text-align:center;margin:0">&nbsp;</p><h2>${e(d.fields.recipient.toLocaleUpperCase("tr-TR"))}</h2>${d.fields.recipientPlace?.trim()?`<p style="text-align:center">${e(d.fields.recipientPlace.toLocaleUpperCase("tr-TR"))}</p>`:""}<p style="margin:0">&nbsp;</p>${d.fields.body.split(/\n\s*\n/).filter(p=>p.trim()).map(p=>`<p style="text-align:justify;text-indent:8mm">${e(p.trim().replace(/\n/g," "))}</p>`).join("")}<div class="petition-signature" style="break-inside:avoid;width:40%;margin-left:auto"><p style="text-align:center;line-height:1.2;margin:0"><br><br><br>${e(d.date.split("-").reverse().join("."))}<br>${e(d.teacher)}<br>${e(!d.fields.role?.trim()||d.fields.role.trim()==="Öğretmen"?"Türkçe Öğretmeni":d.fields.role)}</p></div>${d.fields.includeContact!=="false"&&(d.fields.address?.trim()||d.fields.phone?.trim())?section("Adres / iletişim",[d.fields.address,d.fields.phone].filter(Boolean).join("\n")):""}${d.fields.attachments?.trim()?section("Ekler",d.fields.attachments):""}`;
 else {
  if(d.kind==="bep")body+=section("Öğrenci",`${d.fields.studentNo||student?.no||"—"} · ${d.fields.studentName||student?.name||"—"}`)+section("Eğitsel tanı",d.fields.diagnoses||"")+section("Eğitsel değerlendirme raporu",d.fields.diagnosisReference||"")+section("Kademe / sınıf ve dersler",`Ortaokul · ${d.fields.grade||"5"}. sınıf\n${d.fields.subjects||"Türkçe"}`)+section("Davranışa yönelik tedbirler",d.fields.behavior||"");
  else if(student&&d.kind!=="tutanak")body+=section("Öğrenci",`${student.no} · ${student.name}`);
  if(d.kind==="tutanak")body+=(d.fields.body||[d.fields.facts,d.fields.statements,d.fields.actions].filter(Boolean).join("\n\n")).split(/\n\s*\n/).filter(p=>p.trim()).map(p=>`<p style="text-align:justify;text-indent:8mm">${e(p.trim().replace(/\n/g," "))}</p>`).join("")+(d.fields.attachments?.trim()?section("Ekler",d.fields.attachments):"");
  else if(d.kind==="pano"){
   const contextId=d.context?Number(d.context):undefined;
   return panoBoardHtml(d,contextId&&Number.isFinite(contextId)?contextId:undefined);
  }
  else if(d.kind==="gunluk"){
   body=`<div class="report-header"><p style="text-align:center;font-weight:bold">${e(d.year)} EĞİTİM ÖĞRETİM YILI<br>${e(d.school.toLocaleUpperCase("tr-TR"))}<br>${e(classLabel.toLocaleUpperCase("tr-TR"))} TÜRKÇE DERSİ GÜNLÜK PLANI<br>${e(d.fields.weekNumber||"")}. HAFTA · ${e(longDate(d.date))}–${e(longDate(d.fields.end||d.date))}</p></div>`;
   body+=`<p class="meta">Ders: Türkçe · Sınıf: ${e(classLabel)} · Süre: ${e(d.fields.lessonHours||"6")} ders saati (her ders ${e(d.fields.duration||"40")} dakika)</p>`;
   body+=dailySections.map(group=>`<section><h2>${e(group.title)}</h2>${group.keys.filter(key=>d.fields[key]?.trim()).map(key=>`<h3>${e(key==="adaptation"?"Destekleme":def.fields.find(f=>f.key===key)?.label||key)}</h3>${dailyParagraphs(d.fields[key])}`).join("")}</section>`).join("");
   if(d.fields.reflection?.trim())body+=section("Ders sonrası değerlendirme",d.fields.reflection);
  }
  else if(d.kind==="kutlama"){
   // Program info block — place/time from details, then field sections, then schedule table
   const infoItems:string[]=[];
   if(d.date)infoItems.push(`Tarih: ${e(longDate(d.date))}`);
   if(d.fields.time)infoItems.push(`Saat: ${e(d.fields.time)}`);
   if(d.fields.place)infoItems.push(`Yer: ${e(d.fields.place)}`);
   if(infoItems.length)body+=`<div class="program-info">${infoItems.join(" &nbsp;·&nbsp; ")}</div>`;
   // The full speech appears at its position in the presenter script, once.
  }
  else body+=orderedFields.filter(f=>d.kind!=="maarif-aylik"||!["grade","month"].includes(f.key)).map(f=>{const text=d.kind==="maarif-aylik"?reportContent(f.key,d.fields[f.key]||""):d.fields[f.key]||"";return text.trim()?`${d.kind==="maarif-aylik"&&f.key==="socialEmotional"?`<h2>${e(d.fields.month||"")} Ayı Programlar Arası Bileşenler</h2>`:""}${section(d.kind==="maarif-aylik"&&f.key==="summary"?`${d.fields.month||""} Ayı Genel Değerlendirme`:d.kind==="maarif-aylik"&&f.key==="themes"?`${d.fields.month||""} Ayı Tema ve Öğrenme Çıktıları`:f.label,text)}`:"";}).join("");
  if(def.rubric){   body+=section("Puanlama",`Azami ölçüt toplamı: ${d.rows.reduce((n,r)=>n+Number(r[1]),0)}. Sonuç 100 üzerinden hesaplanır. Boş puan, sıfır olarak kabul edilmez.`)+table(["Ölçüt","Azami puan"],d.rows);
   body+=table(["No","Ad soyad",...d.rows.map(r=>r[0]),"Sonuç / 100","Kanıt / açıklama"],d.students.map(s=>[s.no,s.name,...s.scores.map(n=>n===null?"":String(n)),rubricTotal(d.rows,s.scores)?.toLocaleString("tr-TR")??"Eksik değerlendirme",s.note]));
  }else if(d.kind==="kutlama"&&d.rows.length){body+=table(def.columns.slice(0,3),d.rows.map(r=>r.slice(0,3)))+`<div class="pagebreak"></div><h2>Sunucu metni</h2>`+d.rows.map(r=>section(r[1],r[3])).join("");}else if(d.kind==="maarif-aylik"&&d.rows.length){
   const widths=[12,21,25,24,18];
   body+=`<h3>Haftalık çalışma ve öğrenmeyi izleme çizelgesi</h3><table class="report-table" style="width:100%;table-layout:fixed"><colgroup>${widths.map(w=>`<col style="width:${w}%">`).join("")}</colgroup><thead><tr>${def.columns.map((h,i)=>`<th style="width:${widths[i]}%;text-align:left">${e(h)}</th>`).join("")}</tr></thead><tbody>${d.rows.map(row=>`<tr>${row.map((cell,i)=>`<td style="width:${widths[i]}%;text-align:left;vertical-align:top">${lines(cell)}</td>`).join("")}</tr>`).join("")}</tbody></table>`;
  }else if(d.kind==="gunluk"&&d.rows.length){body+=`<h2>DERS SAATLERİNE GÖRE ÇALIŞMA AKIŞI</h2><p>Her 40 dakikalık dersin ilk 5 dakikası hazırlık ve bağlantıya, 25 dakikası uygulamaya, son 10 dakikası ürün paylaşımı ve geri bildirime ayrılır. Süreler sınıfın ihtiyacına göre düzenlenebilir.</p>`+d.rows.map(row=>`<h3>${e(row[0])} (${e(row[1])} dakika)</h3>${dailyParagraphs(row[2])}<p><strong>İzlenecek ürün:</strong> ${lines(row[3])}</p>`).join("");}else if(d.kind!=="tutanak"&&d.rows.length&&d.rows.some(row=>row.some(cell=>cell.trim())))body+=table(def.columns,d.rows);
  if(def.roster&&!def.rubric&&d.kind!=="tutanak")body+=`<div class="pagebreak"></div><h2>${d.kind==="veli-toplantisi"?"Veli katılım ve imza çizelgesi":"Katılımcı öğrenci listesi"}</h2><p>${e(d.title)} · ${e(displayDate)}</p>`+table(["Sıra","No","Öğrenci",d.kind==="veli-toplantisi"?"Veli adı soyadı / iletişim":"Açıklama","İmza"],d.students.map((s,i)=>[String(i+1),s.no,s.name,s.note,""]));
  if(d.kind==="veli-toplantisi")body+=`<div class="pagebreak"></div><h2>Veli toplantısı daveti</h2><p>Sayın Velimiz, ${e(displayDate)} tarihinde${d.fields.time?` saat ${e(d.fields.time)}`:""} ${e(d.fields.place||"okulumuzda")} yapılması planlanan ${e(d.classId.toUpperCase().replace("-","/"))} sınıfı veli toplantısına katılımınızı bekliyoruz.</p>${section("Gündem",d.fields.agenda)}`;
  if(d.kind==="gezi")body+=d.students.map(s=>`<div class="pagebreak"></div><h2>Gezi katılımı veli izin formu</h2><p>${e(d.school)} · ${e(d.title)}</p><p>Öğrenci: ${e(s.no)} · ${e(s.name)}</p>${section("Yer / güzergâh",d.fields.destination)}${section("Hareket ve dönüş",`${d.fields.departure}\n${d.fields.return}`)}${section("Ulaşım / görevli",d.fields.transport)}${section("Maliyet",d.fields.cost)}<p>Yukarıdaki bilgileri inceledim. Öğrencimin bu geziye katılımına izin veriyorum.</p><p>Veli adı soyadı: __________________<br>Telefon: __________________<br>Tarih ve imza: __________________</p>`).join("");
  const principalName=d.fields.principalName||d.fields.principal||"";
  body+=d.kind==="gunluk"?`<div class="signatures"><p>${e(d.teacher)}<br>Türkçe Öğretmeni</p><p>UYGUNDUR<br>${e(displayDate)}<br>${e(principalName||"")}<br>Okul Müdürü</p></div>`:d.kind==="maarif-aylik"?`<div class="signatures"><p>${e(d.teacher)}<br>${e(d.fields.teacherTitle||"Türkçe Öğretmeni")}</p><p>OLUR<br>${e(displayDate)}<br>${e(principalName||"")}<br>Okul Müdürü</p></div>`:d.kind==="tutanak"?`<div class="signatures" style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));margin-top:16px">${(d.fields.signers||"").split("\n").filter(line=>line.trim()).map(line=>{const parts=line.trim().split(/\s+[—–]\s+|\s+-\s+/u);const name=parts.shift()||"",role=parts.join(" — ");return `<p style="text-align:center"><br><br><br>${e(name)}${role?`<br>${e(name===d.teacher&&role==="Öğretmen"?"Türkçe Öğretmeni":role)}`:""}</p>`;}).join("")}</div>`:`<div class="signatures"><p>${e(d.teacher)}<br>${e(d.fields.teacherTitle||"Türkçe Öğretmeni")}</p><p>OLUR<br>${e(displayDate)}<br>${principalName?`<strong>${e(principalName)}</strong><br>`:""}Okul Müdürü</p></div>`;
 }
 return `<!doctype html><html lang="tr"><head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'"><title>${e(d.title)}</title><style>@page{size:A4 ${def.rubric||d.kind==="bep"?"landscape":"portrait"};margin:${d.kind==="dilekce"?"25":"16"}mm}body{font:12pt 'Times New Roman',serif;color:#172554;padding:22px;background:white}h1{font-size:20pt;text-align:center}h2{font-size:15pt}h3{font-size:12pt;margin-bottom:5px}p{line-height:1.5;white-space:normal;text-align:justify}h2{text-align:center}.report-header{margin-bottom:24px}.report-header p{text-align:center;font-size:13pt;line-height:1.6}.report-header .report-details{text-align:right;font-size:12pt;margin-top:16px}.report-table{table-layout:fixed;font-size:10pt}.report-table td,.report-table th{text-align:left;overflow-wrap:break-word;word-break:normal}.report-table tr,.daily-plan-table tr{break-inside:auto}.daily-plan-table{table-layout:fixed}.daily-plan-table td{overflow-wrap:break-word;text-align:justify}.report-table th{background:#f2f2f2}table{width:100%;border-collapse:collapse;font-size:10pt;margin:14px 0}td,th{border:1px solid #475569;padding:7px;vertical-align:top}thead{display:table-header-group}th{background:#eef2ff}tr{break-inside:avoid}.meta{text-align:center}.pagebreak{break-before:page}.right{text-align:right}.signatures{display:flex;justify-content:space-between;gap:32px;break-inside:avoid}.signatures p{min-width:200px;text-align:center}.pano-card{border:3px dashed #6366f1;padding:24px;margin:20px 0;break-inside:avoid;text-align:center}.pano-card h2{color:#4338ca}.pano-card p{font-size:18pt}.program-info{background:#eef2ff;border-radius:8px;padding:8px 14px;margin:10px 0 16px;font-size:11pt;font-weight:600;color:#1e3a8a}${d.kind==="gunluk"?`.daily-document{font-size:10.5pt;color:#111}.daily-document p{line-height:1.15;margin:0 0 5pt;text-indent:8mm;orphans:2;widows:2}.daily-document h2{font-size:11pt;margin:10pt 0 5pt;break-after:avoid}.daily-document h3{font-size:10.5pt;margin:7pt 0 3pt;break-after:avoid}.daily-document .report-header{margin-bottom:12pt}.daily-document .report-header p{font-size:11pt;line-height:1.25}.daily-document .meta,.daily-document .report-header p,.daily-document .signatures p{text-indent:0}.daily-document .signatures{margin-top:14pt}`:""}.petition-document{color:#000}.petition-document h2{font-size:12pt;margin:6pt 0}.petition-document p{line-height:1.25}.petition-document .petition-signature p{line-height:1.2}@media print{body{padding:0}}</style></head><body class="formal-document ${d.kind==="dilekce"?"petition-document":""} ${d.kind==="gunluk"?"daily-document":""}">${body}</body></html>`;
}
