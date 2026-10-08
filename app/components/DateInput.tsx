"use client";
import type {InputHTMLAttributes} from "react";

type Props = InputHTMLAttributes<HTMLInputElement>;

export default function DateInput({onChange,min,max,...props}:Props){
 return <input {...props} type="date" min={min||"0001-01-01"} max={max||"9999-12-31"} onChange={event=>{
  const input=event.currentTarget;
  // Some browsers allow more than four digits in the native year segment.
  // Restore the previous value rather than silently changing the entered year.
  if(input.value && !/^\d{4}-\d{2}-\d{2}$/.test(input.value)){
   input.value=typeof props.value==="string"?props.value:"";
   return;
  }
  onChange?.(event);
 }}/>;
}
