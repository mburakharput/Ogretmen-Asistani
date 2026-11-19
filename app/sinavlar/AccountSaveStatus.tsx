"use client";
type Props={ready:boolean;locked:boolean;pending:boolean;saving:boolean;online:boolean;legacy:unknown;fault:string;lastSavedAt:string|null;message:string;importLegacy:()=>void;download:()=>void;retry:()=>void;reload:()=>Promise<void>;mergeConflict:()=>Promise<void>;backupBothAndSaveLocal:()=>Promise<void>};
export default function AccountSaveStatus(account:Props){
 const warning=account.pending||account.locked||!account.online||account.fault!=="none";
 const title=account.fault==="local"?"Son değişiklik kaydedilemedi":account.legacy?"Eski kayıtlar aktarılmayı bekliyor":account.fault==="conflict"?"Başka cihazda değişiklik var":account.fault==="auth"?"Hesabına yeniden giriş yap":!account.online?account.pending?"İnternet yok · buluta aktarılmayı bekliyor":"İnternet bağlantısı yok":account.saving?"Yerelde kaydedildi · buluta aktarılıyor…":account.pending?"Yerelde kaydedildi · buluta aktarılmayı bekliyor":account.fault!=="none"?"Hesap bağlantısı tamamlanamadı":!account.ready?"Hesap kayıtları açılıyor…":"Hesap kayıtları güncel";
 const help=account.pending?"Bekleyen kopya bu tarayıcıda korunuyor. Hesabına kaydedildi bildirimi gelene kadar tarayıcı verilerini silme. İstersen koruma kopyasını indir.":account.fault==="local"?"Açık formdaki değişiklikleri koru; kaydetme tamamlanmadı. Hata açıklamasını kontrol edip yeniden kaydet.":!account.online?"Bu cihazdaki son açılan kayıtları görüyorsun. Başka cihazdaki değişiklikleri görmek için yeniden bağlan.":"Bu gösterge kaydet düğmesine bastığın sınav kayıtlarını izler. Açık formdaki düzenlemeler için ilgili Kaydet düğmesini kullan. Dosya arşivi yüklemeleri kendi ekranında doğrulanır.";
 const date=account.lastSavedAt?new Date(account.lastSavedAt):null;
 const button="rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 disabled:opacity-40";
 return <section aria-label="Hesap kayıt durumu" className={`rounded-2xl border p-4 text-sm ${warning?"border-amber-300 bg-amber-50 text-amber-950":"border-emerald-200 bg-emerald-50 text-emerald-950"}`}>
  <div role="status" aria-live="polite"><p className="font-bold">{title}</p><p className="mt-1">{account.message}</p></div>
  <p className="mt-2">{help}</p>
  {date&&!Number.isNaN(date.getTime())&&<p className="mt-2 text-xs">Son bulut kaydı: {date.toLocaleString("tr-TR")}</p>}
  <div className="mt-3 flex flex-wrap gap-2">
   {!!account.legacy&&<button type="button" className={button} disabled={!account.online||account.saving} onClick={account.importLegacy}>Mevcut kayıtlarımı hesabıma aktar</button>}
   <button type="button" className={button} onClick={account.download} disabled={!account.ready}>Koruma kopyasını indir</button>
   <button type="button" className={button} onClick={account.retry} disabled={account.saving||(!account.legacy&&account.fault==="conflict")}>Bağlantıyı yeniden dene</button>
   {account.fault==="conflict"&&account.pending&&<button type="button" className={button} onClick={()=>void account.mergeConflict()} disabled={!account.online||account.saving}>Kayıtları güvenle birleştir</button>}
   {account.fault==="conflict"&&account.pending&&<button type="button" className={button} onClick={()=>void account.backupBothAndSaveLocal()} disabled={!account.online||account.saving}>İki tarafı yedekle ve yerel kayıtları buluta aktar</button>}
   {account.locked&&!account.legacy&&account.ready&&account.fault!=="auth"&&<button type="button" className={button} onClick={()=>void account.reload()} disabled={!account.online||account.saving}>Güncel hesap kayıtlarını aç</button>}
   {account.fault==="auth"&&<a className={button} href="/giris">Giriş sayfasını aç</a>}
  </div>
 </section>;
}
