import { classes } from "../../data/school";
import { validClassTeachingRecords } from "../../sinavlar/teaching-outcomes-model";
import { validScenarioCatalog } from "../../sinavlar/meb-scenario-catalog-model";

// Statik şube listesini sınırlar; kullanıcı sahipliği API oturumu ve veritabanı RLS tarafından sağlanmalıdır.
export function preferenceKeyAllowed(key: string): boolean {
  if(key.startsWith("absent-students-v1:"))return classes.some(c=>c.id===key.slice("absent-students-v1:".length));
  if (key.startsWith("teaching-outcomes-v1:")) {
    const classId = key.slice("teaching-outcomes-v1:".length);
    return classes.some((item) => item.id === classId && item.grade === 5);
  }
  if (key.startsWith("meb-scenario-catalog")) return key === "meb-scenario-catalog-v1";
  return true;
}
export function preparationPayloadAllowed(key: string, payload: unknown): boolean {
  if(key.startsWith("absent-students-v1:")){
    if(!payload||typeof payload!=="object"||Array.isArray(payload))return false;
    const numbers=(payload as {numbers?:unknown}).numbers;
    return Array.isArray(numbers)&&numbers.length<=500&&numbers.every(n=>typeof n==="string"&&/^[1-9]\d{0,9}$/.test(n))&&new Set(numbers).size===numbers.length;
  }
  if (key.startsWith("teaching-outcomes-v1:")) return validClassTeachingRecords(payload, key.slice("teaching-outcomes-v1:".length));
  if (key === "meb-scenario-catalog-v1") return validScenarioCatalog(payload);
  return true;
}
