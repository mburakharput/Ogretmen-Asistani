import Link from "next/link";
import AccountFileArchive from "../../sinavlar/AccountFileArchive";
export default function Page(){return <main className="mx-auto max-w-6xl space-y-5 p-6"><Link href="/evraklar" className="inline-block rounded-xl border bg-white px-4 py-2">← Evrak Merkezi</Link><AccountFileArchive scope="document"/></main>;}
