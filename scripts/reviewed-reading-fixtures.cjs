// Question regression checks and regeneration cover explicit reviewed sources.
// Adding a bank text does not silently give it those editorial decisions.
const assert=require('node:assert/strict');
module.exports=function reviewedReadingTexts(kind='process'){
 const {preparedReadingTexts}=require('../app/sinavlar/prepared-reading-texts.ts');
 const review=require(kind==='surface'?'../app/sinavlar/surface-meaning-reviews.json':'../app/sinavlar/reading-process-question-data.json');
 const current=review.texts.map(entry=>{
  const text=preparedReadingTexts.find(t=>t.id===entry.textId);
  assert.ok(text,'İncelenmiş kaynak havuzdan kayboldu: '+entry.textId);
  return text;
 });
 const transitions=require('../app/sinavlar/reading-flow-source-review.json');
 const {revisionFor}=require('./reviewed-source-transition.cjs');
 for(const text of preparedReadingTexts)if(!current.some(t=>t.id===text.id)&&transitions.records.some(r=>r.id===text.id&&r.previousHash===null)&&revisionFor(text,review.blueprintVersion))current.push(text);
 return current;
};
