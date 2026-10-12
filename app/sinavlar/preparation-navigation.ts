export const preparationStages=['islenen-ciktilar','meb-senaryolari','kapsam-kontrolu','wizard'];
export function preparationQuery(current:URLSearchParams,fallback:Record<string,string>={}){
 const next=new URLSearchParams();
 for(const key of ['classId','year','term','examNumber','examDate','scenarioId','questionScope','from']){const value=current.get(key)||(key==='classId'?current.get('sinif'):null)||fallback[key];if(value)next.set(key,value);}
 return next;
}
export function questionShortages(requirements:{outcome:string;count:number}[],questions:{outcome:string}[]){return requirements.map(r=>({...r,available:questions.filter(q=>q.outcome===r.outcome).length})).map(r=>({...r,missing:Math.max(0,r.count-r.available)})).filter(r=>r.missing>0);}
