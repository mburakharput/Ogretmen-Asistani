import Link from "next/link";
import AccountFileArchive from "../../sinavlar/AccountFileArchive";
export default function Page(){return <main className="mx-auto max-w-6xl space-y-5 p-6"><Link href="/planlama" className="inline-block rounded-xl border bg-white px-4 py-2">← Planlama</Link><AccountFileArchive scope="plan"/></main>;}
