import {NextResponse} from 'next/server';
import {readingTextError,type ReadingText} from '../../sinavlar/reading-bank';
import {textSkills} from '../../sinavlar/text-skill-generation';
import {generationTask} from '../../sinavlar/current-question-generation';
import {requireReadingBankGeneration} from '../reading-bank-generation';
import {requireExamPreparation} from '../exam-preparation';
import {recordedReadingFormats,isRecordedReadingTask,recordedReadingDrafts,recordedReadingQuestion} from '../../sinavlar/recorded-reading-questions';
export const runtime='nodejs';
// This endpoint serves reviewed records only. Missing records never start a model.
export async function POST(request:Request){try{
 const url=new URL(request.url),origin=request.headers.get('origin');
 if(origin&&new URL(origin).host!==url.host)throw Error('İstek kaynağı uyuşmuyor.');
 const body=await request.json();let passage=body.passage as ReadingText;
 const error=readingTextError(passage);if(error)throw Error(error);
 const skill=textSkills(passage.grade).find(s=>s.id===body.skillId);if(!skill)throw Error('Alt beceri bulunamadı.');
 if(typeof body.taskTemplateId!=='string')throw Error('Kurgu seçilmelidir.');
 const task=generationTask(skill.id,body.taskTemplateId);
 const ids=task.layer==='pilot'?task.template.sourceProcessComponentIds:task.template.processComponentIds;
 const component=ids.length?ids:[skill.outcomeCode];
 if(body.componentId&&!component.includes(body.componentId))throw Error('Alt bileşen ve kurgu uyuşmuyor.');
 if(body.purpose==='reading-bank')passage=await requireReadingBankGeneration(passage,skill.id,body.taskTemplateId,body.componentId);
 else await requireExamPreparation(body.preparation,[skill.outcomeCode]);
 if(!isRecordedReadingTask(body.taskTemplateId))return NextResponse.json({item:{skillId:skill.id,supported:false,reason:'Bu metin–kurgu için hazır soru kaydı henüz yok. Kayıt eklenene kadar soru hazırlanmaz.',questionType:'',prompt:'',answer:'',criteria:[],evidence:''},items:[]});
 const type=body.questionType||recordedReadingFormats(body.taskTemplateId)[0]||'short-open',variation=body.questionVariationId||'standard';
 const item=recordedReadingQuestion(passage,body.taskTemplateId,type,variation,body.surfaceCandidateId);
 const items=recordedReadingDrafts(passage,body.taskTemplateId).map(d=>({candidateId:d.id,...recordedReadingQuestion(passage,body.taskTemplateId,type,variation,d.id)}));
 return NextResponse.json({item,items});
 }catch(error){return NextResponse.json({error:error instanceof Error?error.message:'Kayıtlı soru açılamadı.'},{status:400});}}
