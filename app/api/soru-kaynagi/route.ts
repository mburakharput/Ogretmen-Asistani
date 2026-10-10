import {NextResponse} from "next/server";
import {sourceUrl} from "../../sinavlar/question-source-links";
export const runtime="nodejs";
export async function POST(request:Request){try{
 const own=new URL(request.url),origin=request.headers.get("origin");
 if(!["localhost","127.0.0.1","[::1]"].includes(own.hostname)||!origin||new URL(origin).host!==own.host)throw Error("Kaynak bağlantısını kişisel bilgisayarında aç.");
 const body=await request.json();if(typeof body.url!=="string"||body.url.length>2000)throw Error("Kaynak bağlantısı geçersiz.");
 let url=sourceUrl(body.url);let response:Response|undefined;
 const signal=AbortSignal.any([request.signal,AbortSignal.timeout(25000)]);
 for(let i=0;i<4;i++){
   response=await fetch(url,{redirect:"manual",signal});
   if([301,302,303,307,308].includes(response.status)){const location=response.headers.get("location");await response.body?.cancel();if(!location||i===3)throw Error("Kaynak yönlendirmesi tamamlanamadı.");url=sourceUrl(new URL(location,url).href);continue;}
   break;
 }
 if(!response?.ok)throw Error("Kaynak açılamadı. Belgeyi indirip dosyadan yükleyebilirsin.");
 const type=response.headers.get("content-type")||"";
 if(!/application\/pdf|text\/html|text\/plain/i.test(type)){await response.body?.cancel();throw Error("Bu bağlantı okunabilir yazı, PDF veya TXT içermiyor.");}
 const limit=/application\/pdf/i.test(type)?20_000_000:2_000_000;
 const reader=response.body?.getReader();if(!reader)throw Error("Kaynak boş.");const chunks:Uint8Array[]=[];let size=0;
 try{while(true){const {done,value}=await reader.read();if(done)break;size+=value.length;if(size>limit)throw Error("Kaynak dosyası izin verilen boyutu aşıyor.");chunks.push(value);}}finally{await reader.cancel();}
 const buffer=new Uint8Array(size);let offset=0;for(const chunk of chunks){buffer.set(chunk,offset);offset+=chunk.length;}
 return new NextResponse(buffer,{headers:{"Content-Type":type,"X-Source-Url":encodeURIComponent(url.href),"Cache-Control":"no-store"}});
 }catch(error){return NextResponse.json({error:error instanceof Error&&error.message!=="fetch failed"?error.message:"Kaynağa bağlantı kurulamadı. Belgeyi indirip dosyadan yükleyebilirsin."},{status:400});}}
