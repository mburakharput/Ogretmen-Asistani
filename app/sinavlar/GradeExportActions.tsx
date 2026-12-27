"use client";
import {useState} from "react";
import {useAccountProfile} from "../components/AccountProfile";
import type {Exam,Student} from "./model";
import {gradeListCsv,gradeListHtml} from "./grade-list-export";
export default function GradeExportActions({exam,students,className="",dirty=false,disabled=false}:{exam:Exam;students:Student[];className?:string;dirty?:boolean;disabled?:boolean}){
 const profile=useAccountProfile();
 const [message,setMessage]=useState("");const blocked=disabled||dirty||!exam.grades;
 const style="rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm font-semibold disabled:opacity-40";
 return <><button type="button" disabled={blocked} className={style} onClick={()=>{const popup=window.open("","_blank");if(!popup){setMessage("Çıktı penceresi açılamadı. Tarayıcıda açılır pencerelere izin ver.");return;}popup.opener=null;popup.document.open();popup.document.write(gradeListHtml(exam,students,className,profile.teacherName));popup.document.close();setMessage("");}}>Çıktı al / PDF</button><button type="button" disabled={blocked} className={style} onClick={()=>{const url=URL.createObjectURL(new Blob([gradeListCsv(exam,students)],{type:"text/csv;charset=utf-8"}));const link=document.createElement("a");link.href=url;link.download=`puan-listesi-${exam.date}.csv`;link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}}>Puan listesini indir</button>{dirty&&<span className="text-xs text-amber-800">Çıktı almadan önce puanları kaydet.</span>}{message&&<span role="alert" className="text-sm text-amber-800">{message}</span>}</>;
}
