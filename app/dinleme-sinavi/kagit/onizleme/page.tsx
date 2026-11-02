import {classes,school,teacher} from "../../../data/school";
import {createClient} from "../../../../utils/supabase/server";
import type {Student} from "../../../sinavlar/model";
import ListeningFinalPreview from "./ListeningFinalPreview";
export default async function Page(){
 let students:Student[]=[];
 try{const client=await createClient();const {data}=await client.from("students").select("id,first_name,last_name,student_no,class_id").in("class_id",classes.map(c=>c.id));students=(data||[]).map(item=>({id:String(item.id),first_name:String(item.first_name||""),last_name:String(item.last_name||""),student_no:String(item.student_no||""),class_id:String(item.class_id||"")}));}catch{}
 return <ListeningFinalPreview classes={classes} students={students} defaultSchool={school.name} defaultYear={school.academicYear} defaultClassId={teacher.guidanceClassId}/>;
}
