import ReturnLink from "../../components/ReturnLink";
import PageHeader from "../../components/PageHeader";
import SectionMenu from "../../components/SectionMenu";
import {teacher,getClassById} from "../../data/school";

export default function Page(){
 const classId=teacher.guidanceClassId;
 const label=getClassById(classId)?.name ?? classId;
 return <main className="mx-auto max-w-6xl space-y-6 p-5 md:p-8">
  <PageHeader title="Sınıf Yönetimi" icon="guidance" meta={`Rehberlik sınıfım · ${label}`} description="Rehberlik sınıfının öğrenci ve sınıf işlemlerine ulaş." actions={<ReturnLink fallbackHref="/rehberlik" className="ui-button ui-button-secondary">← Rehberlik & Sınıf Yönetimi</ReturnLink>}/>
  <SectionMenu label="Sınıf Yönetimi alt menüsü" groups={[{items:[
    {id:"class",title:"Sınıf işlemleri ve öğrenciler",description:`${label} sınıfının öğrenci listesi ve sınıfa ait işlem menüsü.`,href:`/siniflarim/${classId}`,icon:"classes"},
    {id:"books",title:"Kitap & Okuma",description:"Sınıf kitaplığı ve öğrencilerin okuma kayıtları.",href:`/siniflarim/${classId}/kitaplar`,icon:"book"},
    {id:"eokul",title:"e-Okul işlemleri",description:"Rehberlik sınıfının e-Okul işlem menüsü.",href:"/e-okul",icon:"transfer"},
  ]}]}/>
 </main>;
}
