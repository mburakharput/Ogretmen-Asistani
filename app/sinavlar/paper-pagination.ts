/** Measured rows stay in reading order; choose a balanced front/back split. */
export function paginatePaperRows(heights:number[],front:number,back:number,breaks:boolean[]=[]){
 const pages:number[][]=[[]];let used=0;
 heights.forEach((height,index)=>{
  const limit=pages.length===1?front:back;
  if(pages.at(-1)!.length&&(breaks[index]||used+height>limit)){pages.push([]);used=0;}
  pages.at(-1)!.push(index);used+=height;
 });
 if(pages.length===2){
  const total=heights.reduce((sum,h)=>sum+h,0);let prefix=0,best=-1,score=Infinity;
  for(let i=1;i<heights.length;i++){
   prefix+=heights[i-1];
   const forced=breaks.findIndex((v,n)=>v&&n>0);
   if(forced>=0&&i!==forced)continue;
   if(prefix>front||total-prefix>back)continue;
   const difference=Math.abs(prefix/front-(total-prefix)/back);
   if(difference<score){best=i;score=difference;}
  }
  if(best>0)return [heights.map((_,i)=>i).slice(0,best),heights.map((_,i)=>i).slice(best)];
 }
 return pages;
}
