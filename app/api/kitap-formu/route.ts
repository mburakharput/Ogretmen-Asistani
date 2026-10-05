import {readFile} from 'node:fs/promises';
import path from 'node:path';
import * as XLSX from 'xlsx';
import {createClient} from '../../../utils/supabase/server';
import catalog from '../../data/class-templates.json';
import {validDraft,type Template} from '../../data/class-template-model';
import {renderTemplate} from '../../../lib/class-templates/render';
export const runtime='nodejs';
export async function POST(request:Request){try{if(request.headers.get('origin')&&new URL(request.headers.get('origin')!).origin!==new URL(request.url).origin)return Response.json({error:'Geçersiz istek.'},{status:403});const db=await createClient(),auth=await db.auth.getUser();if(auth.error||!auth.data.user)return Response.json({error:'Hesabına giriş yap.'},{status:401});const raw=await request.text();if(Buffer.byteLength(raw)>1_500_000)throw Error('Form paketi çok büyük.');const body=JSON.parse(raw);if(!Array.isArray(body.drafts)||!body.drafts.length||body.drafts.length>50||!body.drafts.every(validDraft))throw Error('Form paketi geçersiz.');const zip=XLSX.CFB.utils.cfb_new();for(const [i,draft] of body.drafts.entries()){const t=catalog.find(t=>t.id===draft.templateId&&t.group==='kitap') as Template|undefined;if(!t)throw Error('Kitap formu bulunamadı.');const bytes=await readFile(path.join(process.cwd(),'lib/class-templates/assets',t.asset));const rendered=renderTemplate(bytes,t,draft);XLSX.CFB.utils.cfb_add(zip,`/form-${i+1}-${t.id}.docx`,rendered);}return new Response(new Uint8Array(XLSX.CFB.write(zip,{type:'array',fileType:'zip'})),{headers:{'Content-Type':'application/zip','Cache-Control':'no-store, private'}});}catch(e){return Response.json({error:e instanceof Error?e.message:'Formlar hazırlanamadı.'},{status:400});}}
