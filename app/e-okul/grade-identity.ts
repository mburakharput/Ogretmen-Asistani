type Identity={id:string;student_no:string;first_name:string;last_name:string};
type GradeRecord={student:Identity};
const number=(s:string)=>s.replace(/^0+(?=\d)/,"");
const name=(s:Identity)=>(s.first_name+" "+s.last_name).normalize("NFC").trim().replace(/\s+/g," ").toLocaleUpperCase("tr-TR");
export function assertCurrentGradeIdentities(rows:GradeRecord[],students:Identity[]){
 const numbers=new Set<string>();
 for(const row of rows){
  const no=number(row.student.student_no),current=students.find(s=>s.id===row.student.id);
  if(numbers.has(no)||!current||number(current.student_no)!==no||name(current)!==name(row.student))throw Error(`${no}: kayıtlı sınav öğrencisi güncel kimlikle uyuşmuyor. Geçmiş puan korundu; e-Okul aktarımı durduruldu.`);
  numbers.add(no);
 }
}
export function assertTransferIdentities(records:{no:string;name:string}[],students:Identity[]){
 const seen=new Set<string>();
 for(const row of records){
  const no=number(row.no),matches=students.filter(s=>number(s.student_no)===no);
  const incoming=row.name.normalize("NFC").trim().replace(/\s+/g," ").toLocaleUpperCase("tr-TR");
  if(seen.has(no)||matches.length!==1||name(matches[0])!==incoming)throw Error(`${no}: numara ve ad güncel öğrenciyle uyuşmuyor. e-Okul aktarımı durduruldu.`);
  seen.add(no);
 }
}
