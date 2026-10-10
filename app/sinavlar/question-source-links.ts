export const questionSources = [
 {name:"Bilim Çocuk",host:"bilimcocuk.tubitak.gov.tr",url:"https://bilimcocuk.tubitak.gov.tr/e-arsiv/"},
 {name:"Bilim Genç",host:"bilimgenc.tubitak.gov.tr",url:"https://bilimgenc.tubitak.gov.tr/"},
 {name:"MEB Türkçe",host:"turkce.eba.gov.tr",url:"https://turkce.eba.gov.tr/iceriklistesitab/yardimci-kaynaklar-250"},
 {name:"Türkçedersi.net",host:"www.turkcedersi.net",url:"https://www.turkcedersi.net/siniflar/5-sinif/"},
 {name:"Türkçen",host:"www.turkcen.net",url:"https://www.turkcen.net/5-sinif-turkce-calisma-kagitlari/"},
];
const hosts = new Set([...questionSources.map(s=>s.host),"turkcedersi.net","turkcen.net","img.eba.gov.tr","odsgm.meb.gov.tr"]);
export function sourceUrl(value:string){
 const url=new URL(value);
 if(url.protocol!=="https:"||url.username||url.password||url.port||!hosts.has(url.hostname))throw Error("Desteklenen kaynaklardan bir HTTPS yazı veya belge bağlantısı giriniz.");
 return url;
}
