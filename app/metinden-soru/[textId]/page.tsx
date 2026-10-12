import ReadingQuestionPage from "../../sinavlar/ReadingQuestionPage";
export default async function Page({params}:{params:Promise<{textId:string}>}){
 const {textId}=await params;
 return <ReadingQuestionPage textId={textId}/>;
}
