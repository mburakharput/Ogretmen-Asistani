"use client";
import YearInput from "../components/YearInput";
import {useEffect,useState} from 'react';
import {createClient} from '../../utils/local-db/client';
import {useAccountProfile} from '../components/AccountProfile';
import PageHeader from '../components/PageHeader';
import ReturnLink from '../components/ReturnLink';
import OriginLink from '../components/OriginLink';
import useAccountPreference from '../sinavlar/useAccountPreference';
import useClassData from '../siniflarim/[classId]/useClassData';
import {getClassById} from '../data/school';
import type {Template,TemplateDraft} from '../data/class-template-model';
import catalog from '../data/class-templates.json';
import {criteria,formCriteria,validIndex,validWork,totalScore,blankWork,bookDraft,type BookEntry,type BookIndex,type BookWork} from './book-model';
import {exportBookForms} from './book-exports';
import {useEditExitGuard} from '../sinavlar/edit-exit-guard';
import {useLocalAiAvailable} from '../sinavlar/LocalAiNotice';
type ReadBook={id:string;student_id:string;title:string;author:string|null;started_at:string|null;finished_at:string|null;status:string};
const forms=catalog.filter(t=>t.group==='kitap') as Template[];
async function prepareFormImage(
  file:File
):Promise<string>{
  const url=URL.createObjectURL(file);

  try{
    const img=await new Promise<HTMLImageElement>(
      (resolve,reject)=>{
        const image=new Image();

        image.onload=()=>resolve(image);
        image.onerror=()=>reject(
          Error('Görsel açılamadı.')
        );

        image.src=url;
      }
    );

    const maxSide=2000;

    const scale=Math.min(
      1,
      maxSide/Math.max(
        img.naturalWidth,
        img.naturalHeight
      )
    );

    const canvas=document.createElement('canvas');

    canvas.width=Math.round(
      img.naturalWidth*scale
    );

    canvas.height=Math.round(
      img.naturalHeight*scale
    );

    const ctx=canvas.getContext('2d');

    if(!ctx){
      throw Error('Görsel hazırlanamadı.');
    }

    ctx.drawImage(
      img,
      0,
      0,
      canvas.width,
      canvas.height
    );

    return canvas.toDataURL(
      'image/jpeg',
      0.9
    );
  }finally{
    URL.revokeObjectURL(url);
  }
}
async function imageText(image:string){
  const r=await fetch(
    '/api/kitap-degerlendirme',
    {
      method:'POST',
      headers:{
        'Content-Type':'application/json'
      },
      body:JSON.stringify({
        action:'read',
        image
      }),
      signal:AbortSignal.timeout(175000)
    }
  );

  const j=await r.json();

  if(!r.ok){
    throw Error(j.error);
  }

  const cleanedText=
    typeof j.text==='string'
      ? j.text
          // Yalnızca çizgi/noktalardan oluşan boş satırları kaldır.
          .replace(
            /^[\s_\-.…–—·•]+$/gm,
            ''
          )
          // Gerçek metnin sonundaki basılı cevap çizgilerini kaldır.
          .replace(
            /\s*[_…–—.-]{3,}\s*$/gm,
            ''
          )
          // Temizlikten sonra fazla boş satırları azalt.
          .replace(/\n{3,}/g,'\n\n')
          .trim()
      : '';

  return {
    text:cleanedText,
    drawingPresent:
      j.drawingPresent===true
        ? true
        : j.drawingPresent===false
          ? false
          : null
  };
}
async function readText(
  file:File,
  local:boolean
):Promise<string>{
  if(file.size>4*1024*1024){
    throw Error('Dosya en çok 4 MB olabilir.');
  }

  if(/\.docx$/i.test(file.name)){
    const m=await import('mammoth');

    const converted=await m.convertToHtml({
      arrayBuffer:await file.arrayBuffer()
    });

    const doc=new DOMParser().parseFromString(
      converted.value,
      'text/html'
    );

    doc.querySelectorAll('br').forEach(br=>
      br.replaceWith('\n')
    );

    doc.querySelectorAll('p,li,tr').forEach(el=>
      el.append('\n')
    );

    return (doc.body.textContent||'')
      .replace(/\n{3,}/g,'\n\n')
      .trim();
  }

  if(/\.(txt|md|rtf)$/i.test(file.name)){
    const raw=await file.text();
    return /\.rtf$/i.test(file.name)?raw.replace(/\\[a-z]+-?\d*\s?/gi,' ').replace(/[{}]/g,' '):raw;
  }

  if(/\.(xlsx|xls|ods|csv|tsv)$/i.test(file.name)){
    const XLSX=await import('xlsx');
    const wb=XLSX.read(await file.arrayBuffer(),{type:'array'});
    return wb.SheetNames.map(name=>{
      const rows=XLSX.utils.sheet_to_json<unknown[]>(wb.Sheets[name],{header:1,defval:''});
      return rows.map(r=>r.map(v=>String(v??'').trim()).filter(Boolean).join(' | ')).filter(Boolean).join('\n');
    }).filter(Boolean).join('\n\n');
  }

  if(/\.pdf$/i.test(file.name)){
    const pdfjs=await import('pdfjs-dist');

    pdfjs.GlobalWorkerOptions.workerSrc=
      '/pdf.worker.min.mjs';

    const task=pdfjs.getDocument({
      data:new Uint8Array(
        await file.arrayBuffer()
      )
    });

    const pdf=await task.promise;

    try{
      if(pdf.numPages>10){
        throw Error(
          'Bir dosyada en çok 10 form sayfası yükleyin.'
        );
      }

      let text='';

      for(let i=1;i<=pdf.numPages;i++){
        const page=await pdf.getPage(i);
        const content=await page.getTextContent();

        let pageText=content.items
          .map(item=>
            'str' in item
              ? item.str+(item.hasEOL?'\n':' ')
              : ''
          )
          .join('');

        if(pageText.trim().length<20){
          if(!local){
            throw Error(
              'Taranmış PDF’yi okumak için kişisel uygulamayı açın.'
            );
          }

          const original=page.getViewport({
            scale:1
          });

          const view=page.getViewport({
            scale:Math.min(
              2,
              2000/Math.max(
                original.width,
                original.height
              )
            )
          });

          const canvas=document.createElement('canvas');

          canvas.width=Math.ceil(view.width);
          canvas.height=Math.ceil(view.height);

          await page.render({
            canvas,
            viewport:view
          }).promise;

          const imageResult=await imageText(
            canvas.toDataURL(
              'image/jpeg',
              .92
            )
          );

          pageText=imageResult.text;
        }

        text+=pageText+'\n';
        page.cleanup();
      }

      if(text.trim().length<30){
        throw Error(
          'PDF tarama görüntüsü içeriyor. Sayfayı JPG / PNG olarak yükleyin veya cevapları metin olarak ekleyin.'
        );
      }

      return text;
    }finally{
      await task.destroy();
    }
  }

  if(/^image\/(jpeg|png|webp)$/.test(file.type)){
    if(!local){
      throw Error(
        'Fotoğrafı okumak için kişisel uygulamayı açın.'
      );
    }

    const image=await prepareFormImage(file);

const imageResult=await imageText(image);

    return imageResult.text;
  }

  throw Error(
    'DOCX, PDF, XLSX/XLS/ODS, CSV, TSV, TXT, MD, RTF, JPG, PNG veya WebP yükleyin.'
  );
}
export default function BookPortfolio({classId}:{classId:string}){const profile=useAccountProfile(),[year,setYear]=useState(profile.academicYear),[term,setTerm]=useState('1'),[studentId,setStudentId]=useState(''),[selected,setSelected]=useState('');return <main className="mx-auto max-w-7xl space-y-5 p-5 md:p-8"><PageHeader title="Dönem Kitap Dosyaları ve Değerlendirme" icon="book" description="Öğrenci ve kitap formlarını hazırla, yükle ve ölçütlerle değerlendir." actions={<ReturnLink fallbackHref={`/siniflarim/${classId}/kitaplar/degerlendirme`} className="ui-button ui-button-secondary">← Kitap Formları</ReturnLink>}/><section className="ui-panel flex flex-wrap gap-4">
  <label className="min-w-52">
    <span className="mb-1 block text-sm font-medium">
      Öğretim yılı
    </span>

    <YearInput
      className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2"
      aria-label="Öğretim yılı"
      value={year}
      onChange={e=>{
        setYear(e.target.value);
        setSelected('');
      }}
      maxLength={9}
    />
  </label>

  <label className="min-w-52">
    <span className="mb-1 block text-sm font-medium">
      Dönem
    </span>

    <select
      className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2"
      value={term}
      onChange={e=>{
        if(
          !confirm(
            'Dönem değiştirilsin mi? Kaydedilmemiş hazırlıkları önce kaydedin.'
          )
        ){
          return;
        }

        setTerm(e.target.value);
        setSelected('');
      }}
    >
      <option value="1">1. Dönem</option>
      <option value="2">2. Dönem</option>
    </select>
  </label>
</section>{/^\d{4}[–-]\d{4}$/.test(year)?<PeriodPortfolio key={classId+year+term} classId={classId} year={year} term={term} studentId={studentId} setStudentId={setStudentId} selected={selected} setSelected={setSelected}/>:<p>Öğretim yılını 2026–2027 biçiminde girin.</p>}</main>;}
function PeriodPortfolio({classId,year,term,studentId,setStudentId,selected,setSelected}:{classId:string;year:string;term:string;studentId:string;setStudentId:(s:string)=>void;selected:string;setSelected:(s:string)=>void}){const roster=useClassData(classId),profile=useAccountProfile(),account=useAccountPreference<BookIndex>(`book-portfolio:${classId}:${year.replace('–','-')}:${term}:v1`),[entries,setEntries]=useState<BookEntry[]|null>(null),[books,setBooks]=useState<ReadBook[]>([]),[error,setError]=useState(''),[busy,setBusy]=useState(false),[title,setTitle]=useState(''),[author,setAuthor]=useState(''),[undated,setUndated]=useState(false);const list=entries||(validIndex(account.value)?account.value.entries:[]),shown=list.filter(e=>!studentId||e.studentId===studentId);const ready=account.ready&&(account.value===null||validIndex(account.value));
useEffect(()=>{let alive=true;const db=createClient();void db.from('student_books').select('id,student_id,title,author,started_at,finished_at,status').eq('class_id',classId).eq('status','completed').then(({data,error})=>{if(!alive)return;if(error)setError('Okuma kayıtları alınamadı; kitabı elle ekleyebilirsiniz.');else setBooks((data||[]).map(b=>({...b,id:String(b.id),student_id:String(b.student_id)})));});return()=>{alive=false;};},[classId]);
async function saveList(next:BookEntry[]){if(next.length>500){setError('Bir dönemde en çok 500 kitap dosyası saklanabilir.');return false;}setEntries(next);const ok=await account.save({version:1,entries:next});if(ok)setEntries(null);return ok;}
async function addReadBooks(silent=false){const start=Number(year.slice(0,4)),from=term==='1'?`${start}-09-01`:`${start+1}-02-01`,to=term==='1'?`${start+1}-01-31`:`${start+1}-08-31`;const items=books.filter(b=>(!studentId||b.student_id===studentId)&&(b.finished_at?b.finished_at.slice(0,10)>=from&&b.finished_at.slice(0,10)<=to:undated));const next=[...list];for(const b of items){const s=roster.students.find(s=>s.id===b.student_id);if(!s||next.some(e=>e.studentId===b.student_id&&e.bookId===b.id))continue;next.push({id:crypto.randomUUID(),studentId:s.id,studentName:s.first_name+' '+s.last_name,studentNo:String(s.student_no),bookId:b.id,title:b.title.slice(0,100),author:(b.author||'').slice(0,100),started:b.started_at?.slice(0,10)||'',finished:b.finished_at?.slice(0,10)||''});}if(next.length===list.length){
  if(!silent){
    setError('Bu aralıkta eklenecek yeni tamamlanmış kitap yok.');
  }
  return;
}if(await saveList(next))setError(`${next.length-list.length} kitap dosyası eklendi. Tarih ve dönem eşleşmelerini kontrol edin.`);}
useEffect(() => {
  if (
    !account.ready ||
    account.busy ||
    roster.loading ||
    books.length === 0
  ) {
    return;
  }

  // eslint-disable-next-line react-hooks/set-state-in-effect -- refresh books after account/roster synchronization; localized legacy state synchronization.
  void addReadBooks(true);
  // eslint-disable-next-line react-hooks/exhaustive-deps
}, [
  account.ready,
  roster.loading,
  books,
  year,
  term,
]);
async function batch(format:'docx'|'pdf'|'xlsx'){setBusy(true);setError('Formlar hazırlanıyor…');try{const drafts:TemplateDraft[]=[];for(const entry of shown){const key=`book-work:${entry.id}:v1`,r=await fetch('/api/hesap-ayar?key='+encodeURIComponent(key),{cache:'no-store',signal:AbortSignal.timeout(35000)}),j=await r.json();if(!r.ok)throw Error(j.error);if(j.payload!==null&&!validWork(j.payload))throw Error('Kayıtlı kitap dosyası okunamadı: '+entry.title);const work=validWork(j.payload)?{...j.payload,entry}:blankWork(entry);for(const t of forms){if(t.id==='kitap-dosya'){if(shown.find(e=>e.studentId===entry.studentId)?.id!==entry.id)continue;const studentBooks=list.filter(e=>e.studentId===entry.studentId);for(let n=0;n<studentBooks.length;n+=10)drafts.push({...bookDraft(work,t.id,getClassById(classId)!.name,profile.teacherName,studentBooks.slice(n,n+10)),classId});}else drafts.push({...bookDraft(work,t.id,getClassById(classId)!.name,profile.teacherName),classId});}}await exportBookForms(drafts,format,`${getClassById(classId)!.name.replace('/','-')} ${term}. dönem kitap dosyaları`);setError('Formlar hazırlandı. Cevabı yüklenmemiş bölümler boş bırakıldı.');}catch(e){setError(e instanceof Error?e.message:'Formlar hazırlanamadı.');}finally{setBusy(false);}}
return <><section className="ui-panel space-y-4"><label>Öğrenci<select className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2" value={studentId} onChange={e=>{setStudentId(e.target.value);setSelected('');}}><option value="">Sınıftaki tüm öğrenciler</option>{roster.students.map(s=><option key={s.id} value={s.id}>{s.student_no} · {s.first_name} {s.last_name}</option>)}</select></label><div className="flex flex-wrap gap-3"><button className="ui-button ui-button-primary" disabled={!ready||account.busy||roster.loading} onClick={()=>void addReadBooks()}>Tamamlanan kitapları dönem dosyasına al</button><label><input type="checkbox" checked={undated} onChange={e=>setUndated(e.target.checked)}/> Bitirme tarihi olmayan kayıtları da bu döneme ekle</label></div><p className="text-sm text-slate-500">1. dönem Eylül–Ocak, 2. dönem Şubat–Ağustos aralığındaki bitirme tarihleri kullanılır. Tarihsiz kayıtları seçerek ilgili döneme ekleyebilirsiniz.</p><details><summary className="cursor-pointer font-semibold">Elle kitap dosyası ekle</summary><div className="mt-3 grid gap-3 md:grid-cols-3"><input aria-label="Kitap adı" placeholder="Kitap adı" maxLength={100} value={title} onChange={e=>setTitle(e.target.value)}/><input aria-label="Yazar" placeholder="Yazar" maxLength={100} value={author} onChange={e=>setAuthor(e.target.value)}/><button className="ui-button ui-button-secondary" disabled={!ready||!studentId||!title.trim()||account.busy} onClick={async()=>{const s=roster.students.find(s=>s.id===studentId);if(!s)return;const entry:BookEntry={id:crypto.randomUUID(),studentId:s.id,studentName:s.first_name+' '+s.last_name,studentNo:String(s.student_no),bookId:'',title:title.trim(),author:author.trim(),started:'',finished:''};if(await saveList([...list,entry])){setTitle('');setAuthor('');setSelected(entry.id);}}}>Seçili öğrenciye ekle</button></div><p className="text-sm">Elle eklemek için önce bir öğrenci seçin.</p></details><p role="status">{error||account.message||roster.error}</p>{!ready&&<p>Dosya kayıtları yükleniyor veya okunamıyor; mevcut kaydın üzerine yazılmadı.</p>}</section><section className="ui-panel space-y-3"><h2 className="font-bold">Dönem dosyaları · {shown.length} kitap</h2><div className="flex flex-wrap gap-3">
  <details className="relative">
    <summary
      className={`ui-button ui-button-secondary list-none ${
        busy||!ready||!shown.length
          ? 'pointer-events-none opacity-50'
          : 'cursor-pointer'
      }`}
    >
      {studentId?'Öğrencinin':'Sınıfın'} Tüm Formlarını İndir ▾
    </summary>

    <div className="absolute left-0 top-full z-20 mt-2 min-w-48 rounded-xl border border-slate-200 bg-white p-2 shadow-lg">
      <button
        type="button"
        className="w-full rounded-lg px-3 py-2 text-left hover:bg-slate-100"
        disabled={busy||!ready||!shown.length}
        onClick={()=>void batch('docx')}
      >
        Word (.docx)
      </button>

      <button
        type="button"
        className="w-full rounded-lg px-3 py-2 text-left hover:bg-slate-100"
        disabled={busy||!ready||!shown.length}
        onClick={()=>void batch('pdf')}
      >
        PDF (.pdf)
      </button>

      <button
        type="button"
        className="w-full rounded-lg px-3 py-2 text-left hover:bg-slate-100"
        disabled={busy||!ready||!shown.length}
        onClick={()=>void batch('xlsx')}
      >
        Excel (.xlsx)
      </button>
    </div>
  </details>
</div><div className="max-h-72 overflow-auto space-y-2">{shown.map(e=><button key={e.id} className={`w-full rounded-xl border p-3 text-left ${selected===e.id?'border-indigo-500 bg-indigo-50':'border-slate-200'}`} onClick={()=>{if(selected&&selected!==e.id&&!confirm('Diğer kitap dosyası açılsın mı? Kaydedilmemiş hazırlıkları önce kaydedin.'))return;setSelected(e.id);}}>{e.studentNo} · {e.studentName}<span className="block text-sm text-slate-500">{e.title} · {e.author}</span></button>)}</div></section>{list.find(e=>e.id===selected)&&(
  <BookWorkEditor
    key={selected}
    entry={list.find(e=>e.id===selected)!}
    classId={classId}
    studentBooks={list.filter(
      e=>e.studentId===list.find(x=>x.id===selected)!.studentId
    )}
  />
)}</>;}
function BookWorkEditor({
  entry,
  classId,
  studentBooks
}:{
  entry:BookEntry;
  classId:string;
  studentBooks:BookEntry[];
}){const account=useAccountPreference<BookWork>(`book-work:${entry.id}:v1`),profile=useAccountProfile(),localAi=useLocalAiAvailable(),[local,setLocal]=useState<BookWork|null>(null),[busy,setBusy]=useState(false),[message,setMessage]=useState(''),[formId,setFormId]=useState('kitap-okuma');const valid=validWork(account.value)&&account.value.entry.id===entry.id;const work=local||(valid?{...account.value as BookWork,entry}:blankWork(entry)),ready=account.ready&&(account.value===null||valid);const change=(patch:Partial<BookWork>)=>{setLocal({...work,...patch,approvedAt:'',reviewed:false});setMessage('');};const active=forms.find(t=>t.id===formId)!;
useEditExitGuard(!!local,()=>setLocal(null),'book-work');
async function upload(
  files:FileList|null,
  targetFormId:string=formId
){if(!files||!ready)return;setBusy(true);const sources=[...work.sources],notes:string[]=[];try{if(sources.length+files.length>10)throw Error('Bir kitaba en çok 10 form dosyası ekleyin.');for(const file of Array.from(files)){
  if(file.size>4*1024*1024){
    throw Error('Dosya en çok 4 MB olabilir.');
  }

  let text='';
  let drawingPresent:boolean|null|undefined=undefined;

  try{
    if(/^image\/(jpeg|png|webp)$/.test(file.type)){
      if(!localAi){
        throw Error(
          'Fotoğrafı okumak için kişisel uygulamayı açın.'
        );
      }

      const image=await new Promise<string>(
        (resolve,reject)=>{
          const reader=new FileReader();

          reader.onload=()=>
            resolve(String(reader.result));

          reader.onerror=()=>
            reject(Error('Görsel okunamadı.'));

          reader.readAsDataURL(file);
        }
      );

      const imageResult=await imageText(image);

      text=imageResult.text;
      drawingPresent=imageResult.drawingPresent;
    }else{
      text=await readText(file,localAi);
    }

    if(text.length>12000){
      throw Error(
        'Metin çok uzun; formu parçalara ayırın.'
      );
    }
  }catch(e){
    notes.push(
      file.name+': '+
      (
        e instanceof Error
          ? e.message
          : 'Metin okunamadı.'
      )
    );
  }

  const data=new FormData();
  data.append('file',file);
  data.set('category','reading');

  const response=await fetch(
    '/api/hesap-dosya',
    {
      method:'POST',
      body:data,
      signal:AbortSignal.timeout(60000)
    }
  );

  const body=await response.json();

  if(!response.ok){
    throw Error(body.error);
  }

  sources.push({
    id:crypto.randomUUID(),
    fileId:body.file.id,
    name:file.name,
    text:text.length<=12000 ? text : '',
    kind:targetFormId,
    drawingPresent
  });
}
const next={...work,sources,approvedAt:'',reviewed:false};setLocal(next);if(await account.save(next))setLocal(null);setMessage('Özgün dosyalar özel hesabınıza yüklendi. Öğrenci / kitap eşleşmesini ve okunan cevapları kontrol edin. '+notes.join(' '));}catch(e){setLocal({...work,sources,approvedAt:'',reviewed:false});setMessage(e instanceof Error?e.message:'Dosya okunamadı.');}finally{setBusy(false);}}
async function mapSource(id:string){setBusy(true);try{const source=work.sources.find(s=>s.id===id)!;const r=await fetch('/api/kitap-degerlendirme',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'fields',templateId:source.kind,text:source.text}),signal:AbortSignal.timeout(175000)}),j=await r.json();if(!r.ok)throw Error(j.error);

