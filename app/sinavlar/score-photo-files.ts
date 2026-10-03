export type ScorePhoto={name:string;src:string};
export async function scorePhotos(files:FileList):Promise<ScorePhoto[]> {
 const output:ScorePhoto[]=[];
 for(const file of Array.from(files)) {
  if(file.size>50_000_000)throw new Error("Bir dosya en fazla 50 MB olabilir.");
  if(/\.zip$/i.test(file.name)) {
   const form=new FormData();form.set("file",file);const r=await fetch("/api/sinav-puan-foto",{method:"POST",body:form});const data=await r.json();if(!r.ok)throw new Error(data.error);output.push(...data.files);
  } else if(/\.pdf$/i.test(file.name)) {
   const pdfjs=await import("pdfjs-dist");pdfjs.GlobalWorkerOptions.workerSrc="/exam-pdf.worker.min.mjs";
   const task=pdfjs.getDocument({data:new Uint8Array(await file.arrayBuffer())});const pdf=await task.promise;
   try {if(pdf.numPages+output.length>100)throw new Error("Bir yüklemede en fazla 100 sayfa.");
    for(let i=1;i<=pdf.numPages;i++){const page=await pdf.getPage(i),original=page.getViewport({scale:1}),view=page.getViewport({scale:Math.min(2,2000/Math.max(original.width,original.height))}),canvas=document.createElement("canvas");canvas.width=Math.ceil(view.width);canvas.height=Math.ceil(view.height);await page.render({canvas,viewport:view}).promise;output.push({name:`${file.name} · Sayfa ${i}`,src:canvas.toDataURL("image/jpeg",.92)});page.cleanup();}
   } finally {await task.destroy();}
  } else if(/\.(png|jpe?g|webp)$/i.test(file.name)) {
   const src=await new Promise<string>((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(String(reader.result));reader.onerror=()=>reject(new Error("Fotoğraf okunamadı."));reader.readAsDataURL(file);});output.push({name:file.name,src});
  } else throw new Error("PNG, JPG, WebP, ZIP veya PDF seç.");
  if(output.length>100)throw new Error("Bir yüklemede en fazla 100 sayfa.");
 }
 for(const photo of output){const img=new Image();img.src=photo.src;await img.decode();const scale=Math.min(1,2000/Math.max(img.width,img.height)),canvas=document.createElement("canvas");canvas.width=Math.round(img.width*scale);canvas.height=Math.round(img.height*scale);canvas.getContext("2d")!.drawImage(img,0,0,canvas.width,canvas.height);photo.src=canvas.toDataURL("image/jpeg",.92);}
 return output;
}
