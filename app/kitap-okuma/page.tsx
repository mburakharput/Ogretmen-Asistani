import BelgeMenusu from "../components/BelgeMenusu";
import {classes} from "../data/school";
export default function Page(){return <BelgeMenusu title="Kitap & Okuma" icon="book" description="Kitaplık, okuma kayıtları ve değerlendirme için sınıfınızı seçin." items={classes.map(c=>({title:c.name,description:"Sınıf kitaplığı, öğrenci okumaları ve dönem değerlendirmeleri",href:`/siniflarim/${c.id}/kitaplar`,icon:"book",group:`${c.grade}. sınıflar`}))}/>;}