console.log(
  'MAPSOURCE GELEN FIELDS:',
  j.fields
);
const nextForms={
  ...work.forms,
  [source.kind]:{
    ...work.forms[source.kind],
    ...j.fields
  }
};

console.log(
  'MAPSOURCE KAYDEDILECEK FORMS:',
  nextForms[source.kind]
);

change({
  forms:nextForms
});
change({forms:{...work.forms,[source.kind]:{...work.forms[source.kind],...j.fields}}});setFormId(source.kind);setMessage('Cevaplar taslağa aktarıldı; alanları kontrol edin. '+(j.omitted?.length?'Sığmayan / doğrulanamayan alanlar: '+j.omitted.join(', '):''));}catch(e){setMessage(e instanceof Error?e.message:'Aktarılamadı.');}finally{setBusy(false);}}
async function reread(id:string){
  setBusy(true);

  try{
    const source=work.sources.find(s=>s.id===id)!;

    if(!source.fileId){
      throw Error('Özgün dosya kaydı yok.');
    }

    const r=await fetch(
      '/api/hesap-dosya?id='+source.fileId
    );

    if(!r.ok){
      throw Error((await r.json()).error);
    }

    const file=new File(
      [await r.blob()],
      source.name,
      {
        type:r.headers.get('content-type')||''
      }
    );

    const rawText=await readText(file,localAi);

const text=rawText
  // Tamamen cevap çizgilerinden oluşan satırları kaldır.
  .replace(/^[\s_\-.…–—·•]+$/gm,'')

  // Yazının sonundaki basılı cevap çizgilerini kaldır.
  .replace(
  /[ \t\u00A0]*[_＿﹏﹍﹎‗…․.\-–—]{2,}[ \t\u00A0]*/g,
  ' '
)

  // Temizlikten sonra fazla boş satırları azalt.
  .replace(/\n{3,}/g,'\n\n')

  .trim();

    if(text.length>12000){
      throw Error('Metin çok uzun.');
    }

    change({
      sources:work.sources.map(
        s=>s.id===id
          ? {...s,text}
          : s
      )
    });

    setMessage(
      'Dosya tekrar okundu. Metni kontrol edip kaydedin.'
    );
  }catch(e){
    setMessage(
      e instanceof Error
        ? e.message
        : 'Okunamadı.'
    );
  }finally{
    setBusy(false);
  }
}

