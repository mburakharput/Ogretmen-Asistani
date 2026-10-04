import ReturnLink from "../../components/ReturnLink";
import PageHeader from "../../components/PageHeader";
import EOkulExamGrades from "../EOkulExamGrades";
export default function Page(){return <main className="mx-auto max-w-6xl space-y-6 p-5 md:p-8"><PageHeader title="Hızlı Ders Notu Girişi" icon="transfer" actions={<ReturnLink fallbackHref="/e-okul" className="ui-button ui-button-secondary">← e-Okul Merkezi</ReturnLink>}/><section className="ui-panel"><EOkulExamGrades/></section></main>;}
