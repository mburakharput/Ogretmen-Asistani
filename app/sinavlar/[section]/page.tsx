import {notFound} from "next/navigation";
export default async function Page({params}:{params:Promise<{section:string}>}){const {section}=await params;if(!["import","pool","texts","scenarios","wizard","exams","grades","backups","files"].includes(section))notFound();return null;}