async function deleteSource(id:string){
  const source=work.sources.find(s=>s.id===id);

  if(!source)return;

  if(
    !window.confirm(
      `"${source.name}" dosyası hesabından kalıcı olarak silinecek.\n\nBu işlem geri alınamaz. Devam edilsin mi?`
    )
  ){
    return;
  }

  setBusy(true);

  try{
    if(source.fileId){
      const r=await fetch(
        '/api/hesap-dosya?id='+source.fileId,
        {
          method:'DELETE'
        }
      );

      if(!r.ok){
        const data=await r.json().catch(()=>({}));

        throw Error(
          data.error||'Dosya silinemedi.'
        );
      }
    }

    const next={
      ...work,
      sources:work.sources.filter(
        s=>s.id!==id
      ),
      approvedAt:'',
      reviewed:false
    };

    setLocal(next);

    const saved=await account.save(next);

    if(!saved){
      throw Error(
        'Dosya silindi ancak değerlendirme kaydı güncellenemedi.'
      );
    }

    setLocal(null);

    setMessage(
      'Dosya hesabından ve bu değerlendirmeden kalıcı olarak silindi.'
    );
  }catch(e){
    setMessage(
      e instanceof Error
        ? e.message
        : 'Dosya silinemedi.'
    );
  }finally{
    setBusy(false);
  }
}async function score(
  activeFormId:
    | 'kitap-okuma'
    | 'kitap-ozet'
    | 'kitap-olay'
){
  setBusy(true);
  setMessage('Ölçütlere göre puan önerisi hazırlanıyor…');

  try{

const activeSource=work.sources.find(
  source=>source.kind===activeFormId
);
    const scoringFields=
  activeFormId==='kitap-ozet'
    ? ['summary']
    : activeFormId==='kitap-olay'
      ? ['event','feeling']
      : [
          'shortSummary',
          'character',
          'event1',
          'event2',
          'event3',
          'detail'
        ];

const answers:Record<string,string>={};

console.log(
  'PUANLAMA WORK.FORMS:',
  work.forms
);

for(const values of Object.values(work.forms)){
  for(const key of scoringFields){
    const value=values[key]?.trim();

    if(!value){
      continue;
    }

    const fieldLabels=[
  'Kısa özet',
  'Ana karakter',
  '1. önemli olay',
  '2. önemli olay',
  '3. önemli olay',
  'Okuma kontrolü ayrıntısı',
  'Geniş özet',
  'Çizdiğim olay',
  'Bıraktığı duygu'
];

    if(
      fieldLabels.some(
        label=>value.toLocaleLowerCase('tr-TR')===
          label.toLocaleLowerCase('tr-TR')
      )
    ){
      continue;
    }

    if(!answers[key]){
      answers[key]=value;
    }
  }
}

console.log('PUANLAMA ANSWERS:',answers);
const completedCount=scoringFields.filter(
  key=>Boolean(answers[key])
).length;

if(completedCount===0){
  throw Error(
    'Değerlendirilecek öğrenci cevapları bulunamadı. Önce cevapları taslağa aktarın.'
  );
}

const text=scoringFields
  .filter(key=>answers[key])
  .map(key=>`${key}: ${answers[key]}`)
  .join('\n');
    const r=await fetch(
      '/api/kitap-degerlendirme',
      {
        method:'POST',
        headers:{
          'Content-Type':'application/json'
        },
        body:JSON.stringify({
  action:'score',
templateId:activeFormId,
drawingPresent:activeSource?.drawingPresent ?? null,
text,
answers,
reference:work.reference
}),
        signal:AbortSignal.timeout(175000)
      }
    );

    const j=await r.json();

    if(!r.ok){
      throw Error(j.error);
    }

    const scoreKey=
  activeFormId==='kitap-ozet'
    ? 'form2'
    : activeFormId==='kitap-olay'
      ? 'form3'
      : 'form1';

const next={
  ...work,
  formScores:{
    form1:work.formScores?.form1??[],
    form2:work.formScores?.form2??[],
    form3:work.formScores?.form3??[],
    [scoreKey]:j.scores
  },
  feedback:j.feedback,
  approvedAt:'',
  reviewed:false
};

setLocal(next);

if(await account.save(next)){
  setLocal(null);
  setMessage('Puan önerisi kaydedildi.');
}else{
  setMessage(
    'Puan önerisi hazırlandı ancak kaydedilemedi.'
  );
}

    setMessage(
      'Puan önerisi hazır. Kanıtları kontrol edin, boş puanları tamamlayın ve son notu onaylayın.'
    );
  }catch(e){
    setMessage(
      e instanceof Error
        ? e.message
        : 'Öneri hazırlanamadı.'
    );
  }finally{
    setBusy(false);
  }
}
async function save(approve=false){if(JSON.stringify(work).length>160000){setMessage('Dosya kaydı çok büyük. Tekrarlanan kaynak metinlerini azaltın.');return;}if(approve&&(totalScore(work.scores)===null||!work.reviewed)){setMessage('Altı ölçütü puanlayın ve kontrol kutusunu işaretleyin.');return;}const next={...work,approvedAt:approve?new Date().toISOString():''};if(await account.save(next)){setLocal(null);setMessage(approve?'Son not öğretmen onayıyla kaydedildi.':'Kitap dosyası hesabınıza kaydedildi.');}}
async function download(format:'docx'|'pdf'|'xlsx',all=false){setBusy(true);try{const drafts=(all?forms:[active]).map(t=>({...bookDraft(work,t.id,getClassById(classId)!.name,profile.teacherName),classId}));await exportBookForms(drafts,format,entry.studentNo+' '+entry.title);setMessage('Formlar hazırlandı. PDF için yazdırma penceresinde PDF olarak kaydet seçin.');}catch(e){setMessage(e instanceof Error?e.message:'İndirilemedi.');}finally{setBusy(false);}}
async function downloadReadingFile(
  format:'docx'|'pdf'|'xlsx'
){
  setBusy(true);

  try{
    const template=forms.find(
      t=>t.id==='kitap-dosya'
    );

    if(!template){
      throw Error('Kitap Okuma Dosyası şablonu bulunamadı.');
    }

    const drafts:TemplateDraft[]=[];

    for(let n=0;n<studentBooks.length;n+=10){
      drafts.push({
        ...bookDraft(
          work,
          template.id,
          getClassById(classId)!.name,
          profile.teacherName,
          studentBooks.slice(n,n+10)
        ),
        classId
      });
    }

    await exportBookForms(
      drafts,
      format,
      entry.studentNo+' '+entry.studentName+' Kitap Okuma Dosyası'
    );

    setMessage(
      'Kitap Okuma Dosyası hazırlandı.'
    );
  }catch(e){
    setMessage(
      e instanceof Error
        ? e.message
        : 'Kitap Okuma Dosyası hazırlanamadı.'
    );
  }finally{
    setBusy(false);
  }
}
return <section className="ui-panel space-y-5"><fieldset disabled={busy||!ready||account.busy} className="space-y-5 border-0 p-0"><h2 className="text-xl font-bold">{entry.studentName} · {entry.title}</h2><div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
  <div className="flex flex-wrap items-center justify-between gap-3">
    <div>
      <h3 className="font-bold">
        📚 Kitap Okuma Dosyası
      </h3>

      <p className="text-sm text-slate-600">
        Bu dönem {studentBooks.length} kitap
      </p>

      <p className="mt-1 text-sm text-slate-500">
        Öğrencinin dönem boyunca okuduğu kitapların toplu takip dosyası.
      </p>
    </div>

    <details className="relative">
      <summary className="ui-button ui-button-secondary cursor-pointer list-none">
        İndir ▾
      </summary>

      <div className="absolute right-0 top-full z-20 mt-2 min-w-48 rounded-xl border border-slate-200 bg-white p-2 shadow-lg">
        <button
          type="button"
          className="w-full rounded-lg px-3 py-2 text-left hover:bg-slate-100"
          disabled={!ready||busy||!studentBooks.length}
          onClick={()=>void downloadReadingFile('docx')}
        >
          Word (.docx)
        </button>

        <button
          type="button"
          className="w-full rounded-lg px-3 py-2 text-left hover:bg-slate-100"
          disabled={!ready||busy||!studentBooks.length}
          onClick={()=>void downloadReadingFile('pdf')}
        >
          PDF (.pdf)
        </button>

        <button
          type="button"
          className="w-full rounded-lg px-3 py-2 text-left hover:bg-slate-100"
          disabled={!ready||busy||!studentBooks.length}
          onClick={()=>void downloadReadingFile('xlsx')}
        >
          Excel (.xlsx)
        </button>
      </div>
    </details>
  </div>
