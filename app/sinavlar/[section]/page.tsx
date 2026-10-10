import {notFound} from "next/navigation";
export default async function Page({params}:{params:Promise<{section:string}>}){const {section}=await params;if(!["import","pool","texts","scenarios","wizard","exams","grades","backups","files","altyapi","islenen-ciktilar","meb-senaryolari","kapsam-kontrolu"].includes(section))notFound();return null;}
