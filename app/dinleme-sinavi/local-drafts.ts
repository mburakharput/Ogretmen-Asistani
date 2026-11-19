import {parseListeningDraft,type ListeningDraft} from "./listening-draft";

export const LOCAL_LISTENING_DRAFTS_KEY="ogretmen-asistani:listening-drafts:v1";
export type SavedListeningDraft={id:string;name:string;updatedAt:string;draft:ListeningDraft};
const LIMIT=30;

export function readListeningDrafts(raw:string|null):SavedListeningDraft[] {
 if(!raw)return [];
 try {
  const data:unknown=JSON.parse(raw);
  if(!Array.isArray(data))return [];
  return data.slice(0,LIMIT).flatMap((entry:unknown)=>{
   if(!entry||typeof entry!=="object")return [];
   const value=entry as Record<string,unknown>;
   if(typeof value.id!=="string"||value.id.length>120||typeof value.name!=="string"||!value.name.trim()||value.name.length>200||typeof value.updatedAt!=="string")return [];
   try{return [{id:value.id,name:value.name,updatedAt:value.updatedAt,draft:parseListeningDraft(JSON.stringify(value.draft))}];}catch{return [];}
  }).sort((a,b)=>b.updatedAt.localeCompare(a.updatedAt));
 }catch{return [];}
}
export function upsertListeningDraft(existing:SavedListeningDraft[],draft:SavedListeningDraft):SavedListeningDraft[]{
 return [draft,...existing.filter(item=>item.id!==draft.id)].sort((a,b)=>b.updatedAt.localeCompare(a.updatedAt)).slice(0,LIMIT);
}
