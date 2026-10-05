import {notFound} from "next/navigation";
import StudentForms,{type StudentFormKind} from "../../StudentForms";
import extra from "../../extra-formlar.json";
const allowed=["mazeret","uniforma","kirtasiye","giyecek",...Object.keys(extra)];
export default async function Page({params}:{params:Promise<{tur:string}>}){const {tur}=await params;if(!allowed.includes(tur))notFound();return <StudentForms key={tur} kind={tur as StudentFormKind}/>;}
