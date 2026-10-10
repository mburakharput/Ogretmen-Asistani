"use client";
import usePreference from "../sinavlar/usePreparationPreference";
export default function useAbsentStudents(classId:string){
 const account=usePreference<{numbers:string[]}>(`absent-students-v1:${classId}`);
 const numbers=Array.isArray(account.value?.numbers)?account.value.numbers.filter((n):n is string=>typeof n==="string"&&/^\d+$/.test(n)):[];
 return {...account,numbers};
}
