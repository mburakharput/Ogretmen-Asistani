export async function readImageText(file:File,purpose:"text"|"schedule"="text"){
 if(file.size>12_000_000)throw Error("Görsel en fazla 12 MB olabilir.");
 const url=URL.createObjectURL(file),image=new Image();let src="";
 try{image.src=url;await image.decode();if(image.width*image.height>50_000_000)throw Error("Görsel çok büyük. Yalnız metnin bulunduğu bölümü kırparak yükle.");const scale=Math.min(1,2200/Math.max(image.width,image.height)),canvas=document.createElement("canvas");canvas.width=Math.round(image.width*scale);canvas.height=Math.round(image.height*scale);const context=canvas.getContext("2d");if(!context)throw Error("Görsel hazırlanamadı.");context.fillStyle="white";context.fillRect(0,0,canvas.width,canvas.height);context.drawImage(image,0,0,canvas.width,canvas.height);src=canvas.toDataURL("image/jpeg",.95);}finally{URL.revokeObjectURL(url);}
 let response:Response;
 try {response=await fetch("/api/metin-goruntusu",{method:"POST",headers:{"Content-Type":"application/json"},signal:AbortSignal.timeout(190000),body:JSON.stringify({image:src,purpose})});}
 catch(error){throw Error(error instanceof Error&&/timeout|abort/i.test(error.name)?"Görsel okuma zaman aşımına uğradı. Daha küçük ve net bir görselle yeniden dene.":"Uygulamaya bağlantı kurulamadı. Sayfayı yenileyip yeniden dene.");}
 const data=await response.json();if(!response.ok)throw Error(data.error||"Metin okunamadı.");return {text:data.text as string,note:data.note as string,image:src};
}
