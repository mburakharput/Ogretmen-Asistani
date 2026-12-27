import {codesFrom,isDate,type PlanReference,type PlanScope} from './plan-scope';
const months:Record<string,number>={ocak:1,şubat:2,mart:3,nisan:4,mayıs:5,haziran:6,temmuz:7,ağustos:8,eylül:9,ekim:10,kasım:11,aralık:12};
export function planDates(text:string,year:string):[string,string]|null {
 const y=Number(year.slice(0,4));if(!y)return null;
 const normalized=text.toLocaleLowerCase('tr-TR').replace(/\d+\s*\.\s*hafta/,'');
 const match=normalized.match(/(\d{1,2})\s*(ocak|şubat|mart|nisan|mayıs|haziran|temmuz|ağustos|eylül|ekim|kasım|aralık)?\s*[-–—]\s*(\d{1,2})\s*(ocak|şubat|mart|nisan|mayıs|haziran|temmuz|ağustos|eylül|ekim|kasım|aralık)/);
 if(!match)return null;const m1=months[match[2]||match[4]],m2=months[match[4]];
 const iso=(d:string,m:number)=>`${m>=8?y:y+1}-${String(m).padStart(2,'0')}-${d.padStart(2,'0')}`;
 const a=iso(match[1],m1),b=iso(match[3],m2);return isDate(a)&&isDate(b)&&a<=b?[a,b]:null;
}
export function parsePlanRows(rows:string[][],ref:PlanReference):PlanScope {
 const plan:PlanScope={version:1,fileId:ref.fileId,year:ref.year,grade:ref.grade,revision:new Date().toISOString(),themes:[],weeks:[],warnings:[]};
 let current='';
 for(const cells of rows){
  const all=cells.join(' '),theme=all.match(/(\d+)\s*\.\s*TEMA\s*:\s*([^\n|]+)/i);
  // Only headings create a theme; transition notices must not change the current block.
  if(theme&&!/\d+\s*\.\s*Hafta/i.test(cells[0]||'')){
   current=theme[1];if(!plan.themes.some(t=>t.id===current))plan.themes.push({id:current,title:(cells.find(c=>/\d+\s*\.\s*TEMA/i.test(c))||theme[0]).replace(/^.*?TEMA\s*:\s*/i,'').trim().slice(0,120),outcomes:[],verified:false,warning:''});
  }
  const week=(cells[0]||'').match(/(\d+)\s*\.\s*Hafta/i);
  if(week){
   const dates=planDates(cells[0],ref.year);if(!dates){plan.warnings.push(`${week[1]}. haftanın tarihi okunamadı; satır aktarılmadı.`);continue;}
   // Mammoth omits vertical-merge continuation cells. Locate content by meaning,
   // rather than assuming the DOCX grid's fixed column indexes survive in HTML.
   const bodyIndex=cells.findIndex((c,i)=>i>=2&&c.trim()&&!/TEMA\s*:/i.test(c)&&!codesFrom(c).length);
   const body=bodyIndex>=0?cells[bodyIndex].trim():'';
   const found=codesFrom(cells[bodyIndex+1]||'').filter(c=>c.split('.')[2]===String(ref.grade));
   const t=plan.themes.find(t=>t.id===current);if(t&&found.length)t.outcomes=[...new Set([...t.outcomes,...found])];
   const social=/Sosyal Etkinlik/i.test(body);
   plan.weeks.push({id:`week-${week[1]}`,number:Number(week[1]),start:dates[0],end:dates[1],themeIds:social?[]:current?[current]:[],text:body.split(/Dikkat/i)[0].trim().slice(0,600),hours:cells[1]||'',outcomes:[],explicit:false});
   if(/Dikkat/i.test(body))plan.warnings.push(`${week[1]}. hafta birden fazla tema içeriyor. Tema ilişkilerini kontrol edin.`);
  }
 }
 if(!plan.weeks.length)throw Error('Hafta ve tarih sütunları okunamadı. DOCX tablosunun yapısını kontrol edin.');
 for(const t of plan.themes){const prior=plan.themes.find(p=>p.id!==t.id&&Number(p.id)<Number(t.id)&&p.outcomes.length&&[...p.outcomes].sort().join(',')===[...t.outcomes].sort().join(','));if(prior){t.warning=`Kazanım listesi ${prior.title} temasıyla aynı. Kaynakta kopyalama hatası olabilir.`;plan.warnings.push(t.warning);}if(!t.outcomes.length)t.warning='Bu temanın kazanımları okunamadı.';}
 plan.warnings.push('Kazanımlar tema ortak havuzudur; ilk haftada tamamlanmış sayılmaz. Kod ve süreç açıklamalarını resmî programla karşılaştırın.');
 // Transition text names the themes, not their numerical IDs. Preserve both relationships.
 for(const w of plan.weeks){const source=rows.find(r=>new RegExp(`^\\s*${w.number}\\s*\\.\\s*Hafta`,'i').test(r[0]||''))?.join(' ')||'';if(/Dikkat/i.test(source)){for(const t of plan.themes){if(source.toLocaleLowerCase('tr-TR').includes(t.title.toLocaleLowerCase('tr-TR'))&&!w.themeIds.includes(t.id))w.themeIds.push(t.id);}}}
 return plan;
}
export async function readPlan(buffer:ArrayBuffer,ref:PlanReference,fileName=''):Promise<PlanScope>{
 const ext=fileName.toLowerCase().split('.').pop()||'';
 const bytes=new Uint8Array(buffer);
 const isPdf=ext==='pdf'||(bytes[0]===37&&bytes[1]===80&&bytes[2]===68&&bytes[3]===70);
 const isSpreadsheet=['xlsx','xls','ods','csv','tsv'].includes(ext);
 const isPlainText=['txt','md','rtf'].includes(ext);

 if(isSpreadsheet){
  const XLSX=await import('xlsx');
  const workbook=XLSX.read(buffer,{type:'array'});
  const rows:string[][]=[];
  for(const sheetName of workbook.SheetNames){
   const sheet=workbook.Sheets[sheetName];
   if(!sheet)continue;
   const sheetRows=XLSX.utils.sheet_to_json<unknown[]>(sheet,{header:1,defval:''});
   for(const r of sheetRows){
    const cells=r.map(v=>String(v??'').trim());
    if(cells.some(Boolean))rows.push(cells);
   }
  }
  return parsePlanRows(rows,ref);
 }

 if(isPdf){
  const pdfjs=await import('pdfjs-dist');
  pdfjs.GlobalWorkerOptions.workerSrc='/pdf.worker.min.mjs';
  const task=pdfjs.getDocument({data:bytes});
  const pdf=await task.promise;
  try{
   const rows:string[][]=[];
   for(let i=1;i<=pdf.numPages;i++){
    const page=await pdf.getPage(i);
    const content=await page.getTextContent();
    const lines=new Map<number,string[]>();
    for(const item of content.items){
     if(!('str' in item)||!item.str.trim())continue;
     const y=Math.round((item.transform?.[5]??0)/4)*4;
     if(!lines.has(y))lines.set(y,[]);
     lines.get(y)!.push(item.str.trim());
    }
    const sorted=[...lines.entries()].sort((a,b)=>b[0]-a[0]);
    for(const [,parts] of sorted){
     const line=parts.join(' ').trim();
     if(line)rows.push(parts.length>1?parts:[line]);
    }
    page.cleanup();
   }
   return parsePlanRows(rows,ref);
  }finally{await task.destroy();}
 }

 if(isPlainText){
  const raw=new TextDecoder('utf-8').decode(bytes);
  const text=ext==='rtf'?raw.replace(/\\[a-z]+-?\d*\s?/gi,' ').replace(/[{}]/g,' '):raw;
  const rows=text.split(/\r?\n/).map(line=>line.split(/\t|;|\|/).map(c=>c.trim())).filter(cells=>cells.some(Boolean));
  return parsePlanRows(rows,ref);
 }

 const mammoth=await import('mammoth');const result=await mammoth.convertToHtml({arrayBuffer:buffer});
 const doc=new DOMParser().parseFromString(result.value,'text/html');
 const rows=[...doc.querySelectorAll('table tr')].map(row=>[...row.querySelectorAll(':scope > td, :scope > th')].map(cell=>{const ps=[...cell.querySelectorAll('p')];return ps.length?ps.map(p=>p.textContent||'').join(' '):cell.textContent||'';}));
 return parsePlanRows(rows,ref);
}
