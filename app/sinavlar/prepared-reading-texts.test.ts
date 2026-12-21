import assert from "node:assert/strict";
import {test} from "node:test";
import {preparedReadingTexts,missingPreparedTexts} from "./prepared-reading-texts";
import {readingTextError} from "./reading-bank";
import {decodeStore,emptyStore} from "./model";
import {applyReadingReview,readingReviewCount} from "./reading-review";
import patches from "./reading-review-patches.json";
test("prepared texts preserve complete notes through store serialization",()=>{
 assert.ok(preparedReadingTexts.length>=39);
 assert.equal(readingReviewCount(preparedReadingTexts),0);
 for(const text of preparedReadingTexts){assert.equal(readingTextError(text),"");assert.ok(text.subtype);assert.ok(text.preparationNotes);assert.ok(text.preparationNotes!.vocabulary.length>=5);const historicalPatch=patches.find(p=>p.id===text.id);const evidence=historicalPatch?.text===text.text?historicalPatch.vocabularyEvidence:undefined;if(evidence){assert.ok(evidence.every(e=>text.preparationNotes!.vocabulary.includes(e.word)),text.id);for(const entry of evidence)assert.ok(text.text.toLocaleLowerCase("tr").includes(entry.form.toLocaleLowerCase("tr")),`${text.title}: ${entry.word} (${entry.form})`);}}
 const restored=decodeStore(JSON.stringify({...emptyStore(),passages:preparedReadingTexts}));
 assert.deepEqual(restored.passages,preparedReadingTexts);
});
test("historical review applies only to unchanged original text and preserves user edits",()=>{
 const patch=patches.find(item=>preparedReadingTexts.some(text=>text.id===item.id))!;
 const current=preparedReadingTexts.find(text=>text.id===patch.id)!;
 const original={...current,text:patch.previousText,preparationNotes:{...current.preparationNotes!,vocabulary:[]}};
 const edited={...original,text:"Kullanıcının kendi değiştirdiği metin korunmalıdır."};
 const [reviewed,untouched]=applyReadingReview([original,edited]);
 assert.equal(reviewed.text,patch.text);
 assert.equal(untouched,edited);
 assert.equal(readingReviewCount([reviewed,untouched]),0);
 assert.equal(readingReviewCount(preparedReadingTexts),0);
});
test("prepared import preserves existing content and avoids duplicates",()=>{
 const existing={...preparedReadingTexts[0],id:"user-text",title:"Kullanıcı başlığı"};
 const incoming=missingPreparedTexts([existing,preparedReadingTexts[1]]);
 assert.equal(incoming.length,preparedReadingTexts.length-2);
 assert.equal(existing.title,"Kullanıcı başlığı");
 assert.equal(missingPreparedTexts(preparedReadingTexts).length,0);
});
test("account object key ordering does not offer already applied reviews again",()=>{
 const reordered=preparedReadingTexts.map(t=>Object.fromEntries(Object.entries({...t,preparationNotes:Object.fromEntries(Object.entries(t.preparationNotes!).reverse())}).reverse()) as typeof t);
 assert.equal(readingReviewCount(reordered),0);
 assert.ok(applyReadingReview(reordered).every((text,index)=>text===reordered[index]));
});
test("new poem preserves two full eight-syllable stanzas and short lines",()=>{
 const poem=preparedReadingTexts.find(t=>t.id==="maarif-local-literature-v2-N007")!;
 assert.equal(poem.text.split("\n\n").length,2);
 const lines=poem.text.split("\n").filter(Boolean);
 assert.equal(lines.length,8);
 for(const line of lines){assert.ok(line.split(/\s+/u).length<=6);assert.equal((line.match(/[aeıioöuüâîû]/giu)||[]).length,8,line);}
});
test("invalid preparation notes cannot enter a saved store",()=>{
 const text={...preparedReadingTexts[0],preparationNotes:{...preparedReadingTexts[0].preparationNotes!,candidates:[{component:"T.O.5.6/b",evidence:4 as unknown as string}]}};
 assert.notEqual(readingTextError(text),"");
 assert.throws(()=>decodeStore(JSON.stringify({...emptyStore(),passages:[text]})));
});