</div><p>{work.approvedAt?'Öğretmen onaylı not: '+totalScore(work.scores)+' / 100':'Değerlendirme taslağı · Henüz son not yok'}</p><div className="flex flex-wrap gap-3"><button className="ui-button ui-button-primary" disabled={!ready||busy||account.busy} onClick={()=>void save()}>Dosyayı hesabıma kaydet</button><details className="relative">
  <summary className="ui-button ui-button-secondary cursor-pointer list-none">
    Tüm Formları İndir ▾
  </summary>

  <div className="absolute left-0 top-full z-20 mt-2 min-w-48 rounded-xl border border-slate-200 bg-white p-2 shadow-lg">
    <button
      type="button"
      className="w-full rounded-lg px-3 py-2 text-left hover:bg-slate-100"
      disabled={!ready||busy}
      onClick={()=>void download('docx',true)}
    >
      Word (.docx)
    </button>

    <button
      type="button"
      className="w-full rounded-lg px-3 py-2 text-left hover:bg-slate-100"
      disabled={!ready||busy}
      onClick={()=>void download('pdf',true)}
    >
      PDF (.pdf)
    </button>

    <button
      type="button"
      className="w-full rounded-lg px-3 py-2 text-left hover:bg-slate-100"
      disabled={!ready||busy}
      onClick={()=>void download('xlsx',true)}
    >
      Excel (.xlsx)
    </button>
  </div>
