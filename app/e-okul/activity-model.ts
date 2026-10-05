export const activityCriteria = [
  "Derslere düzenli katılma", "Dersi takip etmek için çaba gösterme", "Derse zamanında gelme",
  "Derse katılamadığında öğretmenini bilgilendirme", "Öğrenme sürecinde not alma",
  "Soru ve önerilere cevap verme", "Fikir yürütme ve çıkarım yapma", "Tahmin ve gözlem yapma",
  "Grupla çalışma", "Türkçeyi doğru ve özenli kullanma", "Derse istekli katılma",
  "Arkadaşlarına saygı gösterme", "Sınıf içi tartışmalara katılma", "Öğrenme sürecinde soru sorma",
  "Verilen görevleri yapma", "Konuları günlük yaşamla ilişkilendirme", "Eleştirel düşünme",
  "Analiz ve sentez yapma", "Etkinliklerde görev alma", "Yaratıcı düşünme",
];
export type ActivityDraft = {version:1; ratings:Record<string,string[]>; scores:Record<string,string[]>};
export function rubricScore(values:string[]):number|null {
  if(values.length!==activityCriteria.length || values.some(v=>! /^[1-5]$/.test(v)))return null;
  return Math.round(values.reduce((sum,v)=>sum+Number(v),0)/(values.length*5)*100);
}
export function validScore(value:string){return /^(?:100|[1-9]?\d)$/.test(value);}
export function validActivityDraft(value:unknown):value is ActivityDraft {
  if(!value || typeof value!=="object")return false;
  const d=value as ActivityDraft;
  return d.version===1 && [d.ratings,d.scores].every(map=>map && typeof map==="object" && !Array.isArray(map) && Object.keys(map).length<=300)
    && Object.values(d.ratings).every(row=>Array.isArray(row)&&row.length===20&&row.every(v=>v===""||/^[1-5]$/.test(v)))
    && Object.values(d.scores).every(row=>Array.isArray(row)&&row.length===3&&row.every(v=>typeof v==="string"&&(v===""||validScore(v))));
}
