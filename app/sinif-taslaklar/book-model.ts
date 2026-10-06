import type {TemplateDraft} from '../data/class-template-model';
export const criteria=[
 {title:'Künye ve formu tamamlama',max:15,description:'Kitap adı, yazar, tarih ve formdaki tüm sorular doldurulmuş.'},
 {title:'Kısa ve geniş özet',max:25,description:'Olaylar başlangıç - gelişme - sonuç sırasıyla, öğrencinin kendi cümleleriyle anlatılmış.'},
 {title:'Karakter ve önemli olaylar',max:20,description:'Ana karakterin özelliği ile üç önemli olay kitaptan doğru örneklerle yazılmış.'},
 {title:'Okuma kontrolü ayrıntısı',max:20,description:'Sadece kitabı okuyan kişinin bileceği eşya, söz, yer veya küçük olay doğru ve açık yazılmış.'},
 {title:'Çizim ve açıklaması',max:10,description:'Seçilen sahne kitaba uygun çizilmiş; olay ve seçme nedeni kısa olarak açıklanmış.'},
 {title:'Düzen ve özen',max:10,description:'Yazı okunaklı; sayfa düzenli; çalışma zamanında teslim edilmiş.'},
] as const;
export const formCriteria = {
  form1: [
    {
      title: 'Künye ve formu tamamlama',
      max: 5,
      description: 'Kitap bilgileri ve formdaki gerekli alanlar doldurulmuş.'
    },
    {
      title: 'Kısa özet',
      max: 10,
      description: 'Kitabın temel olayları 5. sınıf düzeyinde kısa ve anlaşılır biçimde anlatılmış.'
    },
    {
      title: 'Karakter ve önemli olaylar',
      max: 15,
      description: 'Ana karakter ve önemli olaylar kitaba uygun biçimde belirtilmiş.'
    },
    {
      title: 'Okuma kontrolü ayrıntısı',
      max: 10,
      description: 'Kitabı okuduğunu gösteren kitaba özgü bir ayrıntı yazılmış.'
    }
  ],

  form2: [
    {
      title: 'Geniş özetin yeterliliği',
      max: 15,
      description: 'Kitabın temel olayları geniş özette yeterli ölçüde anlatılmış.'
    },
    {
      title: 'Olayların sırası ve bütünlüğü',
      max: 10,
      description: 'Olaylar başlangıç, gelişme ve sonuç bütünlüğü içinde aktarılmış.'
    },
    {
      title: 'Anlatımın açıklığı',
      max: 10,
      description: 'Özet 5. sınıf düzeyinde anlaşılır ve takip edilebilir biçimde yazılmış.'
    }
  ],

  form3: [
    {
      title: 'Çizimin yapılması',
      max: 15,
      description: 'Ayrılan resim alanında öğrenci tarafından bir çizim yapılmış.'
    },
    {
      title: 'Olayın açıklanması ve seçilme nedeni',
      max: 5,
      description: 'Öğrenci çizdiği olayda ne olduğunu ve bu olayı neden seçtiğini açıklamış.'
    },
    {
      title: 'Olayın bıraktığı etki',
      max: 5,
      description: 'Öğrenci seçtiği olayın kendisinde bıraktığı etkiyi ifade etmiş.'
    }
  ]
} as const;
export type BookEntry={id:string;studentId:string;studentName:string;studentNo:string;bookId:string;title:string;author:string;started:string;finished:string};
export type BookIndex={version:1;entries:BookEntry[]};
export type Evidence={
  id:string;
  name:string;
  text:string;
  kind:string;
  fileId?:string;
  drawingPresent?:boolean|null;
};
export type Score={points:number|null;reason:string;evidence:string};
export type BookWork={
  version:1;
  entry:BookEntry;
  forms:Record<string,Record<string,string>>;
  sources:Evidence[];
  reference:string;

  // Eski değerlendirme kayıtlarıyla uyumluluk için korunuyor.
  scores:Score[];

  // Yeni üç formlu değerlendirme sistemi.
  formScores?:{
    form1:Score[];
    form2:Score[];
    form3:Score[];
  };

  feedback:string;
  approvedAt:string;
  reviewed:boolean;
};export function validIndex(v:unknown):v is BookIndex{const d=v as BookIndex;return !!d&&d.version===1&&Array.isArray(d.entries)&&d.entries.length<=500&&d.entries.every(r=>r&&['id','studentId','studentName','studentNo','bookId','title','author','started','finished'].every(k=>typeof r[k as keyof BookEntry]==='string'&&r[k as keyof BookEntry].length<=200));}
export function validScores(v:unknown):v is Score[]{return Array.isArray(v)&&v.length===6&&v.every((s,i)=>s&&typeof s.reason==='string'&&s.reason.length<=800&&typeof s.evidence==='string'&&s.evidence.length<=1000&&(s.points===null||Number.isInteger(s.points)&&s.points>=0&&s.points<=criteria[i].max));}
export function validFormScores(
  form: keyof typeof formCriteria,
  v: unknown
): v is Score[] {
  const formRules = formCriteria[form];

  return (
    Array.isArray(v) &&
    v.length === formRules.length &&
    v.every((score, index) => {
      const criterion = formRules[index];

      return (
        score &&
        typeof score.reason === 'string' &&
        score.reason.length <= 800 &&
        typeof score.evidence === 'string' &&
        score.evidence.length <= 1000 &&
        (
          score.points === null ||
          (
            Number.isInteger(score.points) &&
            score.points >= 0 &&
            score.points <= criterion.max
          )
        )
      );
    })
  );
}
export function validWork(v:unknown):v is BookWork{const d=v as BookWork;return !!d&&d.version===1&&validIndex({version:1,entries:[d.entry]})&&!!d.forms&&typeof d.forms==='object'&&Object.values(d.forms).every(f=>f&&typeof f==='object'&&Object.entries(f).every(([k,v])=>k.length<100&&typeof v==='string'&&v.length<=2000))&&Array.isArray(d.sources)&&d.sources.length<=10&&d.sources.every(s=>s&&typeof s.id==='string'&&typeof s.name==='string'&&typeof s.kind==='string'&&typeof s.text==='string'&&s.text.length<=12000&&(s.fileId===undefined||typeof s.fileId==='string'&&/^[0-9a-f-]{36}$/i.test(s.fileId)))&&typeof d.reference==='string'&&d.reference.length<=16000&&validScores(d.scores)&&(d.formScores===undefined||(
  Array.isArray(d.formScores.form1)&&
  (d.formScores.form1.length===0||validFormScores('form1',d.formScores.form1))&&
  Array.isArray(d.formScores.form2)&&
  (d.formScores.form2.length===0||validFormScores('form2',d.formScores.form2))&&
  Array.isArray(d.formScores.form3)&&
  (d.formScores.form3.length===0||validFormScores('form3',d.formScores.form3))
))&&typeof d.feedback==='string'&&d.feedback.length<=400&&typeof d.approvedAt==='string'&&typeof d.reviewed==='boolean';}
export const blankWork=(entry:BookEntry):BookWork=>({version:1,entry,forms:{},sources:[],reference:'',scores:criteria.map(()=>({points:null,reason:'',evidence:''})),feedback:'',approvedAt:'',reviewed:false});
export const totalScore=(scores:Score[])=>validScores(scores)&&scores.every(s=>s.points!==null)?scores.reduce((sum,s)=>sum+s.points!,0):null;
export function bookDraft(work:BookWork,templateId:string,className:string,teacher:string,books:BookEntry[]=[work.entry]):TemplateDraft{const e=work.entry,fields={studentName:e.studentName,studentNo:e.studentNo,className,classNo:className+' / '+e.studentNo,book:e.title,author:e.author,readingDates:[e.started,e.finished].filter(Boolean).join(' / '),publisherDates:[e.started,e.finished].filter(Boolean).join(' / '),teacher,date:new Date().toLocaleDateString('tr-TR'),...work.forms[templateId]};if(templateId==='kitap-ogretmen'){
  const form1=work.formScores?.form1??[];
  const form2=work.formScores?.form2??[];
  const form3=work.formScores?.form3??[];

  const form1Total=form1.reduce(
    (sum,s)=>sum+(s.points??0),
    0
  );

  const form2Total=form2.reduce(
    (sum,s)=>sum+(s.points??0),
    0
  );

  const form3Total=form3.reduce(
    (sum,s)=>sum+(s.points??0),
    0
  );

  const total=
    form1Total+
    form2Total+
    form3Total;

  Object.assign(fields,{
    feedback:work.feedback,

    score1:String(form1Total),
    score2:String(form2Total),
    score3:String(form3Total),

    total:String(total)
  });
}const cells:Record<string,string>={};if(templateId==='kitap-dosya'){Object.assign(fields,{bookCount:work.forms[templateId]?.bookCount||String(books.length)});for(const [i,b]of books.slice(0,10).entries()){cells[`tracking:${i+1}:1`]=b.title;cells[`tracking:${i+1}:2`]=b.author;cells[`tracking:${i+1}:3`]=[b.started,b.finished].filter(Boolean).join(' / ');cells[`tracking:${i+1}:4`]=b.bookId||b.finished?'☑':'☐';}}return {version:1,templateId,classId:'',fields,rows:[],assignments:{},cells};}
