import {createServerClient} from "@supabase/ssr";
import {NextResponse,type NextRequest} from "next/server";
export async function proxy(request:NextRequest){
 // Public, static extension privacy notice; all other routes keep their existing checks.
 if(request.nextUrl.pathname === "/eklenti-gizlilik.html") return NextResponse.next();
 let response=NextResponse.next({request});
 const db=createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL!,process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,{cookies:{getAll:()=>request.cookies.getAll(),setAll(values){values.forEach(({name,value})=>request.cookies.set(name,value));response=NextResponse.next({request});values.forEach(({name,value,options})=>response.cookies.set(name,value,options));}}});
 const {data,error}=await db.auth.getUser();
 if((error||!data.user)&&!["/giris","/sifre-yenile","/auth/sifre-donus"].includes(request.nextUrl.pathname)){
  const denied=request.nextUrl.pathname.startsWith("/api/")?NextResponse.json({error:"Bu işlem için hesabına giriş yap."},{status:401}):NextResponse.redirect(new URL("/giris",request.url));
  response.cookies.getAll().forEach(cookie=>denied.cookies.set(cookie));return denied;
 }
 return response;
}
export const config={matcher:["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|js|mjs|css|woff|woff2)$).*)"]};