</details></div><div className="space-y-2">
  <p className="font-medium">Form türü</p>

  <div className="flex flex-wrap gap-2">
    {forms
      .filter(t=>{
        // Kitap Okuma Dosyası değerlendirme formu değildir.
        if(t.id==='kitap-dosya'){
          return false;
        }

        // Öğretmen formu üç öğrenci formu tamamlanınca görünür.
        if(t.id==='kitap-ogretmen'){
          const form1=work.formScores?.form1??[];
          const form2=work.formScores?.form2??[];
          const form3=work.formScores?.form3??[];

          return (
            form1.length===formCriteria.form1.length &&
            form1.every(s=>s.points!==null) &&
            form2.length===formCriteria.form2.length &&
            form2.every(s=>s.points!==null) &&
            form3.length===formCriteria.form3.length &&
            form3.every(s=>s.points!==null)
          );
        }

        return (
          t.id==='kitap-okuma' ||
          t.id==='kitap-ozet' ||
          t.id==='kitap-olay'
        );
      })

      .sort((a,b)=>{
  const order=[
    'kitap-okuma',
    'kitap-ozet',
    'kitap-olay',
    'kitap-ogretmen'
  ];

  return order.indexOf(a.id)-order.indexOf(b.id);
})
      .map(t=>
  <div
    key={t.id}
    className={
      formId===t.id
        ? 'flex items-center overflow-hidden rounded-xl border border-indigo-500 bg-indigo-50'
        : 'flex items-center overflow-hidden rounded-xl border border-slate-200 bg-white'
    }
  >
    <button
      type="button"
      className={
        formId===t.id
          ? 'px-4 py-2 font-medium text-indigo-700'
          : 'px-4 py-2 font-medium text-slate-700'
      }
      onClick={()=>setFormId(t.id)}
    >
      {t.id==='kitap-okuma'
  ? '1. Kitap Okuma Formu'
  : t.id==='kitap-ozet'
    ? '2. Kitap Özet Formu'
    : t.id==='kitap-olay'
      ? '3. Aklımda Kalan Olay Formu'
      : t.title}
    </button>

    {t.id!=='kitap-ogretmen'&&(
      <label
        className={`cursor-pointer border-l px-3 py-2 text-sm font-medium ${
          !ready||busy
            ? 'pointer-events-none opacity-50'
            : 'hover:bg-slate-100'
        }`}
        title={`${t.title} için doldurulmuş form yükle`}
      >
        + Yükle

        <input
          type="file"
          multiple
          accept=".docx,.pdf,.txt,.xlsx,.xls,.ods,.csv,.tsv,.md,.rtf,.jpg,.jpeg,.png,.webp"
          className="hidden"
          disabled={!ready||busy}
          onChange={e=>{
            setFormId(t.id);
            void upload(e.target.files, t.id);
            e.target.value='';
          }}
        />
      </label>
    )}
  </div>
)}
  </div>
