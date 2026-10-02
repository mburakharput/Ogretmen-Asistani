"use client";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import TransferPanel from "./TransferPanel";

export default function EOkulTransferPage() {
  const {classId} = useParams<{classId: string}>();
  const [section, setSection] = useState<"library" | "reading">("library");
  useEffect(() => {setSection(new URLSearchParams(window.location.search).get("bolum") === "reading" ? "reading" : "library");}, []);
  return <TransferPanel key={classId + section} classId={classId} initialType={section} />;
}
