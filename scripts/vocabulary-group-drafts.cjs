const meanings=require('./vocabulary-group-meanings.cjs');
const {crossword,puzzleError,puzzleWord}=require('../app/sinavlar/question-puzzle.ts');
module.exports=function vocabularyGroups({t,key,hash,assert}){
 const words=meanings[key];assert.ok(words,t.title+' söz varlığı anlamları');
 assert.deepEqual(words.map(w=>w.word),t.preparationNotes?.vocabulary,t.title+' bütün sözcükler incelenmeli');
 const lower=t.text.toLocaleLowerCase('tr');
 const escape=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
 for(const w of words){
  assert.ok(new RegExp('(?<![\\p{L}\\p{N}])'+escape(w.surface.toLocaleLowerCase('tr'))+'(?![\\p{L}\\p{N}])','u').test(lower),t.title+' gerçek kullanım '+w.word);
  assert.ok(w.meaning&&w.word&&w.surface);
  w.evidence=t.text.split('\n\n').find(p=>p.toLocaleLowerCase('tr').includes(w.surface.toLocaleLowerCase('tr')));assert.ok(w.evidence);
 }
 const cases=[{id:hash(t.id+'|vocabulary-groups').slice(0,20),context:'',materials:[],visibleText:t.text,teacherScenario:false}];
 const records=[];
 const base=[words.slice(0,5)];if(words.length>5)base.push(words.slice(-5));
 const pairs=group=>group.map(w=>({clue:w.meaning,answer:w.word,revealed:[]}));
 const arrangements=group=>{if(!group.length)return [[]];const longest=Math.max(...group.map(w=>puzzleWord(w.word).length));return group.flatMap((w,i)=>puzzleWord(w.word).length===longest?arrangements(group.filter((_,j)=>j!==i)).map(rest=>[w,...rest]):[]);};
 const fit=group=>{
  if(puzzleError(pairs(group)))return null;
  const seen=new Set([0]);let changed=true;
  while(changed){changed=false;for(let i=0;i<group.length;i++)if(!seen.has(i)&&[...seen].some(j=>[...puzzleWord(group[i].word)].some(c=>puzzleWord(group[j].word).includes(c)))){seen.add(i);changed=true;}}
  if(seen.size!==group.length)return null;
  if(crossword(pairs(group)))return group;
  return arrangements(group).find(order=>crossword(pairs(order)))||null;
 };
 const crossings=base.map(fit).filter(Boolean);
 const covered=new Set(crossings.flatMap(g=>g.map(w=>w.word)));
 const combinations=(size,start=0,prefix=[])=>{if(prefix.length===size)return [prefix];return words.slice(start).flatMap((w,i)=>combinations(size,start+i+1,[...prefix,w]));};
 for(const size of [5,4]){
  if(covered.size===words.length)break;
  for(const group of combinations(size)){
   if(group.every(w=>covered.has(w.word)))continue;
   const fitted=fit(group);if(!fitted)continue;
   crossings.push(fitted);fitted.forEach(w=>covered.add(w.word));if(covered.size===words.length)break;
  }
 }
 const definitions={
  1:{kind:'definition-words',prompt:'Aşağıda anlamları verilen sözcükleri metinden bulup yazınız. Metindeki veya sözlükteki biçimlerini kullanınız.'},
  2:{kind:'word-meanings',prompt:'Aşağıdaki sözcüklerin metindeki anlamlarını kendi sözlerinizle yazınız.'},
  3:{kind:'puzzle-rows',prompt:'Anlamlarından yararlanarak sözcükleri metinden bulunuz ve bulmacaya soldan sağa yazınız. Sözcüklerin sözlükteki biçimini kullanınız.'},
  4:{kind:'puzzle-columns',prompt:'Anlamlarından yararlanarak sözcükleri metinden bulunuz ve bulmacaya yukarıdan aşağıya yazınız. Sözcüklerin sözlükteki biçimini kullanınız.'},
  5:{kind:'puzzle-crossword',prompt:'Anlamlarından yararlanarak sözcükleri metinden bulunuz ve kesişen karelere yazınız. Sözcüklerin sözlükteki biçimini kullanınız.'}
 };
 for(const [index,format]of Object.entries(definitions)){
  const groups=index==='5'?crossings:base;
  const drafts=groups.map(group=>{
   const givens=group.map(w=>format.kind==='word-meanings'?w.word:w.meaning);
   const isPuzzle=format.kind.startsWith('puzzle-');
   const prompt=format.prompt+(isPuzzle&&group.some(w=>/[âîû]/iu.test(w.word))?' Şapkalı harfleri a, i, u biçiminde yazınız.':'');
   const question=prompt+'\n\n'+givens.map((s,i)=>`${i+1}. ${s}`).join('\n');
   const layout={kind:format.kind,prompt,entries:isPuzzle?[]:givens,imageLayout:'auto',...(isPuzzle?{puzzle:pairs(group),hideUnusedPuzzleCells:true}:{})};
   const id=hash(t.id+'|vocabulary-group|'+index+'|'+group.map(w=>w.word).join('|')).slice(0,24);
   return {id,caseId:cases[0].id,question,answer:group.map((w,i)=>`${i+1}. ${format.kind==='word-meanings'?w.word+': '+w.meaning:w.word}`).join('\n'),evidence:[...new Set(group.map(w=>w.evidence))],criteria:group.map((w,i)=>({criterion:`${i+1}. ${format.kind==='word-meanings'?w.word+' sözcüğünün bu bağlama uygun anlamını belirtme: '+w.meaning:w.meaning+' → '+w.word}`,points:2})),acceptedAlternatives:format.kind==='word-meanings'?['Metindeki anlamı koruyan kendi sözleriyle karşılıklar.','Sözcüğün geçtiği cümleyi anlamıyla açıklayan cevaplarda eklerin ve olumsuzluğun etkisi korunur.']:isPuzzle?['Türkçe harfler korunur; çok sözcüklü cevaplar karelere boşluksuz yazılır.']:['Metinde geçen ve verilen anlamı karşılayan başka eş değer sözcükler de kabul edilir.',...group.map(w=>w.word+' / metindeki biçimi: '+w.surface)],wrongExamples:['Sözcüğün bu metindeki anlamı yerine ilgisiz başka anlamını yazmak.','Numaraları veya anlam–sözcük eşleşmelerini karıştırmak.'],note:'Metnin söz varlığı listesinden 4–5 sözcüklük çalışma. Anlamların verildiği biçimler anlam–sözcük eşlemesidir; tek başına anlam tahmini sürecinin kanıtı sayılmaz. Anlam anahtarları bağlama göre hazırlanmış editoryal açıklamalardır. Her doğru karşılık 2 puandır; öğretmen kontrolü bekler.',maxPoints:group.length*2,layout,vocabularyWords:group.map(w=>({word:w.word,surface:w.surface,meaning:w.meaning}))};
  });
  const missing=words.filter(w=>!covered.has(w.word)).map(w=>w.word);
  const reason=!drafts.length?'Bu sözcüklerle doğrulanmış kesişen bir grup kurulamadı; diğer soru biçimleri kullanılabilir.':index==='5'&&missing.length?'Doğrulanmış kesişen gruplar hazır. Bu gruplara yerleştirilemeyen '+missing.join(', ')+' sözcükleri diğer dört biçimde sorulabilir.':'Söz varlığı listesinin bütün sözcükleri, alternatif 4–5 sözcüklük gruplarda sorulabilir. Seçilen soru biçimi otomatik açılır.';
  records.push({taskId:'reviewed-reading:T.O.5.20:b:1',component:'T.O.5.20/b',status:drafts.length?'ready-draft':'unsupported',reason,drafts});
 }
 return {cases,records,words,crosswordUncovered:words.filter(w=>!covered.has(w.word)).map(w=>w.word)};
};
