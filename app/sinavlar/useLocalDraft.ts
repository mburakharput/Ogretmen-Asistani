"use client";
/** Taslaklar yalnız açık formun belleğinde tutulur. Onaylı çıkıştan sonra geri yüklenmez. */
export default function useLocalDraft(_name:string,_value:unknown,_restore:(value:unknown)=>void,_enabled=true,_resetToken=0){
 return {ready:true,status:""};
}
