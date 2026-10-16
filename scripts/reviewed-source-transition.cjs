const assert=require('node:assert/strict'),crypto=require('node:crypto');
const review=require('../app/sinavlar/reading-flow-source-review.json');
const hash=s=>crypto.createHash('sha256').update(s).digest('hex');
function revisionFor(text,blueprintVersion){
 if(review.blueprintVersion!==blueprintVersion)return null;
 return review.records.find(r=>r.id===text.id&&r.grade===text.grade&&r.currentHash===hash(text.text)&&JSON.stringify(r.sourceImage||null)===JSON.stringify(text.image||null)&&r.decision==='content-reviewed-draft')||null;
}
function assertReviewedSource(previous,text,blueprintVersion){
 if(!previous){const revision=revisionFor(text,blueprintVersion);assert.ok(revision&&revision.previousHash===null,text.title+' yeni kaynak incelemesi yok.');return;}
 assert.ok(previous,text.title+' önceki inceleme kaydı');
 assert.equal(previous.grade,text.grade);assert.deepEqual(previous.sourceImage,text.image||null);
 if(previous.sourceText===text.text)return;
 const revision=revisionFor(text,blueprintVersion);
 assert.ok(revision&&revision.previousHash===hash(previous.sourceText),text.title+': bu eski/yeni kaynak çifti için içerik incelemesi yok.');
}
function sourceHash(text,blueprintVersion){return revisionFor(text,blueprintVersion)?hash(text.text):'';}
module.exports={revisionFor,assertReviewedSource,sourceHash};
