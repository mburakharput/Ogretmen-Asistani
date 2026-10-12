export type RosterState = {version:1; inactiveIds:string[]};
export const rosterStateKey = (classId:string,year:string) => `student-roster-state-v1:${year.replace(/\D/g,"")}:${classId}`;
export function readRosterState(value:unknown):RosterState {
  if(value===null)return {version:1,inactiveIds:[]};
  const state=value as RosterState;
  if(!state||state.version!==1||!Array.isArray(state.inactiveIds)||state.inactiveIds.length>1000||state.inactiveIds.some(id=>typeof id!=="string"||!id||id.length>100)||new Set(state.inactiveIds).size!==state.inactiveIds.length)throw Error("Öğrenci arşiv durumu okunamadı; liste güncellenmedi.");
  return state;
}
