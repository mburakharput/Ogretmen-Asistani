"use client";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import TransferPanel from "./TransferPanel";
import Link from "next/link";

export default function EOkulTransferPage() {
  const {classId} = useParams<{classId: string}>();
  const [section, setSection] = useState<"library" | "reading">("library");
  useEffect(() => {setSection(new URLSearchParams(window.location.search).get("bolum") === "reading" ? "reading" : "library");}, []);
  return <><div className="mx-auto max-w-6xl px-5 pt-5"><Link href={`/e-okul/esitle?sinif=${encodeURIComponent(classId)}`} className="ui-button ui-button-secondary">← e-Okul’dan kitaplık ve okuma kayıtlarını al</Link></div><TransferPanel key={classId + section} classId={classId} initialType={section} /></>;
}
