import {classes,school,teacher} from "../../data/school";
import {createClient} from "../../../utils/supabase/server";
import type {Student} from "../../sinavlar/model";
import ListeningPaperStudio from "./ListeningPaperStudio";

export default async function ListeningPaperPage(){
 let students:Student[]=[];
 let studentNotice="";
 try{
  const client=await createClient();
  const {data,error}=await client.from("students")
   .select("id,first_name,last_name,student_no,class_id")
   .in("class_id",classes.map(c=>c.id));
  if(error)throw new Error(error.message);
  students=(data||[]).map(item=>({id:String(item.id),first_name:String(item.first_name||""),last_name:String(item.last_name||""),student_no:String(item.student_no||""),class_id:String(item.class_id||"")}));
 }catch{studentNotice="Öğrenci listesi yüklenemedi; boş sınav kâğıdını yine hazırlayabilirsin.";}
 return <ListeningPaperStudio classes={classes} students={students} school={school.name} year={school.academicYear} initialClassId={teacher.guidanceClassId} studentNotice={studentNotice}/>;
}
