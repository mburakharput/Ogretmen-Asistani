import {NextResponse} from 'next/server';
export const runtime='nodejs';
// Old fixed templates must not bypass the reviewed generation pipeline.
export async function POST(_request?: Request){
 return NextResponse.json({error:'Eski sabit soru kalıpları kaldırıldı. Metin havuzundaki “Metinden soru hazırla” ekranında alt bileşen ve güncel kurgu seçiniz.'},{status:410});
}
