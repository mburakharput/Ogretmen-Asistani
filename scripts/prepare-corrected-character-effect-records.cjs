const fs=require('node:fs'),path=require('node:path'),ts=require('typescript');
require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText,f);
const {sourceSentences,validateCharacterEffectEvidence}=require('../app/sinavlar/reading-evidence-records.ts');
const pack=require('../app/sinavlar/character-effect-evaluation.json');
// Modelin ham yanıt dosyasına yazılmaz. Bunlar asistan düzenlemeleridir, öğretmen onayı değildir.
const records=pack.cases.map(c=>{
 const sourceText=c.sentences.join(' ');
 const record=validateCharacterEffectEvidence(c.reference
  ?{decision:'candidate',reason:c.reason,...c.reference}
  :{decision:c.provisionalDecision,reason:c.reason,actor:'',action:'',affected:'',effect:'',sentenceIds:c.provisionalDecision==='review'?sourceSentences(sourceText).map(s=>s.id):[]},sourceSentences(sourceText));
 return {caseId:c.id,title:c.title,sourceText,record,teacherApproved:false,origin:'assistant-corrected'};
});
const result={version:'character-effect-corrected-v1',taskId:pack.taskId,records};
fs.writeFileSync(path.join(__dirname,'../app/sinavlar/character-effect-corrected-records.json'),JSON.stringify(result,null,2)+'\n');
console.log('20 düzenlenmiş kayıt: 8 aday, 8 ret, 4 inceleme. Öğretmen onayı bekleniyor.');
