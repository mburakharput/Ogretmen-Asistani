import type {Question} from "./model";
export function wordingIssue(text:string){
 if(/Yeni bağlam:|Ürününüz|belirtilen alt beceri/u.test(text))return "Tasarım açıklaması soru yönergesinden çıkarılmalı.";
 if(text.trim().length>240||text.split(/[.!?](?:\s|$)/u).filter(s=>s.trim()).length>2)return "Yönerge tek kısa cümle veya en fazla iki kısa cümle olmalı; materyali ayrı alana taşıyınız.";
 return "";
}
// Only the exact, previously reviewed migration calls this function. Arbitrary teacher questions are never truncated.
export function compactReviewedWording(q:Question):Question{
 const original=q.adaptation!.previousQuestion,code=q.outcome;
 let text=q.text,material="";
 const topic=original.text.match(/^(.+?) (?:konusunda|hakkında)/u)?.[1];
 switch(code){
 case "T.O.5.1":material=text.split(" Hangi kaynağın")[0];text="Güncellik açısından amacınıza uygun kaynağı seçip tarih bilgisiyle gerekçelendiriniz; tarihin tek başına doğruluğu kanıtlayıp kanıtlamadığını açıklayınız.";break;
 case "T.O.5.3":
  if(text.startsWith("Amacınız")){material=text.split(" Kendi amacınıza")[0];text="Amacınıza en uygun okuma tekniğini seçip diğer iki tekniğin neden daha az uygun olduğunu açıklayınız.";}
  else if(text.startsWith("Bilgi metni")){material=text.split(" Her görev için")[0];text="Her görev için göz atarak veya ayrıntılı okumadan uygun olanı seçip gerekçenizi yazınız.";}
  else{material=text.split(" Ece'nin")[0];text="Ece’nin tekniğinin amacına neden uymadığını açıklayıp sayfa sayısını bulmasını sağlayacak bir teknik öneriniz.";}break;
 case "T.O.5.4":material="Öykünün başlığı: "+(original.text.match(/“(.+?)”/u)?.[1]||"");text="Yalnızca başlığa bakarak öyküde neler anlatılabileceğini bir cümleyle tahmin ediniz.";break;
 case "T.O.5.6":text=original.text.includes("nerede")?"Olayın nerede ve ne zaman gerçekleştiğini metinden kanıt göstererek yazınız.":"İlk cümlede doğrudan verilen bilgiyi kendi sözlerinizle yazıp dayandığınız ifadeyi gösteriniz.";break;
 case "T.O.5.7":material=text.split(/\n(?:Grafikte|En çok)/u)[0];text="Grafikte en çok ve en az olan kategorileri ve aralarındaki farkı, sembolün birim değerini kullanarak yazınız.";break;
 case "T.O.5.9":text="Metnin ana düşüncesini veya ana duygusunu metinden kanıtla açıklayınız.";break;
 case "T.O.5.13":text="Öykünün kişi, yer ve zamanını yazıp olayı sorun ve çözümüyle birlikte metinden kanıt göstererek özetleyiniz.";break;
 case "T.O.5.15":text="Metni temsil eden üç anahtar sözcük yazıp birinin neden anahtar olduğunu metinden kanıtla açıklayınız.";break;
 case "T.O.5.16":text="Serim, düğüm ve çözüm bölümlerini belirleyip her birini metindeki ilgili ifadeyi göstererek birer cümleyle özetleyiniz.";break;
 case "T.O.5.17":material=original.text.split("\n\n")[0];text="Şiirin dize ve dörtlük sayısını yazıp bir dizesini örnek göstererek düzyazıdan farklı bir biçim özelliğini açıklayınız.";break;
 case "T.O.5.18":text="Tanımlama ve örneklendirmeye metinden birer örnek gösterip düşünceye katkılarını açıklayınız.";break;
 case "T.O.5.19":material=original.text.match(/“(.+?)”/u)?.[1]||"";text="Cümledeki söz sanatını, bunu gösteren ifadeyi belirterek açıklayınız.";break;
 case "T.O.5.20":{
  material=original.text.match(/“(.+?)”/u)?.[1]||"";
  const pair=original.text.match(/yazınız: (.+?): zıt anlamlısı \/ (.+?): eş anlamlısı/u);
  text=pair?`Cümleyi “${pair[2]}” yerine eş anlamlısını kullanarak yeniden yazınız; “${pair[1]}” yerine zıt anlamlısını kullanınca anlam yönünde ne değiştiğini açıklayınız.`:text;break;
 }
 case "T.Y.5.1":material=`Yazma konusu: ${topic}. Okuyucu: okul arkadaşlarınız. Plan: üç madde. Taslak: dört cümle.`;text="Amacınızı belirterek plan ve taslağınızı yazınız; son sürümde geliştirdiğiniz bir cümleyi önceki ve sonraki biçimiyle gösteriniz.";break;
 case "T.Y.5.3":material=topic?`Yazma konusu: ${topic}. Gelişmede iki bilgi, sonuçta bir öneri kullanınız.`:"Ödünç alınan kitaplar: Öykü 8, Şiir 4, Bilim 6. Yazıda bu verilerden en az ikisini kullanınız.";text="Giriş, gelişme ve sonuç içeren planınızı ve 5–6 cümlelik taslağınızı yazınız; son sürümdeki bir yapısal değişikliği iki sürümde gösteriniz.";break;
 case "T.Y.5.4":text=`${topic} için başlık, iki bilgi cümlesi ve slogan içeren bir afiş hazırlayıp çizdiğiniz görselin mesajla ilişkisini açıklayınız.`;break;
 case "T.Y.5.5":material=original.text.split(". ")[0]+".";text="Verilen durumdan hareketle gözlem veya deneyimlerinizi içeren, başlıklı ve 6–8 cümlelik özgün bir hikâye yazınız.";break;
 case "T.Y.5.6":material=original.text.split("\n")[0];text="Başlangıçtaki ipuçlarına uygun 5–6 cümlelik bir devam yazıp yararlandığınız ipucunu belirtiniz.";break;
 case "T.Y.5.8":material=original.text.match(/yazınız: (.+?)\. Yazınızda “(.+?)”/u)?.slice(1).join("\nGruplar: ")||"";text="Verilen unsurları karttaki gruplara ayırarak her grubun ortak özelliğini açıklayan kısa bir bilgilendirici yazı yazınız.";break;
 case "T.Y.5.13":material=q.text.match(/^Olay kartı: (.+?)\n/u)?.[1]||"";text=`Olayı “${original.text.match(/“(.+?)”/u)?.[1]}” deyimini anlamına uygun kullanarak, gereksiz sözcük tekrarları olmadan kısa bir paragrafla anlatınız.`;break;
 case "T.Y.5.15":text=`Okulun küçük öğrencilerine ${topic?.toLocaleLowerCase("tr-TR")} konusunu anlatan 4–5 cümlelik bir paragraf yazınız; ${original.text.split("kullanınız: ")[1]?.replace(/\.$/u,"")} ifadelerini anlamına uygun kullanınız.`;break;
 case "T.Y.5.16":material=original.text.split("\n").slice(1).join("\n");text="Cümlelerin yazım ve noktalama yanlışlarını düzeltip her değişikliğin kuralını kısaca belirtiniz.";break;
 }
 if(wordingIssue(text))return q;
 const extra=material&&material!==q.sharedPassage?.text?material:"";
 return {...q,text,answer:q.answer.replace(" Ürün, yeni hedef kitleye sunulabilecek açıklıkta olmalı; belirtilen alt beceri üründe doğrudan görülmelidir.",""),sharedPassage:extra?{...q.sharedPassage,id:q.sharedPassage?.id||`material-${q.id}`,text:[q.sharedPassage?.text,extra].filter(Boolean).join("\n\n")}:q.sharedPassage};
}
