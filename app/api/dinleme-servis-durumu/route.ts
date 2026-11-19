import {createClient} from "../../../utils/supabase/server";

export const runtime="nodejs";

/** Exposes only whether optional services have been configured, never any keys. */
export async function GET() {
 const supabase=await createClient();
 const {data:{user},error}=await supabase.auth.getUser();
 if(error||!user)return Response.json({error:"Servis durumunu görmek için giriş yapın."},{status:401,headers:{"Cache-Control":"no-store, private"}});
 const region=process.env.AZURE_SPEECH_REGION||"";
 return Response.json({
  aiQuestions:Boolean(process.env.OPENAI_API_KEY),
  neuralAudio:Boolean(process.env.AZURE_SPEECH_KEY&&/^[a-z0-9-]{2,40}$/i.test(region))
 },{headers:{"Cache-Control":"no-store, private"}});
}
