"use client";
import {useBrowserExitWarning} from "../sinavlar/edit-exit-guard";
import {createContext,useContext,type ReactNode} from "react";
import useAccountPreference from "../sinavlar/useAccountPreference";
export type Profile={teacherName:string;schoolName:string;academicYear:string;branch:string;principalName?:string;district?:string;province?:string;schoolEmblem?:string};
export const defaultProfile:Profile={teacherName:"Mehmet Burak HARPUT",schoolName:"Karacailyas Ortaokulu",academicYear:"2026–2027",branch:"Türkçe",principalName:"",district:"",province:""};
export function validProfile(value:unknown):value is Profile{if(!value||typeof value!=="object")return false;const p=value as Profile;return [p.teacherName,p.schoolName,p.academicYear,p.branch].every(s=>typeof s==="string"&&s.trim().length>0&&s.length<=150) && (p.principalName===undefined || (typeof p.principalName==="string" && p.principalName.length<=150)) && (p.district===undefined || (typeof p.district==="string" && p.district.length<=100)) && (p.province===undefined || (typeof p.province==="string" && p.province.length<=100)) && (p.schoolEmblem===undefined || (typeof p.schoolEmblem==="string" && (p.schoolEmblem==="" || (/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(p.schoolEmblem) && p.schoolEmblem.length<480000))));}
const Context=createContext(defaultProfile);
export function AccountProfileProvider({children}:{children:ReactNode}){useBrowserExitWarning();const settings=useAccountPreference<Profile>("profile");return <Context.Provider value={validProfile(settings.value)?settings.value:defaultProfile}>{children}</Context.Provider>;}
export const useAccountProfile=()=>useContext(Context);
