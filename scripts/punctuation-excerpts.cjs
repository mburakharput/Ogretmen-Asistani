// Select an intact paragraph: no added facts or invented punctuation.
const marks=/[.,:;’'!?]/gu;
function excerpt(source){
 const paragraphs=source.split(/\n\s*\n/u).filter(p=>{const n=p.split(/\s+/u).length;return n>=22&&n<=110;});
 return paragraphs.sort((a,b)=>new Set(b.match(marks)||[]).size-new Set(a.match(marks)||[]).size)[0];
}
module.exports={excerpt,marks};
if(require.main===module){const data=require('../app/sinavlar/reviewed-writing-conventions-data.json');for(const [i,e]of data.entries.entries())if(e.sourceGenre!=='poem')console.log(i,JSON.stringify(excerpt(e.sourceText)||''));}
