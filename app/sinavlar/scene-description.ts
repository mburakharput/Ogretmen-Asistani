export function sceneDescription(raw:unknown):string {
 if(typeof raw!=="string")throw new Error("Görsel betimi alınamadı.");
 const cleaned=raw.replace(/<think>[\s\S]*?<\/think>/gi,"").trim();
 const parsed=JSON.parse(cleaned);const scene=parsed?.scene;
 if(typeof scene!=="string"||!scene.trim()||scene.length>1200||/\b(?:the user wants|i need to|i must|let me think|as an ai|my reasoning|the prompt asks)\b/i.test(scene))throw new Error("Model sahne yerine açıklama döndürdü.");
 return scene.trim();
}
