import ReturnLink from "../../components/ReturnLink";
import BelgeMenusu from "../../components/BelgeMenusu";

export default function Page(){return <>
 <div className="px-5 pt-5 md:px-8"><ReturnLink fallbackHref="/rehberlik" className="ui-button ui-button-secondary">← Rehberlik & Sınıf Yönetimi</ReturnLink></div>
 <BelgeMenusu title="Rehberlik Dosyası" description="Rehberlik planlarını ve faaliyet raporlarını bu bölümden takip et." items={[
  {title:"Aylık rehberlik faaliyet raporu",description:"Aya göre faaliyet raporu hazırlama alanı."},
  {title:"Kayıtlı rehberlik raporları",description:"Hesabına kaydedilmiş raporların listesi."},
  {title:"Yıllık rehberlik planı",description:"Aylık faaliyet raporlarında kullanılacak rehberlik planı."},
 ]}/>
 </>;}
