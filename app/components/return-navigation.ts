const roots=["/kitap-okuma","/siniflarim","/sinavlar","/evraklar","/rehberlik","/maarif","/planlama","/e-okul","/torenler","/takvim","/ayarlar"];
export function safeReturnDestination(value:string|null,fallback:string){
 if(!value||!value.startsWith("/")||value.startsWith("//")||value.includes("\\")||value.length>4096)return fallback;
 try{const url=new URL(value,"https://local.invalid");if(url.origin!=="https://local.invalid"||!(url.pathname==="/"||roots.some(root=>url.pathname===root||url.pathname.startsWith(root+"/"))))return fallback;return url.pathname+url.search+url.hash;}catch{return fallback;}
}
export function withReturnOrigin(href:string,origin:string){
 if(!href.startsWith("/")||href.startsWith("//"))return href;
 const url=new URL(href,"https://local.invalid");url.searchParams.set("from",safeReturnDestination(origin,"/"));return url.pathname+url.search+url.hash;
}
