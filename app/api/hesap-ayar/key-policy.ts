import { classes } from "../../data/school";
import { validClassTeachingRecords } from "../../sinavlar/teaching-outcomes-model";
import { validScenarioCatalog } from "../../sinavlar/meb-scenario-catalog-model";
import {teacherTools} from "../../evraklar/araclar/tool-catalog";
import {validToolArchive} from "../../evraklar/araclar/tool-model";
import {validAnnualNotes} from "../../planlama/tum-yil/annual-panel-model";
import {validDevelopmentDraft} from "../../e-okul/development-model";
import {validListeningDraft} from '../../sinavlar/listening-exam-model';

// Statik şube listesini sınırlar; kullanıcı sahipliği API oturumu ve veritabanı RLS tarafından sağlanmalıdır.
export function preferenceKeyAllowed(key: string): boolean {
  if(key.startsWith("development-draft-v1:")){const parts=key.split(":");return parts.length===5&&/^\d{8}$/.test(parts[1])&&classes.some(c=>c.id===parts[2])&&/^[0-9a-f-]{36}$/i.test(parts[3])&&parts[4].length>0&&parts[4].length<=200;}
  if(key.startsWith("annual-panel-notes-v1:"))return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(key.slice("annual-panel-notes-v1:".length));
  if(key.startsWith("teacher-tool-v1:")){const [kind,...context]=key.slice("teacher-tool-v1:".length).split(":");return Object.hasOwn(teacherTools,kind)&&context.length<=1&&context.every(c=>/^[a-z0-9-]{1,80}$/.test(c));}
  if(key.startsWith("absent-students-v1:"))return classes.some(c=>c.id===key.slice("absent-students-v1:".length));
  if (key.startsWith("teaching-outcomes-v1:")) {
    const classId = key.slice("teaching-outcomes-v1:".length);
    return classes.some((item) => item.id === classId && item.grade === 5);
  }
  if (key.startsWith("meb-scenario-catalog")) return key === "meb-scenario-catalog-v1";
  return true;
}
export function preparationPayloadAllowed(key: string, payload: unknown): boolean {
  if(key==='listening-exam-v1')return validListeningDraft(payload);
  if(key.startsWith("development-draft-v1:"))return validDevelopmentDraft(payload);
  if(key.startsWith("annual-panel-notes-v1:"))return validAnnualNotes(payload);
  if(key.startsWith("teacher-tool-v1:")){const [kind,context=""]=key.slice("teacher-tool-v1:".length).split(":");return validToolArchive(payload,kind)&&payload.documents.every(d=>d.context===context);}
  if(key.startsWith("absent-students-v1:")){
    if(!payload||typeof payload!=="object"||Array.isArray(payload))return false;
    const numbers=(payload as {numbers?:unknown}).numbers;
    return Array.isArray(numbers)&&numbers.length<=500&&numbers.every(n=>typeof n==="string"&&/^[1-9]\d{0,9}$/.test(n))&&new Set(numbers).size===numbers.length;
  }
  if (key.startsWith("teaching-outcomes-v1:")) return validClassTeachingRecords(payload, key.slice("teaching-outcomes-v1:".length));
  if (key === "meb-scenario-catalog-v1") return validScenarioCatalog(payload);
  return true;
}
