"use client";

import {useState} from 'react';
import ExamPaper from '../ExamPaper';
import type {Exam} from '../model';
import data from '../scenario-paper-preview-data.json';

export default function ScenarioPaperPreview(){
 const [answers,setAnswers]=useState(false);
 const [puzzle,setPuzzle]=useState('none');
 const chosenPuzzle=puzzle.startsWith('cross-')?data.crosswordQuestion:data.puzzleQuestion;
 const clueSide=puzzle.endsWith('left')?'left':'right';
 const exam={...data.exam,id:data.exam.id+'-'+puzzle,questions:data.exam.questions.map(q=>q.outcome==='T.O.5.20'&&puzzle!=='none'?{...chosenPuzzle,points:q.points,rubric:chosenPuzzle.rubric.split('\n').map((line,i,all)=>line.replace(/:\s*\d+(?:[.,]\d+)?\s*puan\s*$/u,'')+': '+(Math.floor(q.points/all.length)+(i<q.points%all.length?1:0))+' puan').join('\n'),layout:{...chosenPuzzle.layout,puzzleClueSide:clueSide}}:q)};
 return <main style={{padding:'20px',background:'#edf1f5'}}>
  <section className="draft-controls">
   <h1>Senaryo 1 · Kâğıt düzeni denemesi</h1>
   <p>5. sınıf · 1. dönem 1. yazılı · {data.exam.questions.length} soru · {data.exam.questions.reduce((sum,q)=>sum+q.points,0)} puan.</p>
   <p>{data.complete?'Senaryo 1’in soru dağılımı hazır kayıtlardan karşılandı. Bu bir deneme kâğıdıdır; son öğretmen incelemesi gerekir.':'Soru dağılımı henüz tamamlanmadı.'}</p>
   <p>Sorular öğretmen onayı bekler. Bu ekran hesaba sınav veya soru kaydetmez.</p>
   <label>Sözcük sorusunun görünümü <select value={puzzle} onChange={e=>setPuzzle(e.target.value)}><option value="none">Anlamdan sözcüğü bulma</option><option value="right">Bulmaca · anlamlar sağda</option><option value="left">Bulmaca · anlamlar solda</option><option value="cross-right">Kesişen çengel · anlamlar sağda</option><option value="cross-left">Kesişen çengel · anlamlar solda</option></select></label>
   <label><input type="checkbox" checked={answers} onChange={e=>setAnswers(e.target.checked)}/> Cevap anahtarını göster</label>
  </section>
  <ExamPaper key={puzzle} exam={exam as unknown as Exam} school="Kâğıt düzeni denemesi" className="5/D" students={[]} personal={false} printAnswers={answers} passagePosition="side" answerLines={3} controls={true} smartLayout={true}/>
 </main>;
}
