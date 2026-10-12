import ActivityGrades from "../ActivityGrades";
import {selectedClassId} from "../menu-navigation";
export default async function Page({searchParams}:{searchParams:Promise<{sinif?:string}>}){const {sinif}=await searchParams;const classId=selectedClassId(sinif);return <ActivityGrades key={classId} initialClassId={classId}/>;}
