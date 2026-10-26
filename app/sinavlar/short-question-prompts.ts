export function shortQuestionPrompt(text:string,kind="standard"):string {
 text=text.replace(/\s*(?:Metindeki veya sözlükteki biçimlerini|Sözcüklerin sözlükteki biçimini) kullanınız\./gu,'');
 if(/dinlediğiniz/iu.test(text))return text;
 if(kind=="word-meanings"&&/anlamlarını\s+yazınız\s*[.:]?\s*$/iu.test(text)&&!/cümle.*kullan|örnek.*ver|neden/iu.test(text))return "Metne göre sözcüklerin anlamlarını yazınız.";
 if(kind==="definition-words"&&/anlam|açıklama/iu.test(text)&&/sözcük|kelime/iu.test(text)&&!/cümle|neden|örnek|açıklayınız|karşılaştır|işaretle/iu.test(text))return /metin/iu.test(text)?"Anlamları verilen sözcükleri metinden bulup yazınız.":"Anlamları verilen sözcükleri yazınız.";
 return text.replace("Metnin konusunu temsil eden üç anahtar sözcük veya söz grubu yazınız. Bunlardan birinin neden anahtar olduğunu açıklayınız.","Metnin üç anahtar sözcüğünü veya söz grubunu yazınız. Birini neden seçtiğinizi açıklayınız.")
 .replace(/(.+?) hakkında bir bilgilendirici yazı oluşturunuz\. Önce girişte tanıtacağınız konuyu, gelişmede işleyeceğiniz iki bilgiyi ve sonuçta vereceğiniz öneriyi planlayınız\. Bu plana uygun 5–6 cümlelik yazınıza başlık koyunuz\./u,"$1 hakkında 5–6 cümlelik bilgilendirici bir yazı yazınız. Önce giriş, iki bilgi ve bir öneri için kısa plan yapınız. Yazınıza başlık koyunuz.");
}
