export function studentName(name:string){return name.toLocaleLowerCase('tr-TR').replace(/(^|[\s'-])([\p{L}])/gu,(_,start:string,letter:string)=>start+letter.toLocaleUpperCase('tr-TR'));}
export function studentReference(name:string,no:string,className=''){return `${className?className+' sınıfından ':''}${no} okul numaralı ${studentName(name)} adlı öğrenci`;}