</div>

<p className="text-sm text-slate-500">Özgün dosyalar ve okunan metinler seçili öğrenci / kitap altında hesabınızda saklanır. Görüntü ve el yazısı okumalarını kontrol edin.</p>{work.sources.map(source=><details key={source.id} className="rounded-xl border p-3"><summary className="cursor-pointer font-semibold">{source.name}</summary><div className="my-3 flex flex-wrap gap-3">{source.fileId&&<a className="ui-button ui-button-secondary" href={'/api/hesap-dosya?id='+source.fileId}>Özgün dosyayı indir</a>}<button className="ui-button ui-button-secondary" disabled={busy||!source.fileId} onClick={()=>void reread(source.id)}>Dosyayı yeniden oku</button><button className="ui-button ui-button-secondary" disabled={busy||!localAi||!source.text.trim()||source.kind==='kitap-ogretmen'} onClick={()=>void mapSource(source.id)}>Cevapları taslağa aktar</button></div><div className="mt-3 rounded-xl border border-slate-200 bg-slate-50 p-4">
  <p className="mb-3 text-sm font-semibold text-slate-600">
    Okunan form önizlemesi
  </p>

  <div className="whitespace-pre-wrap leading-7">
    {source.text.split('\n').map((line,index)=>{
      const trimmed=line.trim();

      const fixedHeadings=[
  'KİTAP OKUMA FORMU',
  'KİTAP ÖZET FORMU',
  'KİTAPTAN AKLIMDA KALAN',
  '1. KİTAP KÜNYESİ',
  '2. KISA ÖZET',
  '3. ANA KARAKTER',
  '4. ÜÇ ÖNEMLİ OLAY',
  '5. YER VE ZAMAN',
  '6. OKUMA KONTROLÜ',
  '7. EN SEVDİĞİM BÖLÜM VE MESAJ'
];

const isHeading=fixedHeadings.includes(trimmed);

      const fixedLabels=[
        'Adı Soyadı:',
        'Sınıfı:',
        'Sınıf:',
        'No:',
        'Kitabın adı:',
        'Yazarı:',
        'Yayınevi:',
        'Okuma tarihleri:'
      ];

      const fixedQuestions=[
  'Her soruyu kendi cümlelerinle, kısa ve anlaşılır biçimde cevapla.',
  'Bu kitapta neler oluyor? 3-4 kısa cümleyle yaz.',
  'Ana karakter kim? Onun iki özelliğini, kitaptan bir davranışıyla anlat.',
  'Olaylar nerede geçiyor? Ne zaman geçtiğini biliyor musun?',
  'Kitaptan sadece okuyanların hatırlayacağı bir ayrıntıyı yaz. (Bir eşya, söz, olay, yer, davranış olabilir.)',
  'En sevdiğin bölüm hangisi? Neden? Sence yazar bize ne anlatmak istiyor?'
];

const isQuestion=fixedQuestions.some(
  question=>trimmed===question
);

      const label=fixedLabels.find(
        item=>trimmed.startsWith(item)
      );

      if(isHeading||isQuestion){
        return (
          <div key={index} className="font-bold">
            {line}
          </div>
        );
      }

      if(label){
  const secondLabels=[
    'Yazarı:',
    'Okuma tarihleri:'
  ];

  const secondLabel=secondLabels.find(
    item=>
      line.includes(item) &&
      line.indexOf(item)>line.indexOf(label)
  );

  const start=line.indexOf(label);
  const before=line.slice(0,start);

  if(secondLabel){
    const secondStart=line.indexOf(secondLabel);

    const firstAnswer=line
      .slice(start+label.length,secondStart)
      .trim();

    const secondAnswer=line
      .slice(secondStart+secondLabel.length)
      .trim();

    return (
      <div
        key={index}
        className="grid gap-x-8 gap-y-1 md:grid-cols-2"
      >
        <div>
          {before}
          <strong>{label}</strong>{' '}
          <span>{firstAnswer}</span>
        </div>

        <div>
          <strong>{secondLabel}</strong>{' '}
          <span>{secondAnswer}</span>
        </div>
      </div>
    );
  }

  const answer=line.slice(start+label.length);

  return (
    <div key={index}>
      {before}
      <strong>{label}</strong>
      {answer}
    </div>
  );
}

      return (
        <div key={index}>
          {line || '\u00A0'}
        </div>
      );
    })}
  </div>
</div>

<details className="mt-3">
  <summary className="cursor-pointer text-sm font-medium">
    Ham okunan metni göster / düzenle
  </summary>

  <textarea
    aria-label="Okunan öğrenci metni"
    rows={8}
    className="mt-3 w-full"
    maxLength={12000}
    value={source.text}
    onChange={e=>change({
      sources:work.sources.map(
        s=>
          s.id===source.id
            ? {...s,text:e.target.value}
            : s
      )
    })}
  />
</details>
<div className="mt-3 flex flex-wrap gap-3">
  <button
    className="ui-button ui-button-secondary"
    disabled={busy}
    onClick={()=>change({
      sources:work.sources.filter(s=>s.id!==source.id)
    })}
  >
    Bu metni taslaktan çıkar
  </button>

  {source.fileId&&(
    <button
      className="ui-button ui-button-secondary"
      disabled={busy}
      onClick={()=>void deleteSource(source.id)}
    >
      🗑️ Dosyayı kalıcı sil
    </button>
  )}
</div>
</details>)}

