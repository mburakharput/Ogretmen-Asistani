import BookPortfolio from "../../../../../sinif-taslaklar/BookPortfolio";
import {getClassById} from "../../../../../data/school";
import {notFound} from "next/navigation";
export default async function Page({params}:{params:Promise<{classId:string}>}){const {classId}=await params;if(!getClassById(classId))notFound();return <BookPortfolio classId={classId}/>;}
