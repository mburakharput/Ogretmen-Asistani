import type {Exam,Question} from './model';
import type {QuestionLayout} from './question-layout';
import {crossword,puzzleError} from './question-puzzle';

export type ListeningItem={id:string;prompt:string;answer:string;criteria:string[];format:'content'|'definition-words'|'word-meanings'|'puzzle-rows'|'puzzle-columns'|'puzzle-crossword';words?:Array<{word:string;meaning:string}>};
export type ListeningDraft={version:1;textId:string;title:string;transcript:string;source:string;grade:number;className:string;date:string;year:string;term:string;number:string;duration:number;items:ListeningItem[]};
const formats=['content','definition-words','word-meanings','puzzle-rows','puzzle-columns','puzzle-crossword'];
const string=(v:unknown,max=6000):v is string=>typeof v==='string'&&v.length<=max;
export function validListeningDraft(value:unknown):value is ListeningDraft{
 if(!value||typeof value!=='object')return false;
 const d=value as ListeningDraft;
 return d.version===1&&string(d.textId,200)&&string(d.title,200)&&string(d.transcript,20000)&&string(d.source,1000)&&Number.isInteger(d.grade)&&d.grade>=5&&d.grade<=8&&string(d.className,100)&&string(d.date,10)&&/^\d{4}-\d{2}-\d{2}$/u.test(d.date)&&Number.isFinite(Date.parse(d.date))&&string(d.year,30)&&['1','2'].includes(d.term)&&['1','2','3'].includes(d.number)&&Number.isInteger(d.duration)&&d.duration>=5&&d.duration<=120&&Array.isArray(d.items)&&d.items.length===5&&new Set(d.items.map(q=>q?.id)).size===5&&d.items.every(q=>q&&string(q.id,300)&&string(q.prompt)&&string(q.answer,12000)&&formats.includes(q.format)&&Array.isArray(q.criteria)&&q.criteria.length<=20&&q.criteria.every(c=>string(c,2000))&&(!q.words||Array.isArray(q.words)&&q.words.length<=10&&q.words.every(w=>w&&string(w.word,100)&&string(w.meaning,1000))));
}
export function listeningErrors(d:ListeningDraft){
 if(!validListeningDraft(d))return ['Dinleme taslağının bilgilerini kontrol ediniz.'];
 const errors:string[]=[];
 if(!d.title.trim()||d.transcript.trim().length<80||!d.className.trim())errors.push('Başlık, sınıf ve dinleme metnini tamamlayınız.');
 for(const [i,q]of d.items.entries()){
  if(q.format==='content'){if(!q.prompt.trim()||!q.answer.trim()||!q.criteria.some(c=>c.trim()))errors.push(`${i+1}. sorunun soru, cevap ve puanlama bilgisini tamamlayınız.`);}
  else {
   const words=q.words||[];
   if(words.length<4||new Set(words.map(w=>w.word.trim().toLocaleLowerCase('tr'))).size!==words.length||words.some(w=>!w.word.trim()||!w.meaning.trim()))errors.push(`${i+1}. sözcük sorusunda en az dört farklı sözcük ve anlamı olmalı.`);
   if(q.format.startsWith('puzzle-')){const entries=words.map(w=>({answer:w.word,clue:w.meaning,revealed:[]}));if(puzzleError(entries)||q.format==='puzzle-crossword'&&!crossword(entries))errors.push(`${i+1}. sorunun sözcükleri bu bulmaca düzenine uygun değil; başka bir biçim seçiniz.`);}
  }
 }
 return errors;
}
export function listeningQuestion(item:ListeningItem,index:number,source:string,grade:number,year:string):Question{
 const words=item.words||[],vocab=item.format!=='content';
 const prompt=!vocab?item.prompt:item.format==='word-meanings'?'Sözcüklerin dinlediğiniz metindeki anlamlarını yazınız.':item.format==='definition-words'?'Anlamları verilen sözcükleri dinlediğiniz metinden bulup yazınız.':`Anlamları verilen sözcükleri dinlediğiniz metinden bulup bulmacaya${item.format==='puzzle-rows'?' soldan sağa':item.format==='puzzle-columns'?' yukarıdan aşağıya':''} yazınız.`;
 const layout:QuestionLayout|undefined=!vocab?undefined:{kind:item.format as QuestionLayout['kind'],imageLayout:'below',prompt,entries:item.format==='word-meanings'?words.map(w=>w.word):item.format==='definition-words'?words.map(w=>w.meaning):[],...(item.format.startsWith('puzzle-')?{puzzle:words.map(w=>({answer:w.word,clue:w.meaning,revealed:[]})),hideUnusedPuzzleCells:true,puzzleClueSide:'right' as const}:{})};
 const criteria=vocab?words.map(w=>item.format==='word-meanings'?`${w.word}: ${w.meaning}. Anlamca eş değer açıklama`:`${w.meaning}: ${w.word}. Anlamı karşılayan uygun metin biçimi`):item.criteria.filter(c=>c.trim());
 return {id:`listening-${index}-${item.id}`,subject:'Türkçe',grade,program:year,outcome:'Dinlediğini anlama',text:prompt,answer:vocab?words.map((w,i)=>`${i+1}. ${w.word}: ${w.meaning}`).join('\n'):item.answer,rubric:criteria.map((c,i)=>`${c}: ${Math.floor(20/Math.max(1,criteria.length))+(i<20%Math.max(1,criteria.length)?1:0)} puan`).join('\n'),points:20,approved:false,source,questionType:'short-open',expectedAnswerFormat:'Kısa cevap.',layout};
}
export function listeningPaper(d:ListeningDraft):Exam{
 return {id:`listening-${d.textId}-${d.items.map(q=>q.id+q.format).join('-')}`,title:`${d.grade}. Sınıf Türkçe · Dinleme Sınavı`,classId:d.className,date:d.date,year:d.year,term:d.term,number:d.number,duration:d.duration,questions:d.items.map((q,i)=>listeningQuestion(q,i,d.source,d.grade,d.year)),scenario:{id:'teacher-listening-five',title:'Öğretmenin hazırladığı dinleme sınavı',source:'Öğretmen taslağı',subject:'Türkçe',grade:d.grade,program:d.year,requirements:[{outcome:'Dinlediğini anlama',count:5}]},createdAt:d.date+'T00:00:00Z'};
}
