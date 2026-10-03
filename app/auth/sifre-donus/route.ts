import {NextResponse} from "next/server";
import {createClient} from "../../../utils/supabase/server";
export async function GET(request:Request){const url=new URL(request.url),code=url.searchParams.get("code");if(code){try{const db=await createClient();const {error}=await db.auth.exchangeCodeForSession(code);if(!error)return NextResponse.redirect(new URL("/sifre-yenile",url.origin));}catch{}}
 return NextResponse.redirect(new URL("/giris?reset=expired",url.origin));}
