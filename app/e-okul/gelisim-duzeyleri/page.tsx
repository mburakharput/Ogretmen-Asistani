import DevelopmentLevels from "../DevelopmentLevels";
import {selectedClassId} from "../menu-navigation";
export default async function Page({searchParams}:{searchParams:Promise<{sinif?:string}>}){const {sinif}=await searchParams;const classId=selectedClassId(sinif);return <DevelopmentLevels key={classId} initialClassId={classId}/>;}