<details className="rounded-xl border p-4">
  <summary className="cursor-pointer font-bold">
    Okunan Öğrenci Cevaplarını Kontrol Et / Düzenle
  </summary>

  <p className="my-3 text-sm text-slate-600">
    Yapay zekânın formdan okuduğu öğrenci cevaplarını burada kontrol edin.
    Yanlış veya eksik okunan bir bölüm varsa öğrencinin formuna bakarak
    düzeltebilirsiniz. Boş bırakılan alanları doldurmanız gerekmez.
  </p>

  <p className="mb-3 font-medium">
    {active.title}
  </p>

  <div className="grid gap-3 md:grid-cols-2">
    {active.fields
      ?.filter(
        f=>
          ![
            'studentName',
            'studentNo',
            'className',
            'classNo',
            'book',
            'author',
            'teacher',
            'total'
          ].includes(f.key) &&
          !f.key.startsWith('score')
      )
      .map(f=>
        <label key={f.key}>
          {f.label}
          <textarea
            className="mt-1 w-full"
            rows={f.maxLength>150?4:1}
            maxLength={f.maxLength}
            value={work.forms[active.id]?.[f.key]||''}
            onChange={e=>change({
              forms:{
                ...work.forms,
                [active.id]:{
                  ...work.forms[active.id],
                  [f.key]:e.target.value
                }
              }
            })}
          />
        </label>
      )}
  </div>
</details>
<label className="block">
  Kitaba ait öğretmen referansı
  <textarea
    className="mt-1 w-full"
    rows={4}
    maxLength={16000}
    placeholder="Doğru olay sırası, karakterler ve kontrol ayrıntıları. Kitap doğruluğunu buna göre karşılaştırır."
    value={work.reference}
    onChange={e=>change({reference:e.target.value})}
