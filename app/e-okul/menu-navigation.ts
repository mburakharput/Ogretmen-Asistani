import {classes,teacher} from "../data/school";
export function selectedClassId(value:string|undefined):string{return classes.some(c=>c.id===value)?value!:teacher.guidanceClassId;}
export function eokulMenuHref(section:string|undefined,classId:string):string|undefined{
 if(!section)return undefined;
 const id=selectedClassId(classId),routes:Record<string,string>={development:"/e-okul/gelisim-duzeyleri",sync:"/e-okul/esitle","report-remarks":"/e-okul/karne-gorusleri","activity-grades":"/e-okul/ders-ici-etkinlik","exam-grades":"/e-okul/not-girisi"};
 if(routes[section])return `${routes[section]}?sinif=${encodeURIComponent(id)}`;
 if(section==="eokul?bolum=library"||section==="eokul?bolum=reading")return `/siniflarim/${id}/kitaplar/${section}`;
 return undefined;
}
