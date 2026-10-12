import assert from "node:assert/strict";
import {test} from "node:test";
import {preparedReadingTexts,missingPreparedTexts} from "./prepared-reading-texts";
import {readingTextError} from "./reading-bank";
import {decodeStore,emptyStore} from "./model";
import {applyReadingReview,readingReviewCount} from "./reading-review";
import patches from "./reading-review-patches.json";
test("prepared texts preserve complete notes through store serialization",()=>{
 assert.equal(preparedReadingTexts.length,39);
 for(const text of preparedReadingTexts){assert.equal(readingTextError(text),"");assert.ok(text.subtype);assert.ok(text.preparationNotes?.candidates.length);assert.ok(text.preparationNotes!.vocabulary.length>=5);const evidence=patches.find(p=>p.id===text.id)!.vocabularyEvidence;assert.deepEqual(evidence.map(e=>e.word),text.preparationNotes!.vocabulary);for(const entry of evidence)assert.ok(text.text.toLocaleLowerCase("tr").includes(entry.form.toLocaleLowerCase("tr")),`${text.title}: ${entry.word} (${entry.form})`);}
 const restored=decodeStore(JSON.stringify({...emptyStore(),passages:preparedReadingTexts}));
 assert.deepEqual(restored.passages,preparedReadingTexts);
});
test("review updates existing bodies safely and preserves user edits",()=>{
 const original=preparedReadingTexts.map(t=>({...t,text:patches.find(p=>p.id===t.id)!.previousText,preparationNotes:{...t.preparationNotes!,vocabulary:[]}}));
 const edited={...original[0],text:"Kullanıcının kendi değiştirdiği metin korunmalıdır."};
 const reviewed=applyReadingReview([...original,edited]);
 assert.equal(readingReviewCount(reviewed),0);
 assert.deepEqual(reviewed.slice(0,preparedReadingTexts.length),preparedReadingTexts);
 assert.equal(reviewed[preparedReadingTexts.length],edited);
 assert.deepEqual(decodeStore(JSON.stringify({...emptyStore(),passages:reviewed.slice(0,preparedReadingTexts.length)})).passages,preparedReadingTexts);
});
test("prepared import preserves existing content and avoids duplicates",()=>{
 const existing={...preparedReadingTexts[0],id:"user-text",title:"Kullanıcı başlığı"};
 const incoming=missingPreparedTexts([existing,preparedReadingTexts[1]]);
 assert.equal(incoming.length,37);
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
