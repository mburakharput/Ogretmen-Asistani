const fs=require('node:fs');const assert=require('node:assert/strict');const ts=require('typescript');
require.extensions['.ts']=(module,filename)=>module._compile(ts.transpileModule(fs.readFileSync(filename,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,esModuleInterop:true}}).outputText,filename);
const definitions=require('../app/sinavlar/explicit-definition-fixtures.json');
const fixtures=require('../app/sinavlar/controlled-reading-fixtures.json');
const {generateReviewedReadingQuestion}=require('../app/sinavlar/reading-generation-pipeline.ts');
const {readingTextError}=require('../app/sinavlar/reading-bank.ts');
const {explicitDefinitions}=require('../app/sinavlar/explicit-definition-pilot.ts');
const {availableQuestionVariations}=require('../app/sinavlar/question-variations.ts');
const {chronologicalQuestion,explicitRequestQuestion}=require('../app/sinavlar/controlled-reading-generation.ts');
(async()=>{
 let count=0;
 for(const fixture of [...definitions.map(f=>({...f,taskId:'reviewed-reading:T.O.5.6:b:1'})),...fixtures]){
  const component=fixture.taskId.split(':').slice(1,3).join('/');
  const passage={id:fixture.id,title:fixture.title,text:fixture.text,source:'Özgün kontrol metni',author:'',grade:5,genre:'information',tags:'',createdAt:'2026-10-14T00:00:00Z'};
  assert.equal(readingTextError(passage),'',fixture.id);
  const result=await generateReviewedReadingQuestion({passage,skillId:`reviewed-reading-skill:${component}`,taskId:fixture.taskId,questionType:'short-open',model:async()=>{throw Error('Kontrollü üretim modeli çağırmamalı.');}});
  assert.equal(result.supported,fixture.supported,fixture.id);
  if(result.supported){assert.equal(result.answer,fixture.answer,fixture.id);assert.ok(result.evidence.split('\n').every(quote=>passage.text.includes(quote)),fixture.id);assert.ok(result.criteria.length);assert.ok(result.criteria.every(c=>!c.includes('?')));assert.equal(result.generationReview.status,'structural-checks-passed');}
  else{assert.equal(result.prompt,'');assert.equal(result.answer,'');assert.equal(result.criteria.length,0);assert.ok(result.reason);}
  count++;
 }
 assert.equal(explicitDefinitions('Geri dönüşüm terimi, kullanılmış maddelerin yeni ürünlere dönüştürülmesi anlamına gelir.').pairs[0].answer,'Geri dönüşüm');count++;
 assert.equal(explicitDefinitions('Biyoçeşitlilik, bir bölgede yaşayan farklı canlı türlerinin çeşitliliği olarak tanımlanır.').pairs[0].answer,'Biyoçeşitlilik');count++;
 const scope={outcome:'T.O.5.14',skillIds:['reviewed-reading-skill:T.O.5.14/b'],taskTemplateIds:['reviewed-reading:T.O.5.14:b:2'],questionType:'short-open'};
 assert.deepEqual(availableQuestionVariations(scope).map(v=>v.id),['standard']);count++;
 const sentences=['2018 yılında okul kitaplığı kuruldu.','2020 yılında kitaplığa yeni raflar eklendi.','2023 yılında kitaplık daha geniş bir salona taşındı.'];
 for(const order of [[0,1,2],[0,2,1],[1,0,2],[1,2,0],[2,0,1],[2,1,0]]){
  const result=chronologicalQuestion({text:order.map(i=>sentences[i]).join(' ')},'standard');assert.equal(result.supported,true);assert.equal(result.answer,'C → B → A');count++;
 }
 assert.equal(chronologicalQuestion({text:sentences.slice(0,2).join(' ')+' Kaynakta 2023 yılında yeni bölüm açıldı.'},'standard').supported,false);count++;
 const requests={text:'Uyarı: Kitaplıkta sessiz konuşunuz. Duyuru: Çıkarken kapıyı kapatınız.'};
 const multi=explicitRequestQuestion(requests,'linked-items');assert.equal(multi.supported,true);assert.equal(multi.criteria.length,2);assert.match(multi.answer,/sessiz konuşunuz/);assert.match(multi.answer,/kapıyı kapatınız/);count++;
 console.log(`${count} kontrollü okuma üretimi kontrolü geçti.`);
})().catch(error=>{console.error(error);process.exitCode=1;});
