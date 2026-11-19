import assert from "node:assert/strict";
import test from "node:test";
import {proposeEvidenceQuestions} from "./evidence-questions";

test("suggests questions only with a cited answer in the source text",()=>{
 const text="Çocuklar Adana'da ağaç dikti. Yol kapandı çünkü yoğun yağmur yağdı.";
 const results=proposeEvidenceQuestions(text);
 assert.ok(results.length >= 1);
 assert.ok(results.every(q=>text.includes(q.evidence)));
 assert.ok(results.every(q=>q.answer.trim().length>0));
});
test("does not invent unsupported facts",()=>{
 assert.deepEqual(proposeEvidenceQuestions("Gökyüzü çok güzeldi."),[]);
});