onBlur={()=>void account.save(work)}
  />
</label>

<div className="flex flex-wrap gap-2">
  <button
    className="ui-button ui-button-primary"
    disabled={!ready || busy || !localAi}
    onClick={()=>void score('kitap-okuma')}
  >
    Kitap Okuma Formunu Puanla
  </button>

  <button
    className="ui-button ui-button-primary"
    disabled={!ready || busy || !localAi}
    onClick={()=>void score('kitap-ozet')}
  >
    Kitap Özet Formunu Puanla
  </button>

  <button
    className="ui-button ui-button-primary"
    disabled={!ready || busy || !localAi}
    onClick={()=>void score('kitap-olay')}
  >
    Aklımda Kalan Olay Formunu Puanla
  </button>
</div>

{!localAi&&(
  <p className="text-sm">
    Otomatik okuma ve puan önerisi kişisel uygulamada çalışır.
    Önce dosyayı kaydedin.{' '}
    <a
      className="underline"
      href={`http://localhost:3000/siniflarim/${classId}/kitaplar/degerlendirme/donem`}
      target="_blank"
      rel="noopener noreferrer"
    >
      Kişisel uygulamayı aç
    </a>
  </p>
)}

<div className="overflow-auto">
  <table className="w-full">
    <thead>
      <tr>
        <th>Ölçüt</th>
        <th>Puan</th>
        <th>Gerekçe / kanıt</th>
      </tr>
    </thead>

    <tbody>
  {(
    [
      ['form1','Kitap Okuma Formu',formCriteria.form1,40],
      ['form2','Kitap Özet Formu',formCriteria.form2,35],
      ['form3','Aklımda Kalan Olay Formu',formCriteria.form3,25]
    ] as const
  ).flatMap(([formKey,formTitle,rules,formMax])=>{
    const formScores=work.formScores?.[formKey]??[];

    const subtotal=
      formScores.length===rules.length &&
      formScores.every(s=>s.points!==null)
        ? formScores.reduce(
            (sum,s)=>sum+(s.points??0),
            0
          )
        : null;

    return [
      <tr key={formKey+'-header'}>
        <td
          colSpan={3}
          className="bg-slate-100 p-3 font-bold"
        >
          {formTitle}
          {' — '}
          {subtotal===null ? 'Henüz puanlanmadı' : subtotal}
          {' / '}
          {formMax}
        </td>
      </tr>,

      ...rules.map((c,i)=>{
        const score=formScores[i]??{
          points:null,
          reason:'',
          evidence:''
        };

        return (
          <tr key={formKey+'-'+c.title}>
            <td className="min-w-52 p-3">
              {c.title}

              <p className="text-sm text-slate-500">
                {c.description}
              </p>
            </td>

            <td className="p-3">
  <div className="flex items-center gap-2 whitespace-nowrap">
    <input
      aria-label={c.title+' puanı'}
      type="number"
      min={0}
      max={c.max}
      className="w-16"
      value={score.points??''}
      onChange={e=>{
        const n=
          e.target.value===''
            ? null
            : Number(e.target.value);

        if(
          n!==null &&
          (
            !Number.isInteger(n) ||
            n<0 ||
            n>c.max
          )
        ){
          return;
        }

        const nextScores=rules.map(
          (_,k)=>
            formScores[k]??{
              points:null,
              reason:'',
              evidence:''
            }
        );

        nextScores[i]={
          ...nextScores[i],
          points:n
        };

        change({
          formScores:{
            form1:
              work.formScores?.form1??[],
            form2:
              work.formScores?.form2??[],
            form3:
              work.formScores?.form3??[],
            [formKey]:nextScores
          }
        });
      }}
    />

    <span className="font-medium text-slate-600">
      / {c.max}
    </span>
  </div>
</td>

            <td className="min-w-64 p-3">
              <textarea
                aria-label={c.title+' gerekçesi'}
                className="w-full"
                maxLength={800}
                value={score.reason}
                onChange={e=>{
                  const nextScores=rules.map(
                    (_,k)=>
                      formScores[k]??{
                        points:null,
                        reason:'',
                        evidence:''
                      }
                  );

                  nextScores[i]={
                    ...nextScores[i],
                    reason:e.target.value
                  };

                  change({
                    formScores:{
                      form1:
                        work.formScores?.form1??[],
                      form2:
                        work.formScores?.form2??[],
                      form3:
                        work.formScores?.form3??[],
                      [formKey]:nextScores
                    }
                  });
                }}
              />

              {score.evidence&&(
                <blockquote className="text-sm text-slate-500">
                  {score.evidence}
                </blockquote>
              )}
            </td>
          </tr>
        );
      })
    ];
  })}
</tbody>
  </table>
</div>

<p className="text-lg font-bold">
  Toplam:{' '}
  {(()=>{
    const allScores=[
      ...(work.formScores?.form1??[]),
      ...(work.formScores?.form2??[]),
      ...(work.formScores?.form3??[])
    ];

    const expectedCount=
      formCriteria.form1.length+
      formCriteria.form2.length+
      formCriteria.form3.length;

    if(
      allScores.length!==expectedCount ||
      allScores.some(s=>s.points===null)
    ){
      return 'Eksik ölçüt var';
    }

    return allScores.reduce(
      (sum,s)=>sum+(s.points??0),
      0
    );
  })()}
  {' / 100'}
</p>

<label className="block">
  Öğretmen geri bildirimi ve sonraki hedef
  <textarea
    className="mt-1 w-full"
    maxLength={400}
    rows={3}
    value={work.feedback}
    onChange={e=>change({
      feedback:e.target.value
    })}
  />
</label>

<label className="block">
  <input
    type="checkbox"
    checked={work.reviewed}
    onChange={e=>setLocal({
      ...work,
      reviewed:e.target.checked,
      approvedAt:''
    })}
  />
  {' '}
  Cevapları, kitap doğruluğunu, çizimi ve teslim durumunu kontrol ettim.
</label>

<button
  className="ui-button ui-button-primary"
  disabled={
    !ready ||
    busy ||
    account.busy ||
    !work.reviewed ||
    totalScore(work.scores)===null
  }
  onClick={()=>void save(true)}
>
  Son notu onayla ve kaydet
</button>

<p role="status">
  {message||account.message}
</p>

<OriginLink
  className="text-sm underline"
  href={`/siniflarim/${classId}/kitaplar`}
>
  Kitap & Okuma
</OriginLink>

</fieldset>
</section>
;}