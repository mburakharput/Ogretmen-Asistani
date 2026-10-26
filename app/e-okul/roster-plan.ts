import {missingRosterStudents,rosterChanges,validateRosterApproval,type RosterChange,type RosterExisting,type RosterSource} from "./roster-sync-model";
export type RosterReview = RosterChange & {previousId?:string};
export type RosterAction = {kind:"keep"|"skip"|"insert"|"update";id:string|null;no:string;name:string;first_name:string;last_name:string};
export function rosterPlan(source:RosterSource[],existing:RosterExisting[],review:unknown,inactiveIds:unknown):RosterAction[]{
  const changes=rosterChanges(source,existing),missing=missingRosterStudents(source,existing);
  if(!Array.isArray(review)||review.length!==changes.length)throw Error("Öğrenci eşleşmelerini yeniden önizle.");
  if(!Array.isArray(inactiveIds)||new Set(inactiveIds).size!==inactiveIds.length||inactiveIds.some(id=>typeof id!=="string"||!missing.some(s=>s.id===id)))throw Error("Arşivlenecek öğrencileri yeniden kontrol et.");
  const used=new Set<string>();
  return changes.map((change,index)=>{
    const row=review[index] as RosterReview;
    // Even unchanged rows must belong to this exact preview.
    if(!row||row.no!==change.no||row.id!==change.id||row.kind!==change.kind)throw Error("Öğrenci eşleşmeleri değişti.");
    const names=change.kind==="same"?{first_name:change.first_name,last_name:change.last_name}:validateRosterApproval(change,row);
    const previous=row.previousId?missing.find(s=>s.id===row.previousId):null;
    if(row.previousId&&(change.kind!=="new"||!previous||inactiveIds.includes(row.previousId)))throw Error("Eski öğrenci kaydı eşleşmesi geçersiz.");
    const id=previous?.id??change.id;
    if(id&&used.has(id))throw Error("Aynı eski öğrenci birden fazla kayıtla eşleştirilemez.");
    if(id)used.add(id);
    return {kind:!names?"skip":change.kind==="same"?"keep":id?"update":"insert",id,no:change.no,name:change.name,first_name:names?.first_name??change.first_name,last_name:names?.last_name??change.last_name};
  });
}
