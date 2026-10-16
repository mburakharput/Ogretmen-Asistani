import {isSurfaceMeaningTask,surfaceMeaningDrafts,surfaceMeaningQuestion,unpreparedSurfaceMeaningDrafts} from './surface-meaning-review';
import {isProcessReadingTask,processReadingDrafts,processReadingQuestion,unpreparedProcessReadingDrafts} from './reading-process-questions';
import type {ReadingText} from './reading-bank';
import type {Question} from './model';
import type {QuestionVariationId} from './question-variations';
export const isRecordedReadingTask=(id:string)=>isSurfaceMeaningTask(id)||isProcessReadingTask(id);
export function recordedReadingDrafts(text:ReadingText,id:string):Array<{id:string;question:string}>{return isSurfaceMeaningTask(id)?surfaceMeaningDrafts(text,id):processReadingDrafts(text,id);}
export function unpreparedRecordedReadingDrafts(text:ReadingText,id:string,existing:Pick<Question,'text'|'sharedPassage'>[]):Array<{id:string;question:string}>{return isSurfaceMeaningTask(id)?unpreparedSurfaceMeaningDrafts(text,id,existing):unpreparedProcessReadingDrafts(text,id,existing);}
export function recordedReadingQuestion(text:ReadingText,id:string,type='short-open',variation:QuestionVariationId='standard',candidateId?:string){return isSurfaceMeaningTask(id)?surfaceMeaningQuestion(text,id,type,variation,candidateId):processReadingQuestion(text,id,type,variation,candidateId);}
