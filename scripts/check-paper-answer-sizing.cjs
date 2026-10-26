const fs=require('node:fs'),ts=require('typescript'),assert=require('node:assert/strict');
require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,esModuleInterop:true}}).outputText,f);
const {recommendAnswerArea,answerAreaBounds}=require('../app/sinavlar/answer-area-recommendation.ts');
const {paginatePaperRows}=require('../app/sinavlar/paper-pagination.ts');
const {planExamLayout}=require('../app/sinavlar/exam-layout-planner.ts');
const data=require('../app/sinavlar/scenario-paper-preview-data.json');
const short={...data.exam.questions[0],questionType:'short-open',expectedAnswerFormat:'Hedef davranışı doğrudan gösteren, kısa ve tek anlamlı yanıt.',text:'Hangi şehirde doğmuştur?',answer:'Adana'};
assert.equal(recommendAnswerArea(short).lines,1);assert.ok(answerAreaBounds(short).maximum<=3);
const paragraph={...short,questionType:'paragraph',expectedAnswerFormat:'Kısa bir paragraf.',text:'Bir paragraf yazınız.'};
assert.ok(answerAreaBounds(paragraph).minimum>=6);assert.ok(answerAreaBounds(paragraph).maximum>answerAreaBounds(short).maximum);
const {crossword}=require('../app/sinavlar/question-puzzle.ts');
const crossing=data.crosswordQuestion;const grid=crossword(crossing.layout.puzzle);assert.ok(grid);assert.ok(grid.placements.some(p=>p.vertical));assert.ok(grid.placements.some(p=>!p.vertical));assert.equal(grid.placements.length,crossing.layout.puzzle.length);assert.equal(planExamLayout([crossing]).placements[0].width,'full');
const puzzle=data.puzzleQuestion;assert.ok(puzzle.layout.kind.startsWith('puzzle-'));
assert.equal(recommendAnswerArea(puzzle).lines,0);assert.equal(answerAreaBounds(puzzle).maximum,0);
assert.equal(planExamLayout([puzzle]).placements[0].width,'full');
// Adding answer lines must not change the widths of rows being measured.
for(const q of [short,paragraph,puzzle])assert.equal(planExamLayout([q]).placements[0].width,planExamLayout([q],{manual:{[q.id]:{answerLines:12}}}).placements[0].width);
const {entries}=require('../app/sinavlar/reviewed-writing-conventions-data.json');
for(const entry of entries)for(const c of entry.records[0].candidates){
 const q={...paragraph,text:c.question,punctuationTarget:c.punctuationTarget};
 const bounds=answerAreaBounds(q);assert.ok(bounds.minimum<=bounds.maximum);
 if(c.punctuationTarget.mode==='fill')assert.equal(bounds.maximum,0);else assert.ok(bounds.maximum<=bounds.minimum+2);
}
assert.deepEqual(paginatePaperRows([100,100],300,350),[[0,1]]);
assert.deepEqual(paginatePaperRows([180,180,180,180],600,600),[[0,1],[2,3]]);
assert.deepEqual(paginatePaperRows([100,100,100],500,500,[false,true,false]),[[0],[1,2]]);
let seed=718;
for(let run=0;run<500;run++){
 const heights=Array.from({length:3+run%9},()=>{seed=(1664525*seed+1013904223)>>>0;return 40+seed%260;});
 const pages=paginatePaperRows(heights,800,950);
 assert.deepEqual(pages.flat(),heights.map((_,i)=>i));
 for(let p=0;p<pages.length;p++)assert.ok(pages[p].reduce((sum,i)=>sum+heights[i],0)<=(p===0?800:950));
 if(pages.length===2){const total=heights.reduce((a,b)=>a+b,0),split=pages[0].length,current=Math.abs(heights.slice(0,split).reduce((a,b)=>a+b,0)/800-heights.slice(split).reduce((a,b)=>a+b,0)/950);let prefix=0;for(let i=1;i<heights.length;i++){prefix+=heights[i-1];if(prefix<=800&&total-prefix<=950)assert.ok(current<=Math.abs(prefix/800-(total-prefix)/950)+1e-9);}}
}
const {randomQuestions}=require('../app/sinavlar/meb-curriculum.ts');
const {questionErrors}=require('../app/sinavlar/model.ts');
const approved=data.exam.questions.map(q=>({...q,approved:true}));
const input=JSON.stringify(approved);
const chosen=randomQuestions(approved,data.exam.scenario,()=>0.43);
assert.equal(chosen.length,6);assert.equal(JSON.stringify(approved),input);
assert.deepEqual(chosen,randomQuestions(approved,data.exam.scenario,()=>0.43));
chosen.forEach(q=>assert.deepEqual(questionErrors(q),[]));
assert.equal(randomQuestions(data.exam.questions,data.exam.scenario).length,0);
console.log('PASS answer bounds, short/writing distinction, punctuation/puzzle inline answers, stable measured widths and 500 front/back pagination cases.');
