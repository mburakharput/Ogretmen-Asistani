import {test} from 'node:test';
import assert from 'node:assert/strict';
import {preparationQuery,questionShortages} from './preparation-navigation';
import {analyzeExam,outcomeResult} from './exam-analysis';
import {gradeErrors} from './exam-grades';
import type {Exam} from './model';
test('preparation navigation preserves class, date and scope across steps',()=>{
 const q=preparationQuery(new URLSearchParams('sinif=5-b&examDate=2026-10-30&questionScope=%5B%5D'),{classId:'5-d',year:'2026–2027',term:'1',examNumber:'1'});
 assert.equal(q.get('classId'),'5-b');assert.equal(q.get('examDate'),'2026-10-30');assert.equal(q.get('questionScope'),'[]');assert.equal(q.get('year'),'2026–2027');
 assert.equal(q.has('scenarioId'),false);
});
test('shortage reporting counts available questions separately for each required outcome',()=>{
 assert.deepEqual(questionShortages([{outcome:'T.O.5.6',count:2},{outcome:'T.Y.5.16',count:1}],[{outcome:'T.O.5.6'}]),[{outcome:'T.O.5.6',count:2,available:1,missing:1},{outcome:'T.Y.5.16',count:1,available:0,missing:1}]);
});
test('six-question written exam analysis distinguishes full, partial and absent results',()=>{
 const exam={classId:'5-a',questions:[{id:'q1',outcome:'T.O.5.6',points:15},{id:'q2',outcome:'T.O.5.6',points:15},{id:'q3',outcome:'T.O.5.7',points:15},{id:'q4',outcome:'T.O.5.20',points:20},{id:'q5',outcome:'T.Y.5.13',points:15},{id:'q6',outcome:'T.Y.5.16',points:20}]} as Exam;
 const student=(id:string)=>({id,first_name:'Örnek',last_name:'Öğrenci',student_no:id,class_id:'5-a'});
 exam.grades={savedAt:'2026-10-30T12:00:00Z',rows:[{student:student('1'),absent:false,group:'A',scores:{q1:15,q2:15,q3:15,q4:20,q5:15,q6:20}},{student:student('2'),absent:false,group:'A',scores:{q1:0,q2:0,q3:15,q4:20,q5:15,q6:20}},{student:student('3'),absent:false,group:'A',scores:{q1:0}},{student:student('4'),absent:true,group:'A',scores:{}}]};
 assert.deepEqual(gradeErrors(exam,exam.grades),[]);
 const report=analyzeExam(exam);assert.equal(report.complete,2);assert.equal(report.incomplete,1);assert.equal(report.absent,1);assert.equal(report.average,85);
 assert.equal(report.outcomes.find(o=>o.code==='T.O.5.6')?.percent,50);
 assert.equal(outcomeResult(exam,exam.grades.rows[2],'T.O.5.6').percent,null);
 assert.equal(outcomeResult(exam,exam.grades.rows[1],'T.O.5.6').percent,0);
});
