export function scoreBoxResult(result:unknown,maximum:number):number|null{
 if(!result||typeof result!=="object"||!Number.isFinite(maximum)||maximum<0||maximum>100)return null;
 const value=result as {status?:unknown;score?:unknown};
 if(value.status!=="clear"||typeof value.score!=="number"||!Number.isFinite(value.score)||value.score<0||value.score>maximum||Math.abs(value.score*100-Math.round(value.score*100))>0.00001)return null;
 return value.score;
}
