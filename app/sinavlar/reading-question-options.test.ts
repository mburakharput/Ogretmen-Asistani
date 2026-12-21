import assert from "node:assert/strict";
import {test} from "node:test";
import {preparedReadingTexts} from "./prepared-reading-texts";
import {readingQuestionOptions,savedReadingPassage} from "./reading-question-options";
import {generationTypes} from "./text-skill-generation";
test("each passage offers only its candidate components and task-specific formats",()=>{
 assert.ok(preparedReadingTexts.some(passage=>readingQuestionOptions(passage).length>0),"At least one passage should support a verified single-text task");
 for(const passage of preparedReadingTexts){
  const options=readingQuestionOptions(passage);
  assert.ok(options.length>=0,passage.title);
  for(const option of options){
   assert.ok(option.components.every(id=>passage.preparationNotes!.candidates.some(c=>c.component===id)));
   assert.ok(option.task.template.ordinaryPaperQuestionEligible);
   assert.deepEqual(option.formats,generationTypes(option.skill.id,option.task.template.id).filter(format=>format.id!=="visual-annotation"));
   assert.ok(!option.task.template.material.kind.includes("hatalı-örnek"));
  }
 }
});
test("unmapped texts never fall back to the whole question catalog",()=>{
 assert.deepEqual(readingQuestionOptions({...preparedReadingTexts[0],preparationNotes:undefined}),[]);
 const passage=preparedReadingTexts[0];
 const narrowed={...passage,preparationNotes:{...passage.preparationNotes!,candidates:[{component:"T.O.5.5/b",evidence:"Metindeki sözcük ipucu"}]}};
 assert.ok(readingQuestionOptions(narrowed).every(o=>o.components.every(id=>id==="T.O.5.5/b")));
});
test("bank production uses the saved passage rather than supplied candidate notes",()=>{
 const passage=preparedReadingTexts[0];
 assert.equal(savedReadingPassage([passage],passage.id,passage.text),passage);
 assert.throws(()=>savedReadingPassage([passage],passage.id,passage.text+" Değişiklik"));
 assert.throws(()=>savedReadingPassage([passage],"missing",passage.text));
});
