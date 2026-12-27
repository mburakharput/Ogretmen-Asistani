import {classes} from "../../data/school";
import {fileChecklist,teacherTools} from "./tool-catalog";
import {isDate} from "../../planlama/plan-scope";
export type ToolStudent={className?:string;id:string;no:string;name:string;scores:(number|null)[];note:string};
export type ToolDocument={version:1;id:string;kind:string;context:string;title:string;school:string;teacher:string;year:string;date:string;classId:string;studentId:string;fields:Record<string,string>;rows:string[][];students:ToolStudent[];updatedAt:string};
export type ToolArchive={version:1;documents:ToolDocument[]};
export const toolFieldLimit=(kind:string,key:string)=>kind==="gunluk"&&key==="applications"?96000:kind==="gunluk"&&key==="outcomes"?24000:8000;
const str=(v:unknown,max=8000):v is string=>typeof v==="string"&&v.length<=max;
export function validToolDocument(v:unknown,kind?:string):v is ToolDocument{
 if(!v||typeof v!=="object"||Array.isArray(v))return false;const d=v as ToolDocument;
 if(typeof d.kind!=="string"||!Object.hasOwn(teacherTools,d.kind))return false;const def=teacherTools[d.kind];
 if(!def||kind&&kind!==d.kind||d.version!==1||!str(d.id,80)||!d.id||!str(d.context,100)||![d.title,d.school,d.teacher,d.year].every(v=>str(v,200))||!isDate(d.date)||!classes.some(c=>c.id===d.classId)||!str(d.studentId,100)||!str(d.updatedAt,40))return false;
 if(!d.fields||typeof d.fields!=="object"||Array.isArray(d.fields)||Object.keys(d.fields).length>50||!Object.entries(d.fields).every(([k,v])=>/^[a-zA-Z0-9-]{1,50}$/.test(k)&&str(v,toolFieldLimit(d.kind,k))))return false;
 if(!def.fields.every(f=>f.optional&&d.fields[f.key]===undefined||str(d.fields[f.key],toolFieldLimit(d.kind,f.key)))||d.studentId&&(!Array.isArray(d.students)||!d.students.some(s=>s?.id===d.studentId)))return false;
 if(!Array.isArray(d.rows)||d.rows.length>100||!d.rows.every(r=>Array.isArray(r)&&r.length===def.columns.length&&r.every(c=>str(c,3000))))return false;
 if(def.rubric&&(!d.rows.length||d.rows.some(r=>!r[0].trim()||!Number.isFinite(Number(r[1]))||Number(r[1])<=0||Number(r[1])>100)))return false;
 return Array.isArray(d.students)&&d.students.length<=200&&d.students.every(s=>s&&(s.className===undefined||str(s.className,40))&&str(s.id,100)&&!!s.id&&str(s.no,30)&&str(s.name,200)&&str(s.note,1000)&&Array.isArray(s.scores)&&s.scores.length=== (def.rubric?d.rows.length:0)&&s.scores.every((v,i)=>v===null||typeof v==="number"&&Number.isFinite(v)&&v>=0&&v<=Number(d.rows[i][1])))&&new Set(d.students.map(s=>s.id)).size===d.students.length;
}
export function validToolArchive(v:unknown,kind?:string):v is ToolArchive {if(!v||typeof v!=="object")return false;const a=v as ToolArchive;return a.version===1&&Array.isArray(a.documents)&&a.documents.length<=20&&a.documents.every(d=>validToolDocument(d,kind))&&new Set(a.documents.map(d=>d.id)).size===a.documents.length&&new TextEncoder().encode(JSON.stringify(a)).length<=180000;}
export function rubricTotal(rows:string[][],scores:(number|null)[]):number|null{
 if(rows.some(r=>r.length!==2||!r[0].trim()||!Number.isFinite(Number(r[1]))||Number(r[1])<=0||Number(r[1])>100))return null;
 if(rows.length===0||scores.length!==rows.length||scores.some((n,i)=>n===null||!Number.isFinite(n)||n<0||n>Number(rows[i][1])))return null;
 const maximum=rows.reduce((sum,r)=>sum+Number(r[1]),0);if(!Number.isFinite(maximum)||maximum<=0)return null;
 return Math.round(scores.reduce<number>((sum,n)=>sum+(n??0),0)/maximum*10000)/100;
}
export function starterRows(kind:string):string[][]{
 if(kind==="gunluk")return [["Hazırlık / dikkat çekme","5","Ön bilgileri kısa soru ve örnekle ortaya çıkarma","Öğrenci yanıtları"],["Keşfetme / anlamlandırma","10","Seçilen metin veya materyal üzerinde hedef çıktıya yönelik çalışma","Metin üzerinde işaretleme / kısa yanıt"],["Uygulama / üretim","15","Bireysel veya grup ürünü oluşturma","Öğrenci ürünü"],["Değerlendirme / geri bildirim","10","Kısa çıkış görevi ve öğrenme ihtiyacının belirlenmesi","Çıkış bileti"]];
 if(kind==="haftalik")return ["Pazartesi","Salı","Çarşamba","Perşembe","Cuma"].map(day=>[day,"","",""]);
 if(kind==="bep")return [["","","","","",""]];
 if(kind==="katilim")return ["Hazırlık ve sorumluluk","Dinleme ve yönergeyi izleme","Anlamlı katılım","İş birliği","Görevi tamamlama"].map(s=>[s,"20"]);
 if(kind==="performans")return ["Göreve ve öğrenme çıktısına uygunluk","İçerik / anlam doğruluğu","Dil kullanımı","Düzen ve bütünlük","Sunum / akıcılık"].map(s=>[s,"20"]);
 if(kind==="proje")return [["Araştırma ve kaynak kullanımı","20"],["Süreç ve planlama","20"],["İçerik doğruluğu","25"],["Ürün ve özgünlük","20"],["Sunum ve açıklama","15"]];
 if(kind==="ogretmen-dosyasi")return fileChecklist.map(r=>[r.title,"Hazırlanacak",""]);
 if(kind==="rehberlik-plani")return ["Eylül","Ekim","Kasım","Aralık","Ocak","Şubat","Mart","Nisan","Mayıs","Haziran"].map((m,i)=>[m,["Sınıfa uyum ve ortak kurallar","Öğrenme alışkanlıkları","İletişim ve iş birliği","Güvenli davranışlar","Dönem değerlendirmesi","Hedef belirleme","Duyguları ifade etme","Sorumluluk ve katılım","İlgi alanları","Yıl sonu değerlendirmesi"][i],"Sınıf ihtiyacına uygun etkinlik seçilecek","Sınıf rehber öğretmeni","Gözlem / öğrenci geri bildirimi"]);
 if(kind==="veli-toplantisi")return [["Evde okuma ve çalışma düzeninin birlikte belirlenmesi","Öğretmen / veli","",""],["Katılım ve devam durumunun izlenmesi","Öğretmen / veli","",""]];
 if(kind==="gezi")return [["","Hareket ve öğrenci sayımı","",""],["","Eğitsel gözlem ve etkinlik","",""],["","Dönüş ve son öğrenci sayımı","",""]];
 return teacherTools[kind]?.columns.length?[Array(teacherTools[kind].columns.length).fill("")]:[];
}
export function newToolDocument(kind:string,profile:{schoolName:string;teacherName:string;academicYear:string;principalName?:string;branch?:string},context="",title?:string):ToolDocument {
 const fields=Object.fromEntries(teacherTools[kind].fields.map(f=>[f.key,""]));
 const roleLabel=/öğretmen/i.test(profile.branch||"")?(profile.branch||"Türkçe"):`${(profile.branch||"Türkçe").trim()} Öğretmeni`;
 if(profile.principalName?.trim()){
  if(teacherTools[kind].fields.some(f=>f.key==="principalName")||["gunluk","maarif-aylik"].includes(kind))fields.principalName=profile.principalName.trim();
  if(teacherTools[kind].fields.some(f=>f.key==="principal"))fields.principal=profile.principalName.trim();
 }
 if(kind==="gunluk")fields.duration="40";
 if(kind==="maarif-aylik"){fields.grade="5";fields.month=new Intl.DateTimeFormat("tr-TR",{month:"long",timeZone:"Europe/Istanbul"}).format(new Date());}
 if(kind==="veli-toplantisi")fields.agenda="1. Açılış ve tanışma\n2. Sınıfın öğrenme ve katılım durumu\n3. Okuma ve çalışma alışkanlıkları\n4. Devam, güvenlik ve iletişim\n5. Aile iş birliği ve destekler\n6. Kararlar ve izleme";
 if(teacherTools[kind].rubric)fields.levelGuide="Her ölçüt için: 0 = henüz kanıt yok; azami puanın yaklaşık dörtte biri = yoğun destekle; yarısı = kısmen; dörtte üçü = çoğunlukla; tamamı = bağımsız ve tutarlı. Göreve uygun somut düzey açıklamalarını öğretmen düzenler.";
 if(kind==="dilekce"){fields.recipient=profile.schoolName+" Müdürlüğüne";fields.role=roleLabel;}
 if(kind==="tutanak")fields.signers=profile.teacherName+" — "+roleLabel;
 return {version:1,id:crypto.randomUUID(),kind,context,title:title||teacherTools[kind].title,school:profile.schoolName,teacher:profile.teacherName,year:profile.academicYear,date:new Intl.DateTimeFormat("sv-SE",{timeZone:"Europe/Istanbul"}).format(new Date()),classId:classes[0].id,studentId:"",fields,rows:starterRows(kind),students:[],updatedAt:""};
}
