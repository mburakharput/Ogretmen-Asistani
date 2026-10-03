// Mammoth's document tree preserves automatic numbering, unlike extractRawText.
type Node = { type:string; altText?:string; value?:string; children?:Node[]; numbering?:{isOrdered:boolean;level:string}|null; isBold?:boolean; isUnderline?:boolean };
export type DocBlock = {text:string; numbered:boolean; emphasized:string[]; image:boolean};
function plain(node:Node):string {
  if(node.type==='text') return node.value??'';
  if(node.type==='image') return node.altText??'';
  if(node.type==='tab') return '\t';
  if(node.type==='break') return '\n';
  return (node.children??[]).map(plain).join('');
}
export function documentBlocks(value:unknown):DocBlock[] {
  const blocks:DocBlock[]=[];
  function visit(node:Node) {
    if(node.type==='paragraph') {
      const emphasized:string[]=[];let image=false;
      function scan(n:Node){if(n.type==='image')image=true;if(n.type==='run'&&(n.isBold||n.isUnderline)){const t=plain(n).trim();if(t && t.length<60)emphasized.push(t);}for(const c of n.children??[])scan(c);}
      scan(node);
      const text=plain(node).trim();
      if(text||image) blocks.push({text,numbered:!!node.numbering?.isOrdered && node.numbering.level==='0',emphasized,image});
      return;
    }
    for(const child of node.children??[])visit(child);
  }
  visit(value as Node);return blocks;
}
export function blocksToExamText(blocks:DocBlock[]):string {
  let number=0;let outcome='';let imagePending=false;
  const lines:string[]=[];
  for(const block of blocks) {
    if(/^\s*(?:Öğrenme Çıktısı|Kazanım)\s*:/iu.test(block.text)) {outcome=block.text;continue;}
    if(block.image && !block.text) {imagePending=true;continue;}
    if(block.numbered) {
      number++;lines.push(`[[SORU:${number}]]`);
      if(outcome)lines.push(outcome);
      if(imagePending){lines.push('[Kaynak belgede bu soruya ait görsel var; görsel aktarımı henüz desteklenmiyor.]');imagePending=false;}
    }
    lines.push(block.text);
    if(block.emphasized.length && /(?:isim|fiil|altı çizili)/iu.test(blocks.map(b=>b.text).join(' ')) && block.emphasized.some(t=>t.length<20) && block.text.length>100) lines.push(`[Kaynakta vurgulanan sözcükler: ${block.emphasized.join(', ')}]`);
    if(block.image && block.text && !block.text.includes('[[GORSEL:'))lines.push('[Kaynak belgede görsel var; orijinal belgeyle kontrol et.]');
  }
  return lines.join('\n\n');
}
