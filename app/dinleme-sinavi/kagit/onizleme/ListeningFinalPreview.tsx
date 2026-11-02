"use client";
import {useEffect,useState} from "react";
import Link from "../../../components/OriginLink";
import {useAccountProfile} from "../../../components/AccountProfile";
import ExamPrintFlow from "../../../sinavlar/ExamPrintFlow";
import {createListeningExam} from "../../listening-archive";
import {LISTENING_TRANSFER_KEY} from "../../listening-transfer";
import {LISTENING_PAPER_OPTIONS_KEY} from "../ListeningPaperStudio";
import type {SchoolClass} from "../../../data/school";
import type {Exam,Student} from "../../../sinavlar/model";
import "../../../sinavlar/print.css";
type Props={classes:SchoolClass[];students:Student[];defaultSchool:string;defaultYear:string;defaultClassId:string};
export default function ListeningFinalPreview({classes,students,defaultSchool,defaultYear,defaultClassId}:Props){
 const profile=useAccountProfile();const [options,setOptions]=useState<{classId:string;template:"plain"|"letterhead";personal:boolean;qr:boolean;oneSide:boolean}|null>(null);const [exam,setExam]=useState<Exam|null>(null);const [message,setMessage]=useState("");
 useEffect(()=>{try{const raw=sessionStorage.getItem(LISTENING_TRANSFER_KEY);const saved=sessionStorage.getItem(LISTENING_PAPER_OPTIONS_KEY);if(!raw||!saved)throw Error("Ön izleme taslağı bulunamadı.");
 const options=JSON.parse(saved) as {classId:string;template:"plain"|"letterhead";personal:boolean;qr:boolean;oneSide:boolean};setOptions(options);const studentClass=classes.find(c=>c.id===options.classId)||classes.find(c=>c.id===defaultClassId);if(!studentClass)throw Error("Sınıf bulunamadı.");const now=new Date();const date=[now.getFullYear(),String(now.getMonth()+1).padStart(2,"0"),String(now.getDate()).padStart(2,"0")].join("-");setExam(createListeningExam(raw,{classId:studentClass.id,classGrade:studentClass.grade,classBranch:studentClass.branch,year:profile.academicYear||defaultYear,date,term:"1",number:"1"}));}catch(e){setMessage(e instanceof Error?e.message:"Ön izleme açılamadı.");}},[classes,defaultClassId,defaultYear,profile.academicYear]);
 return <main className="mx-auto max-w-6xl space-y-4 p-5"><div className="print:hidden flex items-center justify-between"><Link href="/dinleme-sinavi/kagit" className="rounded border bg-white px-4 py-2">← Kâğıt tercihlerine dön</Link><strong>4. A4 sınav kâğıdı</strong></div>{message&&<p role="alert">{message}</p>}{exam&&<ExamPrintFlow exam={exam} school={profile.schoolName||defaultSchool} className={classes.find(c=>c.id===exam.classId)?.name||exam.classId} students={students.filter(s=>s.class_id===exam.classId)} listeningOptions={options||undefined}/>}</main>;
}
