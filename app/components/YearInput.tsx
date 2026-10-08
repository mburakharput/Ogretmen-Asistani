"use client";
import type {InputHTMLAttributes} from "react";

export default function YearInput({yearField=true,onChange,...props}:InputHTMLAttributes<HTMLInputElement>&{yearField?:boolean}){
 return <input {...props} maxLength={yearField?9:props.maxLength} onChange={event=>{
  if(yearField&&!/^\d{0,4}(?:[–—-]\d{0,4})?$/.test(event.currentTarget.value)){
   event.currentTarget.value=typeof props.value==="string"?props.value:"";
   return;
  }
  onChange?.(event);
 }}/>;
}
