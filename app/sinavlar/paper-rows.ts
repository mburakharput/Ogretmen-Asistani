export type PaperBlock={height:number;full:boolean};
/** Keeps reading order and shared-text groups intact while pairing short blocks. */
export function paperRows(blocks:PaperBlock[],front:number,back:number){
 const rows:{indices:number[];height:number}[]=[];
 for(let index=0;index<blocks.length;index++){
  const block=blocks[index],next=blocks[index+1];
  if(!block.full&&next&&!next.full){rows.push({indices:[index,index+1],height:Math.max(block.height,next.height)});index++;}
  else rows.push({indices:[index],height:block.height});
 }
 const pages:number[][][]=[[]];let used=0,tooTall=false;
 for(const row of rows){const limit=pages.length===1?front:back;if(row.height>Math.max(front,back))tooTall=true;
  if(used+row.height>limit&&(used>0||row.height<=back)){pages.push([]);used=0;}
  pages[pages.length-1].push(row.indices);used+=row.height;
 }
 return {pages,tooTall};
}
