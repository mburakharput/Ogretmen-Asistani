import definitions from './explicit-definition-fixtures.json';
import fixtures from './controlled-reading-fixtures.json';
import type {ReadingText} from './reading-bank';
export function controlledReadingExamples(taskId:string):ReadingText[]{
 const rows=taskId==='reviewed-reading:T.O.5.6:b:1'?definitions:fixtures.filter(fixture=>fixture.taskId===taskId);
 return rows.map(fixture=>({id:'controlled-example:'+fixture.id,title:'Kontrol örneği · '+fixture.title,text:fixture.text,source:'Öğretmen Asistanı için özgün hazırlanmış kontrol metni.',author:'',grade:5,genre:'information',tags:'Kontrollü üretim denemesi; gerçek kaynak yerine referans örneği',createdAt:'2026-10-14T00:00:00.000Z'}));
}
