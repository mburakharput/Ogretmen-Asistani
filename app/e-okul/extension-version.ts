export function compatibleExtensionVersion(value:string){
 const match=/^(\d+)\.(\d+)\.(\d+)$/.exec(value);
 if(!match)return false;
 const parts=match.slice(1).map(Number),minimum=[2,12,6];
 for(let i=0;i<3;i++){if(parts[i]>minimum[i])return true;if(parts[i]<minimum[i])return false;}
 return true;
}
