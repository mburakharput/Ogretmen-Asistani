"use client";
import Link from "next/link";
import {usePathname,useRouter} from "next/navigation";
import type {ComponentProps} from "react";
import {withReturnOrigin} from "./return-navigation";
export default function OriginLink({href,onClick,...props}:ComponentProps<typeof Link>){
 const pathname=usePathname(),router=useRouter();
 const internal=typeof href==="string"&&href.startsWith("/")&&!href.startsWith("//");
 return <Link {...props} href={internal?withReturnOrigin(href as string,pathname):href} onClick={event=>{
  onClick?.(event);
  if(!internal||event.defaultPrevented||event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey||props.target==="_blank"||props.download)return;
  event.preventDefault();router.push(withReturnOrigin(href as string,window.location.pathname+window.location.search));
 }}/>;
}
