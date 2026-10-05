import {notFound} from "next/navigation";
import TeslimFormu from "../TeslimFormu";
export default async function Page({params}:{params:Promise<{tur:string}>}){const {tur}=await params;if(tur!=="ders-kesim"&&tur!=="sinav-teslim"&&tur!=="tasnifli-teslim"&&tur!=="tatil-adresi")notFound();return <TeslimFormu key={tur} kind={tur}/>;}
