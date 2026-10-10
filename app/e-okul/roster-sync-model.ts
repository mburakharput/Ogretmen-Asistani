import {studentNumber} from "../data/student-roster";
export type RosterSource = {no:string;name:string};
export type RosterExisting = {id:string;student_no:string;first_name:string;last_name:string};
export type RosterChange = {no:string;name:string;id:string|null;kind:"new"|"same"|"conflict";first_name:string;last_name:string;oldName:string;approved:boolean};
export function rosterName(value:string){return value.trim().replace(/\s+/g," ").normalize("NFC").toLocaleUpperCase("tr-TR");}
export function validateRosterSource(value:unknown):RosterSource[]{
 if(!Array.isArray(value)||!value.length||value.length>300) throw Error("Öğrenci listesi boş veya çok büyük.");
 const rows=value.map((row:unknown)=>{if(!row||typeof row!=="object")throw Error("Liste biçimi geçersiz.");const v=row as RosterSource;
 if(typeof v.name!=="string"||v.name.trim().length<3||v.name.length>160||/[\r\n\x00-\x1f]/.test(v.name))throw Error("Öğrenci adı geçersiz.");
 return {no:studentNumber(v.no),name:v.name.trim().replace(/\s+/g," ")};});
 if(new Set(rows.map(s=>s.no)).size!==rows.length)throw Error("Aynı öğrenci numarası birden fazla kez geçiyor."); return rows;
}
export function rosterChanges(source:RosterSource[],existing:RosterExisting[]):RosterChange[]{
 const byNumber=new Map<string,RosterExisting>();
 for(const row of existing){const no=studentNumber(row.student_no);if(byNumber.has(no))throw Error("Mevcut sınıfta yinelenen öğrenci numarası var: "+no);byNumber.set(no,row);}
 return source.map(row=>{const old=byNumber.get(row.no),oldName=old?old.first_name+" "+old.last_name:"",parts=row.name.split(" ");
 const kind=old?(rosterName(oldName)===rosterName(row.name)?"same":"conflict"):"new";
 return {...row,id:old?.id??null,kind,oldName,first_name:kind==="same"?old!.first_name:parts.slice(0,rosterName(parts.at(-2)??"")==="EL"?-2:-1).join(" "),last_name:kind==="same"?old!.last_name:parts.slice(rosterName(parts.at(-2)??"")==="EL"?-2:-1).join(" "),approved:kind==="same"};});
}
export function validateRosterApproval(change:RosterChange,review:unknown){
 if(!review||typeof review!=="object")throw Error(change.no+": ad ve soyadı kontrol et.");
 const row=review as RosterChange;
 if(row.no!==change.no||row.id!==change.id||row.kind!==change.kind||typeof row.approved!=="boolean")throw Error("Eşleşmeler değişti; yeniden önizle.");
 if(!row.approved)return null;
 if(typeof row.first_name!=="string"||typeof row.last_name!=="string"||!row.first_name.trim()||!row.last_name.trim()||row.first_name.length>100||row.last_name.length>100||rosterName(row.first_name+" "+row.last_name)!==rosterName(change.name))throw Error(change.no+": ad ve soyad e-Okul adıyla uyuşmuyor.");
 return {first_name:row.first_name.trim(),last_name:row.last_name.trim()};
}

export function missingRosterStudents(source:RosterSource[],existing:RosterExisting[]):RosterExisting[]{
 const numbers=new Set(source.map(row=>studentNumber(row.no)));
 return existing.filter(row=>!numbers.has(studentNumber(row.student_no)));
}
