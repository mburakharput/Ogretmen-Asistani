"use client";
import * as XLSX from "xlsx";
const xml=(s:string)=>s.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[c]!));
function download(bytes:Uint8Array,name:string,mime:string){const url=URL.createObjectURL(new Blob([new Uint8Array(bytes).buffer],{type:mime}));const a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
const paragraph=(text:string,center=false,bold=false,justify=false,right=false,indent=false,inTable=false)=>`<w:p><w:pPr>${bold?'<w:keepNext/>':''}${indent?'<w:ind w:firstLine="454"/>':''}<w:jc w:val="${right?'right':center?'center':justify?'both':'left'}"/><w:spacing w:after="${inTable?'0':bold?'240':'120'}"${inTable?' w:line="240" w:lineRule="auto"':''}/></w:pPr><w:r><w:rPr>${bold?'<w:b/>':''}${inTable?'<w:sz w:val="19"/><w:szCs w:val="19"/>':''}</w:rPr>${text.split('\n').map(t=>`<w:t xml:space="preserve">${xml(t)}</w:t>`).join('<w:br/>')}</w:r></w:p>`;
export function wordBytes(html:string,landscape=false){
 const dom=new DOMParser().parseFromString(html,'text/html');
 function render(el:Element):string{
  const tag=el.tagName.toLowerCase();if(['style','script','head'].includes(tag))return '';
  if(el.classList.contains('pagebreak'))return '<w:p><w:r><w:br w:type="page"/></w:r></w:p>';
  const text=(element:Element)=>{const copy=element.cloneNode(true) as Element;copy.querySelectorAll('br').forEach(br=>br.replaceWith('\n'));return copy.textContent||'';};
  if(el.classList.contains('petition-signature')){
   const total=landscape?14570:9638,left=Math.round(total*.6),right=total-left;
   const lines:string[]=[];
   for(const child of Array.from(el.children)){
    if(child.tagName.toLowerCase()==='div') lines.push(...Array.from(child.children).map(c=>paragraph(text(c),true)));
    else lines.push(paragraph(text(child),true));
   }
   return `<w:tbl><w:tblPr><w:tblW w:w="${total}" w:type="dxa"/><w:tblLayout w:type="fixed"/><w:tblBorders>${['top','left','bottom','right','insideH','insideV'].map(side=>`<w:${side} w:val="nil"/>`).join('')}</w:tblBorders></w:tblPr><w:tblGrid><w:gridCol w:w="${left}"/><w:gridCol w:w="${right}"/></w:tblGrid><w:tr><w:trPr><w:cantSplit/></w:trPr><w:tc><w:tcPr><w:tcW w:w="${left}" w:type="dxa"/></w:tcPr>${paragraph('')}</w:tc><w:tc><w:tcPr><w:tcW w:w="${right}" w:type="dxa"/></w:tcPr>${lines.join('')}</w:tc></w:tr></w:tbl>`;
  }
  const blankBorders=['top','left','bottom','right','insideH','insideV'].map(side=>`<w:${side} w:val="nil"/>`).join('');
  if(el.classList.contains('signatures')||el.classList.contains('right')){
   const blocks=el.classList.contains('right')?[null,el]:Array.from(el.children);const cells=blocks.map(block=>`<w:tc><w:tcPr><w:tcW w:w="${landscape?7200:4800}" w:type="dxa"/><w:vAlign w:val="bottom"/></w:tcPr>${block?block.tagName==='P'?paragraph(text(block),true,false,false,false,false,true):Array.from(block.children).map(child=>{if(child.classList.contains('signature'))return Array.from(child.children).map(c=>paragraph(text(c),true,false,false,false,false,true)).join('');return paragraph(text(child),true,false,false,false,false,true);}).join(''):paragraph('',false,false,false,false,false,true)}</w:tc>`);
   return `${paragraph('')}<w:tbl><w:tblPr><w:tblBorders>${blankBorders}</w:tblBorders></w:tblPr><w:tblGrid><w:gridCol w:w="${landscape?7200:4800}"/><w:gridCol w:w="${landscape?7200:4800}"/></w:tblGrid>${Array.from({length:Math.ceil(cells.length/2)},(_,i)=>`<w:tr><w:trPr><w:cantSplit/></w:trPr>${cells.slice(i*2,i*2+2).join('')}${cells.slice(i*2,i*2+2).length===1?`<w:tc>${paragraph('',false,false,false,false,false,true)}</w:tc>`:''}</w:tr>`).join('')}</w:tbl>`;
  }
  if(tag==='table'){
   const trs=Array.from(el.querySelectorAll('tr')),count=trs[0]?.children.length||1,total=landscape?15100:10200;
   const cols=Array.from(el.querySelectorAll("colgroup col"));
   const explicit=Array.from({length:count},(_,i)=>{const colW=parseFloat((cols[i] as HTMLElement)?.style.width||"0");if(colW>0)return colW;const cellW=parseFloat((trs[0]?.children[i] as HTMLElement)?.style.width||"0");return cellW>0?cellW:0;});
   const sumExplicit=explicit.reduce((a,b)=>a+b,0);
   const unspecified=explicit.filter(w=>w===0).length;
   const weights=explicit.some(w=>w>0)
     ? explicit.map(w=>w>0?w:Math.max(10,(100-sumExplicit)/(unspecified||1)))
     : Array.from({length:count},(_,i)=>i===0&&count>3?0.55:i===1&&count>3?0.8:1.4);
   const sum=weights.reduce((a,b)=>a+b,0),widths=weights.map(w=>Math.floor(total*w/sum));
   return `<w:tbl><w:tblPr><w:tblW w:w="${total}" w:type="dxa"/><w:tblLayout w:type="fixed"/><w:tblBorders>${['top','left','bottom','right','insideH','insideV'].map(side=>`<w:${side} w:val="single" w:sz="4" w:color="777777"/>`).join('')}</w:tblBorders><w:tblCellMar><w:top w:w="45" w:type="dxa"/><w:left w:w="80" w:type="dxa"/><w:bottom w:w="45" w:type="dxa"/><w:right w:w="80" w:type="dxa"/></w:tblCellMar></w:tblPr><w:tblGrid>${widths.map(w=>`<w:gridCol w:w="${w}"/>`).join('')}</w:tblGrid>${trs.map(tr=>`<w:tr><w:trPr>${el.matches(".daily-plan-table,.report-table")||text(tr).length>600?"":"<w:cantSplit/>"}${tr.closest('thead')?'<w:tblHeader/>':''}</w:trPr>${Array.from(tr.children).map((td,i)=>{const isCenter=td.classList.contains('center')||(td as HTMLElement).style.textAlign==='center';return `<w:tc><w:tcPr><w:tcW w:w="${widths[i]}" w:type="dxa"/><w:vAlign w:val="center"/>${td.tagName==='TH'?'<w:shd w:fill="F3F3F3"/>':''}</w:tcPr>${paragraph(text(td),isCenter||td.tagName==='TH',td.tagName==='TH',false,false,false,true)}</w:tc>`;}).join('')}</w:tr>`).join('')}</w:tbl>`;
  }
  if(['h1','h2','h3','p'].includes(tag))return paragraph(text(el),['h1','h2'].includes(tag)||!!el.closest('.right,.signature,.signatures,.center,.report-header')||el.classList.contains('meta')||(el as HTMLElement).style.textAlign==='center',tag!=='p',tag==='p'&&dom.body.classList.contains('formal-document')&&(el as HTMLElement).style.textAlign!=='center'&&(el as HTMLElement).style.textAlign!=='right',el.classList.contains('report-details')||(el as HTMLElement).style.textAlign==='right',tag==='p'&&((el as HTMLElement).style.textIndent==='8mm'||dom.body.classList.contains('daily-document')&&!el.closest('.report-header,.signatures,.center')&&!el.classList.contains('meta')));
  if(el.classList.contains('signspace'))return paragraph('');
  if(el.children.length)return Array.from(el.children).map(render).join('');
  return el.textContent?.trim()?paragraph(el.textContent,true):'';
 }
 const compact=dom.body.classList.contains("daily-document");
 const body=Array.from(dom.body.children).map(render).join('').replaceAll('<w:spacing w:after="120"/>',compact?'<w:spacing w:after="80" w:line="276" w:lineRule="auto"/>':'<w:spacing w:after="120"/>');
 const entries:{[path:string]:string}={
 '[Content_Types].xml':'<?xml version="1.0" encoding="UTF-8"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/></Types>',
 '_rels/.rels':'<?xml version="1.0"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>',
 'word/_rels/document.xml.rels':'<?xml version="1.0"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>',
 'word/styles.xml':`<?xml version="1.0"?><w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman" w:cs="Times New Roman"/><w:sz w:val="${compact?21:24}"/></w:rPr></w:rPrDefault></w:docDefaults></w:styles>`,
 'word/document.xml':`<?xml version="1.0" encoding="UTF-8"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>${body}<w:sectPr><w:pgSz w:w="${landscape?16838:11906}" w:h="${landscape?11906:16838}"${landscape?' w:orient="landscape"':''}/><w:pgMar w:top="850" w:right="850" w:bottom="850" w:left="850"/></w:sectPr></w:body></w:document>`};
 const zip=XLSX.CFB.utils.cfb_new();for(const [path,data] of Object.entries(entries))XLSX.CFB.utils.cfb_add(zip,path,new TextEncoder().encode(data));return new Uint8Array(XLSX.CFB.write(zip,{type:'array',fileType:'zip'}));
}
export function downloadWord(html:string,name:string,landscape=false){download(wordBytes(html,landscape),name.replace(/\.docx$/i,'')+'.docx','application/vnd.openxmlformats-officedocument.wordprocessingml.document');}
export function downloadExcel(html:string,name:string){const dom=new DOMParser().parseFromString(html,'text/html');const wb=XLSX.utils.book_new();Array.from(dom.querySelectorAll('table')).forEach((table,i)=>{
 const heading=Array.from(dom.querySelectorAll('h1,h2')).map(el=>[el.textContent||'']);
 const rows=Array.from(table.rows).map(row=>Array.from(row.cells).map(cell=>cell.textContent||''));const data=[...heading,[],...rows,[],...Array.from(dom.querySelectorAll('.signature')).map(el=>[el.textContent||''])];const ws=XLSX.utils.aoa_to_sheet(data);ws['!cols']=Array.from({length:rows[0]?.length||1},(_,j)=>({wch:j===0?7:j===1?12:24}));ws['!merges']=heading.map((_,r)=>({s:{r,c:0},e:{r,c:(rows[0]?.length||1)-1}}));XLSX.utils.book_append_sheet(wb,ws,'Dağılım '+(i+1));
 });if(!wb.SheetNames.length)throw new Error('Aktarılacak çizelge bulunamadı.');const bytes=XLSX.write(wb,{type:'array',bookType:'xlsx'});const zip=XLSX.CFB.read(new Uint8Array(bytes),{type:'array'});
 const styles=`<?xml version="1.0" encoding="UTF-8"?><styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><fonts count="2"><font><sz val="11"/><name val="Times New Roman"/><color rgb="FF000000"/></font><font><b/><sz val="11"/><name val="Times New Roman"/><color rgb="FF000000"/></font></fonts><fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FFF3F3F3"/><bgColor indexed="64"/></patternFill></fill></fills><borders count="2"><border/><border><left style="thin"><color rgb="FF777777"/></left><right style="thin"><color rgb="FF777777"/></right><top style="thin"><color rgb="FF777777"/></top><bottom style="thin"><color rgb="FF777777"/></bottom></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="3"><xf numFmtId="0" fontId="0" fillId="0" borderId="1" xfId="0" applyAlignment="1"><alignment vertical="center" wrapText="1"/></xf><xf numFmtId="0" fontId="1" fillId="2" borderId="1" xfId="0" applyAlignment="1"><alignment horizontal="center" vertical="center" wrapText="1"/></xf><xf numFmtId="0" fontId="1" fillId="0" borderId="0" xfId="0" applyAlignment="1"><alignment horizontal="center" vertical="center" wrapText="1"/></xf></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`;
 XLSX.CFB.utils.cfb_add(zip,'xl/styles.xml',new TextEncoder().encode(styles));
 for(let i=0;i<wb.SheetNames.length;i++){const path=`xl/worksheets/sheet${i+1}.xml`,entry=XLSX.CFB.find(zip,path);if(!entry)continue;let content=new TextDecoder().decode(entry.content);const headings=dom.querySelectorAll('h1,h2').length,headerRow=headings+2;
 content=content.replace(/<c ([^>]*?)>/g,(_,attrs:string)=>{const row=Number(/r="[A-Z]+(\d+)"/.exec(attrs)?.[1]||0),style=row<=headings?2:row===headerRow?1:0;return `<c ${attrs.replace(/ s="\d+"/g,'')} s="${style}">`;});
 content=content.replace(/<row ([^>]*?)>/g,(_,attrs:string)=>`<row ${attrs.replace(/ ht="[^"]*"| customHeight="[^"]*"/g,'')} ht="42" customHeight="1">`);
 content=content.replace('</worksheet>',`<printOptions horizontalCentered="1"/><pageMargins left="0.5" right="0.5" top="0.65" bottom="0.65" header="0.2" footer="0.2"/><pageSetup paperSize="9" orientation="${(dom.querySelectorAll('table')[i]?.querySelector('tr')?.children.length||0)>5?'landscape':'portrait'}" fitToWidth="1" fitToHeight="0"/></worksheet>`);
 XLSX.CFB.utils.cfb_add(zip,path,new TextEncoder().encode(content));}
 download(new Uint8Array(XLSX.CFB.write(zip,{type:'array',fileType:'zip'})),name.replace(/\.xlsx$/i,'')+'.xlsx','application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');}
