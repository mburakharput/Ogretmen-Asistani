"use client";
import Link from "next/link";
import {useSearchParams} from "next/navigation";
import {Suspense,type ComponentProps} from "react";
import {safeReturnDestination} from "./return-navigation";
type Props=Omit<ComponentProps<typeof Link>,"href">&{fallbackHref:string};
function ContextLink({fallbackHref,children,...props}:Props){const search=useSearchParams(),from=search.get("from"),href=safeReturnDestination(from,fallbackHref);return <Link {...props} href={href}>{from&&href!==fallbackHref?"← Geri":children??"← Geri"}</Link>;}
export default function ReturnLink(props:Props){const {fallbackHref,children,...rest}=props;return <Suspense fallback={<Link {...rest} href={fallbackHref}>{children??"← Geri"}</Link>}><ContextLink {...props}/></Suspense>;}
