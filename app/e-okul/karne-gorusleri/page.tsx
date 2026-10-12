import ReportRemarks from "../ReportRemarks";
import {selectedClassId} from "../menu-navigation";
export default async function Page({searchParams}:{searchParams:Promise<{sinif?:string}>}){const {sinif}=await searchParams;const classId=selectedClassId(sinif);return <ReportRemarks key={classId} initialClassId={classId}/>;}
