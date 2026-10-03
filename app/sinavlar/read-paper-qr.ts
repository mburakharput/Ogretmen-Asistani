type Point={x:number;y:number};
type Decoder=(pixels:Uint8ClampedArray,width:number,height:number,options:{inversionAttempts:string})=>{data:string;location:{topLeftCorner:Point;topRightCorner:Point;bottomLeftCorner:Point;bottomRightCorner:Point}}|null;
let loading:Promise<Decoder>|undefined;
function decoder(){return loading??=new Promise<Decoder>((resolve,reject)=>{const global=window as unknown as {jsQR?:Decoder};if(global.jsQR){resolve(global.jsQR);return;}const script=document.createElement("script");script.src="/vendor/jsQR.js";script.onload=()=>global.jsQR?resolve(global.jsQR):reject(Error("QR okuyucu yüklenemedi."));script.onerror=()=>{loading=undefined;reject(Error("QR okuyucu yüklenemedi. Kâğıt koduyla eşleştirebilirsin."));};document.head.appendChild(script);});}
export async function readPaperQr(src:string):Promise<string[]> {
 const image=new Image();image.src=src;await image.decode();const found=new Set<string>();
 const Detector=(window as unknown as {BarcodeDetector?:new(options:{formats:string[]})=>{detect:(source:HTMLImageElement)=>Promise<{rawValue:string}[]>}}).BarcodeDetector;
 if(Detector)try{for(const code of await new Detector({formats:["qr_code"]}).detect(image))found.add(code.rawValue);}catch{/* Yerel okuyucuyla devam et. */}
 const decode=await decoder();
 // Tam sayfa ve birbirinden uzak kod bölgeleri, yalnız bir QR okuyabilen okuyucuyu tamamlar.
 for(const region of [{x:0,y:0,w:1,h:1},{x:.5,y:0,w:.5,h:.35},{x:0,y:.7,w:.5,h:.3}]){
  const canvas=document.createElement("canvas"),width=Math.round(image.width*region.w),height=Math.round(image.height*region.h);canvas.width=width;canvas.height=height;const ctx=canvas.getContext("2d",{willReadFrequently:true});if(!ctx)continue;
  ctx.drawImage(image,image.width*region.x,image.height*region.y,width,height,0,0,width,height);
  for(let attempt=0;attempt<4;attempt++){
   const result=decode(ctx.getImageData(0,0,width,height).data,width,height,{inversionAttempts:"attemptBoth"});if(!result)break;found.add(result.data);
   const corners=Object.values(result.location),left=Math.min(...corners.map(p=>p.x)),top=Math.min(...corners.map(p=>p.y)),right=Math.max(...corners.map(p=>p.x)),bottom=Math.max(...corners.map(p=>p.y));ctx.fillStyle="white";ctx.fillRect(left-5,top-5,right-left+10,bottom-top+10);
  }
  await new Promise(resolve=>setTimeout(resolve,0));
 }
 return [...found];
}
