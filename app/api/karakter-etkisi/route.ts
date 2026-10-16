import {NextResponse} from 'next/server';
import {readingTextError,type ReadingText} from '../../sinavlar/reading-bank';
import {characterEffectTaskId} from '../../sinavlar/character-effect-questions';
import {requireReadingBankGeneration} from '../reading-bank-generation';
import {requireExamPreparation} from '../exam-preparation';
import {textSkills} from '../../sinavlar/text-skill-generation';
import {generationTask} from '../../sinavlar/current-question-generation';
import {knownCharacterEffectItems} from '../../sinavlar/automatic-character-effect';
import type {CharacterEffectQuestionMode} from '../../sinavlar/character-effect-questions';
export const runtime='nodejs';
export const maxDuration=300;
export async function POST(request:Request){try{
 const url=new URL(request.url),origin=request.headers.get('origin');
 if(origin&&new URL(origin).host!==url.host)throw Error('İstek kaynağı uyuşmuyor.');
 const body=await request.json();let passage=body.passage as ReadingText;
 const error=readingTextError(passage);if(error)throw Error(error);
 if(passage.grade!==5||body.taskTemplateId!==characterEffectTaskId)throw Error('Bu yöntem yalnız seçilen 5. sınıf davranış–etki kurgusu için hazır.');
 const skill=textSkills(5).find(s=>s.id===body.skillId);
 if(!skill||!generationTask(skill.id,characterEffectTaskId))throw Error('Alt beceri ve kurgu uyuşmuyor.');
 if(body.purpose==='reading-bank')passage=await requireReadingBankGeneration(passage,skill.id,characterEffectTaskId,body.componentId);
 else await requireExamPreparation(body.preparation,[skill.outcomeCode]);
 const mode=body.mode as CharacterEffectQuestionMode;
 if(!['behavior-and-effect','effect-only','split-behavior-effect'].includes(mode))throw Error('Soru biçimi seçilmelidir.');
 const known=knownCharacterEffectItems(passage.id,passage.text,mode);
 if(known)return NextResponse.json({items:known,sourceText:passage.text,model:'controlled-character-effect',reasons:[]});
 return NextResponse.json({items:[],sourceText:passage.text,reasons:['Bu metin sürümü için hazır davranış–etki kaydı yok. Kayıt eklenene kadar soru hazırlanmaz.']});
 }catch(error){return NextResponse.json({error:error instanceof Error?error.message:'İlişki çıkarılamadı.'},{status:400});}}
