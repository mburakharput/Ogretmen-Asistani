import type {Scenario} from "./model";
import {yearKey} from "../planlama/plan-scope";
export function legacyScenarioGroups(records:Scenario[],grade:number){
 const grouped: (Scenario & {year:string;term:number;examNumber:number})[]=[],ungrouped:Scenario[]=[];
 for(const record of records.filter(row=>row.grade===grade)){
  const metadata=record as Scenario & {term?:number;examNumber?:number};
  const match=/^meb-(\d{4})-(\d{4})-turkce-([5-8])-(\d)-(\d)-(\d+)$/u.exec(record.id);
  const term=metadata.term??(match&&Number(match[3])===grade?Number(match[4]):undefined),examNumber=metadata.examNumber??(match&&Number(match[3])===grade?Number(match[5]):undefined);
  if(![1,2].includes(term??0)||!Number.isInteger(examNumber)||examNumber!<1||examNumber!>4||!/^\d{4}-\d{4}$/u.test(yearKey(record.program))){ungrouped.push(record);continue;}
  grouped.push({...record,year:record.program,term:term!,examNumber:examNumber!});
 }
 return {grouped,ungrouped};
}
