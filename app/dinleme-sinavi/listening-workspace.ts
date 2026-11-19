import {parseListeningDraft,type ListeningDraft} from "./listening-draft";

/** The in-progress wizard is separate from named, explicitly saved drafts. */
export const LISTENING_WORKSPACE_KEY="ogretmen-asistani:listening-workspace:v1";
export type ListeningWorkspace={
  draft:ListeningDraft;
  step:1|2;
  pauseMs:number;
  pitch:number;
  pronunciationRules:string;
  draftId:string;
  draftName:string;
};
export function parseListeningWorkspace(raw:string|null):ListeningWorkspace|null{
  if(!raw||raw.length>1024*1024)return null;
  try{
    const value=JSON.parse(raw) as Record<string,unknown>;
    if(!value||typeof value!=="object"||!value.draft||typeof value.draft!=="object")return null;
    const draft=parseListeningDraft(JSON.stringify(value.draft));
    const step=value.step===2?2:value.step===1?1:null;
    if(step===null)return null;
    const pauseMs=value.pauseMs===undefined?350:value.pauseMs;
    const pitch=value.pitch===undefined?0:value.pitch;
    const pronunciationRules=value.pronunciationRules===undefined?"":value.pronunciationRules;
    const draftId=value.draftId===undefined?"":value.draftId;
    const draftName=value.draftName===undefined?"":value.draftName;
    if(typeof pauseMs!=="number"||!Number.isFinite(pauseMs)||pauseMs<0||pauseMs>1000||
      typeof pitch!=="number"||!Number.isFinite(pitch)||pitch< -10||pitch>10||
      typeof pronunciationRules!=="string"||pronunciationRules.length>10000||
      typeof draftId!=="string"||draftId.length>120||
      typeof draftName!=="string"||draftName.length>200)return null;
    return {draft,step,pauseMs,pitch,pronunciationRules,draftId,draftName};
  }catch{return null;}
}
