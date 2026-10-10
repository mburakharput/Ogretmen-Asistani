"use client";
import { AppDisclosure, DisclosureTitle } from "../components/AppDisclosure";


import { useState } from "react";
import type { Question } from "./model";
import { questionErrors } from "./model";
import catalog from "./meb-turkce-katalog.json";
import {adaptReviewedQuestion} from "./question-task-adaptation";

const PROGRAM = "2026-2027";

const SOURCE =
  "Asistan özgün başlangıç paketi v1; soru biçimleri için MEB örnekleri incelendi. " +
  "Resmî MEB sorusu değildir. " +
  "https://cdn.eba.gov.tr/yardimcikaynaklar/2024/12/ornek1_2_1/turk5.pdf";

const STORIES = [
  {
    title: "Kitap Köşesi",
    person: "Ela",
    friend: "Mert",
    place: "okul kütüphanesi",
    time: "pazartesi öğle arası",
    problem: "rafın devrilmesi",
    solution: "kitapları arkadaşlarıyla yeniden yerleştirmesi",
    text:
      "Pazartesi öğle arasında Ela okul kütüphanesine gitti. " +
      "Mert ile küçük öğrencilere bir kitap köşesi hazırlayacaklardı. " +
      "Kitapları taşırken raf devrildi; bütün kitaplar yere saçıldı. " +
      "Ela önce telaşlandı, sonra arkadaşlarını yardıma çağırdı. " +
      "Birlikte kitapları türlerine göre ayırıp sağlam bir rafa yerleştirdiler. " +
      "Küçük öğrenciler geldiğinde kitap köşesi hazırdı.",
  },
  {
    title: "Uçurtma",
    person: "Eren",
    friend: "Duru",
    place: "mahalle parkı",
    time: "cumartesi sabahı",
    problem: "uçurtmanın ağaca takılması",
    solution: "park görevlisinden yardım istemesi",
    text:
      "Cumartesi sabahı Eren ile Duru mahalle parkına gitti. " +
      "Eren yaptığı uçurtmayı ilk kez uçuracaktı. " +
      "Birden esen rüzgâr uçurtmayı ağaca sürükledi. " +
      "Eren ağaca tırmanmak istedi, Duru bunun tehlikeli olduğunu söyledi. " +
      "İkisi park görevlisinden yardım istedi. " +
      "Görevli uzun bir çubukla uçurtmayı indirdi. " +
      "Çocuklar bu kez ağaçlardan uzak, açık alanda oynamaya başladı.",
  },
  {
    title: "Kaybolan Saksı",
    person: "Zeynep",
    friend: "Ali",
    place: "okul bahçesi",
    time: "çarşamba ders bitimi",
    problem: "saksının yerinde olmaması",
    solution:
      "bahçıvana sorup saksının serada olduğunu öğrenmesi",
    text:
      "Çarşamba ders bitiminde Zeynep ile Ali okul bahçesine çıktı. " +
      "Bir hafta önce diktikleri fidana su vereceklerdi. " +
      "Ancak saksı yerinde değildi. " +
      "Zeynep, fidanın kaybolduğunu düşünerek üzüldü. " +
      "Ali bahçıvana sormayı önerdi. " +
      "Bahçıvan, soğuktan korumak için saksıyı seraya taşıdığını anlattı. " +
      "Çocuklar seraya gidip fidanı suladı ve saksının üzerine sınıflarının adını yazdı.",
  },
];

const INFOS = [
  {
    topic: "Su tasarrufu",
    examples:
      "musluğu gereksiz yere açık bırakmamak, sızıntıları onarmak",
    text:
      "Su tasarrufu, suyu gereksiz yere harcamadan ihtiyacımız kadar kullanmaktır. " +
      "Musluğu gereksiz yere açık bırakmamak ve sızıntıları onarmak buna örnektir. " +
      "Açık bırakılan musluk, kapatılan musluğa göre daha çok su tüketir. " +
      "Küçük alışkanlıklar bir araya geldiğinde büyük bir tasarruf sağlar.",
    keys: "su, tasarruf, alışkanlık",
  },
  {
    topic: "Geri dönüşüm",
    examples: "kâğıdı ve camı uygun kutularda toplamak",
    text:
      "Geri dönüşüm, kullanılmış bazı maddelerin işlenerek yeniden kullanılabilir hâle getirilmesidir. " +
      "Kâğıdı ve camı uygun kutularda toplamak buna örnektir. " +
      "Ayrı toplanan atıklar, karışık atıklara göre daha kolay işlenir. " +
      "Bu çalışma hem ham madde kullanımını azaltır hem çevreyi korumaya yardımcı olur.",
    keys: "geri dönüşüm, atık, çevre",
  },
  {
    topic: "Düzenli okuma",
    examples:
      "her gün bir öykü veya bir bilgilendirici metin okumak",
    text:
      "Düzenli okuma, belirli zamanlarda okumaya devam etme alışkanlığıdır. " +
      "Her gün bir öykü veya bir bilgilendirici metin okumak buna örnektir. " +
      "Düzenli okuyan biri, seyrek okuyana göre daha çok yeni sözcükle karşılaşır. " +
      "Okunan metin üzerine düşünmek de bu alışkanlığın yararını artırır.",
    keys: "okuma, alışkanlık, sözcük",
  },
];

const WORDS = [
  {
    text:
      "Yağmur durunca hava duruldu; rüzgâr artık esmiyordu. " +
      "Ece cılız fidana baktı: İncecik gövdesi güçsüz görünüyordu. " +
      "Toprağı özenle, hiçbir yere zarar vermeden suladı.",
    words: "durulmak, cılız, özenle",
    answer:
      "Durulmak: sakinleşmek. " +
      "Cılız: ince ve güçsüz. " +
      "Özenle: dikkat ederek, titizlikle.",
  },
  {
    text:
      "Can, yırtılan kitabı onardı; kopan sayfaları yeniden yapıştırdı. " +
      "Ardından kıymetli hediyesini dikkatle rafa koydu. " +
      "Kitap onun için çok değerliydi. " +
      "Kardeşi de bu davranışı takdir etti, beğendiğini söyledi.",
    words: "onarmak, kıymetli, takdir etmek",
    answer:
      "Onarmak: bozuk veya zarar görmüş şeyi düzeltmek. " +
      "Kıymetli: değerli. " +
      "Takdir etmek: beğenmek, olumlu değerlendirmek.",
  },
  {
    text:
      "Yolun daraldığı yerde bisikletli temkinli davrandı; " +
      "yavaşlayıp çevresini kontrol etti. " +
      "İleride tenha bir alan vardı, orada kimse görünmüyordu. " +
      "Nihayet köye ulaştı; uzun yolculuk sonunda bitmişti.",
    words: "temkinli, tenha, nihayet",
    answer:
      "Temkinli: dikkatli ve tedbirli. " +
      "Tenha: kalabalık olmayan, az kişinin bulunduğu. " +
      "Nihayet: sonunda.",
  },
];

const POEMS = [
  "Sabah güneşi açar\n" +
    "Çiçekler ışığa bakar\n" +
    "Küçük bir kuş dalından\n" +
    "Yeni bir güne uçar",

  "Yağmur iner usulca\n" +
    "Toprak kokar bahçede\n" +
    "Bir çocuk gülümserken\n" +
    "Damla parlar pencerede",

  "Kitabımı açarım\n" +
    "Yeni yollar bulurum\n" +
    "Her sayfada bir dostla\n" +
    "Sessiz sessiz konuşurum",
];

type Criterion = readonly [string, number];

type Props = {
  existing: Question[];
  disabled: boolean;
  onAdd: (questions: Question[]) => boolean;
};

export function makeGrade5Questions(): Question[] {
  const questions: Question[] = [];

  for (let i = 0; i < 3; i++) {
    const s = STORIES[i];
    const info = INFOS[i];
    const words = WORDS[i];

    const passage = (kind: "story" | "info" | "words") => ({
      id: `asistan-5-v1-${kind}-${i + 1}`,
      text:
        kind === "story"
          ? s.text
          : kind === "info"
            ? info.text
            : words.text,
    });

    const add = (
      code: string,
      text: string,
      answer: string,
      criteria: Criterion[],
      common?: "story" | "info" | "words"
    ) => {
      const points = criteria.reduce(
        (total, [, value]) => total + value,
        0
      );

      questions.push({
        id:
          `asistan-5-v1-${code.replaceAll(".", "-")}` +
          `-${i + 1}`,
        subject: "Türkçe",
        grade: 5,
        program: PROGRAM,
        outcome: code,
        text,
        answer,
        points,
        rubric:
          criteria
            .map(
              ([label, value]) =>
                `${label}: ${value} puan.`
            )
            .join("\n") +
          "\nEş anlamlı ve anlamca doğru ifadeler kabul edilir. " +
          "Açık uçlu yazılarda örnek cevap tek doğru değildir.",
        source: SOURCE,
        approved: false,
        ...(common
          ? { sharedPassage: passage(common) }
          : {}),
      });
    };

    add(
      "T.O.5.1",
      `${info.topic} konusunda güvenilir bilgi edinmek istiyorsunuz. ` +
        "Önünüzde yazar ve tarih bilgisi bulunan bir çocuk ansiklopedisi, " +
        "kaynağı belirsiz bir paylaşım ve bir masal kitabı var. " +
        "Hangi materyali seçersiniz? Amacınıza uygunluğunu ve " +
        "güvenilirliğini iki gerekçeyle açıklayınız.",
      "Çocuk ansiklopedisi seçilir. Bilgi edinme amacına uygundur; " +
        "yazar, tarih ve kaynak bilgisi içeriğin denetlenmesini sağlar. " +
        "Başka bir kaynak önerisi, güvenilirlik gerekçesi varsa kabul edilir.",
      [
        ["Amaca uygun materyal", 4],
        ["Amaca uygunluk gerekçesi", 3],
        ["Güvenilirlik gerekçesi", 3],
      ]
    );

    add(
      "T.O.5.3",
      `${info.topic} ile ilgili bir metinden önemli bilgileri öğrenip ` +
        "daha sonra hatırlamak istiyorsunuz. Kullanacağınız okuma " +
        "yöntemini yazınız. Okumadan önce, okuma sırasında ve " +
        "okumadan sonra ne yapacağınızı kısaca açıklayınız.",
      "Örnek: Not alarak okurum. Önce başlıkları inceleyip amacımı " +
        "belirlerim; okurken temel bilgileri kendi sözcüklerimle " +
        "not ederim; sonunda notları metinle karşılaştırırım. " +
        "Amaca uygun farklı yöntemler kabul edilir.",
      [
        ["Amaca uygun yöntem", 4],
        ["Ön hazırlık", 2],
        ["Yöntemin uygulanması", 2],
        ["Son kontrol", 2],
      ]
    );

    add(
      "T.O.5.4",
      `Henüz okumadığınız bir öykünün başlığı “${s.title}”. ` +
        "Yalnızca başlıktan yararlanarak öyküde neler " +
        "anlatılabileceğine ilişkin bir tahmin yazınız. " +
        "Tahmininizi başlıktaki bir ipucuyla gerekçelendiriniz.",
      `“${s.title}” başlığıyla ilişkili, tutarlı bir olay tahmini ` +
        "ve başlığa dayanan gerekçe kabul edilir. " +
        "Gerçek öyküyü bilmek gerekmez.",
      [
        ["Başlıkla ilişkili tahmin", 6],
        ["İpucuna dayalı gerekçe", 4],
      ]
    );

    add(
      "T.O.5.5",
      "Metindeki kullanımlarından hareketle şu üç sözcük " +
        `veya söz grubunun anlamlarını yazınız: ${words.words}. ` +
        "Her biri 10 puandır.",
      words.answer,
      words.words.split(", ").map(
        (word) =>
          [
            `${word} için bağlama uygun anlam`,
            10,
          ] as const
      ),
      "words"
    );

    add(
      "T.O.5.6",
      "Metne göre olay nerede ve ne zaman gerçekleşmiştir? " +
        "İki bilgiyi ayrı ayrı yazınız.",
      `Yer: ${s.place}. Zaman: ${s.time}.`,
      [
        ["Yer bilgisi", 5],
        ["Zaman bilgisi", 5],
      ],
      "story"
    );

    const graph = [
      {
        title: "Bir haftada ödünç alınan kitaplar",
        rows:
          "Öykü       ■■■■\n" +
          "Şiir          ■■\n" +
          "Bilim       ■■■",
        answer:
          "Öykü. Öykü ile şiir arasındaki fark 4 kitaptır.",
      },
      {
        title: "Kulüp etkinliğine katılım",
        rows:
          "Resim     ■■■\n" +
          "Müzik      ■■■■■\n" +
          "Satranç  ■■",
        answer:
          "Müzik. Müzik ile satranç arasındaki fark 6 öğrencidir.",
      },
      {
        title: "Toplanan atık miktarı",
        rows:
          "Kâğıt      ■■■■■■\n" +
          "Cam         ■■■■\n" +
          "Plastik    ■■■",
        answer:
          "Kâğıt. Kâğıt ile plastik arasındaki fark 6 birimdir.",
      },
    ][i];

    add(
      "T.O.5.7",
      `${graph.title}\nHer ■ iki birimi gösterir.\n` +
        `${graph.rows}\n\n` +
        "Grafikte en çok olan kategori hangisidir? " +
        "En çok ve en az kategori arasındaki fark kaç birimdir?",
      graph.answer,
      [
        ["En çok kategoriyi belirleme", 5],
        ["Görseldeki birim anahtarıyla doğru fark", 5],
      ]
    );

    const grouping = [
      {
        items:
          "cam kavanoz, muz kabuğu, gazete, elma kabuğu",
        groups:
          "geri dönüştürülebilir atık / organik atık",
        answer:
          "Geri dönüştürülebilir: cam kavanoz, gazete. " +
          "Organik: muz kabuğu, elma kabuğu.",
      },
      {
        items: "kedi, çam, serçe, papatya",
        groups: "hayvan / bitki",
        answer:
          "Hayvan: kedi, serçe. Bitki: çam, papatya.",
      },
      {
        items:
          "başkasının sözünü kesmek, söz istemek, " +
          "konuşanı dinlemek, arkadaşını alaya almak",
        groups:
          "iletişimi destekleyen / iletişimi zorlaştıran davranış",
        answer:
          "Destekleyen: söz istemek, konuşanı dinlemek. " +
          "Zorlaştıran: söz kesmek, alaya almak.",
      },
    ][i];

    add(
      "T.O.5.11",
      `Bir metinde şu unsurlar anlatılıyor: ${grouping.items}. ` +
        `Bu unsurları “${grouping.groups}” başlıkları altında ` +
        "sınıflandırınız. Gruplandırma ölçütünüzü açıklayınız.",
      grouping.answer +
        " Ölçüt belirtilen ortak özelliklerdir.",
      [
        ["Dört unsuru doğru sınıflandırma (her biri 2)", 8],
        ["Ortak özellik ölçütünü açıklama", 2],
      ]
    );

    add(
      "T.O.5.13",
      "Öykünün kişi, yer, zaman ve olay unsurlarını yazınız. " +
        "Olayı, karşılaşılan sorun ve çözümüyle birlikte özetleyiniz.",
      `Kişiler: ${s.person}, ${s.friend}. ` +
        `Yer: ${s.place}. Zaman: ${s.time}. ` +
        `Sorun: ${s.problem}. Çözüm: ${s.solution}. ` +
        "Yardımcı kişiler de kabul edilir.",
      [
        ["Kişiler", 5],
        ["Yer", 5],
        ["Zaman", 5],
        ["Sorun ve çözümü içeren olay", 5],
      ],
      "story"
    );

    add(
      "T.O.5.15",
      "Metnin konusunu temsil eden üç anahtar sözcük veya " +
        "söz grubu yazınız. Bunlardan birinin neden " +
        "anahtar olduğunu açıklayınız.",
      `${info.keys}. Konuyu doğrudan temsil eden farklı ` +
        "sözcükler ve metinle ilişkili gerekçeler kabul edilir.",
      [
        ["Konuyu temsil eden üç anahtar ifade (her biri 2)", 6],
        ["Seçim gerekçesi", 4],
      ],
      "info"
    );

    add(
      "T.O.5.16",
      "Öykünün serim, düğüm ve çözüm bölümlerini belirleyiniz. " +
        "Her bölümde anlatılanları kendi sözlerinizle " +
        "birer cümlede yazınız.",
      `Serim: ${s.person} ile ${s.friend}, ${s.place} içinde ` +
        `bir amaçla bulunur. Düğüm: ${s.problem} üzerine ` +
        `yaşanan güçlük. Çözüm: ${s.solution} ve olayın ` +
        "sonuçlanması. Metne uygun bölüm sınırları kabul edilir.",
      [
        ["Serim", 3],
        ["Düğüm", 4],
        ["Çözüm", 3],
      ],
      "story"
    );

    add(
      "T.O.5.17",
      `${POEMS[i]}\n\n` +
        "Bu şiirde kaç dize ve kaç dörtlük vardır? " +
        "Şiirin bir dizesini yazarak düzyazıdan farklı " +
        "bir biçim özelliğini açıklayınız.",
      "4 dize, 1 dörtlük. Metinden herhangi bir dize " +
        "doğru aktarılabilir. Şiir dizeler hâlinde " +
        "düzenlenmiştir; paragraf düzeninden farklıdır.",
      [
        ["Dize sayısı", 3],
        ["Dörtlük sayısı", 3],
        ["Bir dize örneği", 2],
        ["Biçim özelliği", 2],
      ]
    );

    add(
      "T.O.5.18",
      "Metindeki tanımlama ve örneklendirmeye birer örnek " +
        "gösteriniz. İki cümlenin düşünceyi nasıl " +
        "geliştirdiğini açıklayınız.",
      `Tanımlama: İlk cümle, ${info.topic.toLocaleLowerCase("tr")} ` +
        `kavramının ne olduğunu açıklar. Örneklendirme: ` +
        `${info.examples}; kavramı somutlaştırır.`,
      [
        ["Tanımlama cümlesi", 3],
        ["Örneklendirme cümlesi", 3],
        ["Tanımlamanın işlevi", 2],
        ["Örneklendirmenin işlevi", 2],
      ],
      "info"
    );

    const figures = [
      {
        text:
          "Rüzgâr pencereme usulca bir şarkı söyledi.",
        name: "kişileştirme",
        why:
          "Rüzgâra insana ait şarkı söyleme özelliği verilmiştir.",
      },
      {
        text:
          "Çocuk, bir kuş gibi hafif adımlarla koşuyordu.",
        name: "benzetme",
        why:
          "Çocuğun hafif hareketi kuşa benzetilmiştir.",
      },
      {
        text: "Seni beklerken bin yıl geçti sandım.",
        name: "abartma",
        why:
          "Bekleme süresi gerçekte olamayacak kadar büyütülmüştür.",
      },
    ][i];

    add(
      "T.O.5.19",
      `“${figures.text}” cümlesindeki söz sanatını yazınız. ` +
        "Cümledeki ifadeden yararlanarak gerekçenizi açıklayınız.",
      `${figures.name}: ${figures.why}`,
      [
        ["Söz sanatını doğru belirleme", 5],
        ["Cümleye dayalı açıklama", 5],
      ]
    );

    const vocab = [
      {
        text:
          "Ece küçük çantasını aldı ve hızlı adımlarla yürüdü.",
        pairs:
          "küçük: zıt anlamlısı / hızlı: eş anlamlısı",
        answer:
          "Küçük → büyük; hızlı → süratli veya çabuk.",
      },
      {
        text:
          "Yeni görev kolaydı; öğrenciler sevinçle işe başladı.",
        pairs:
          "kolay: zıt anlamlısı / sevinç: eş anlamlısı",
        answer:
          "Kolay → zor; sevinç → mutluluk veya neşe.",
      },
      {
        text:
          "Uzun yolda yaşlı bir yolcuya yardım ettik.",
        pairs:
          "uzun: zıt anlamlısı / yaşlı: eş anlamlısı",
        answer:
          "Uzun → kısa; yaşlı → ihtiyar.",
      },
    ][i];

    add(
      "T.O.5.20",
      `“${vocab.text}”\n` +
        `Şu sözcük ilişkilerini yazınız: ${vocab.pairs}. ` +
        "Eş anlamlı sözcüğü kullanarak metindeki anlamı " +
        "koruyan yeni bir cümle kurunuz.",
      vocab.answer +
        " Yeni cümle verilen anlamı korumalıdır.",
      [
        ["Zıt anlam", 3],
        ["Eş anlam", 3],
        ["Bağlama uygun yeni kullanım", 4],
      ]
    );

    add(
      "T.O.5.22",
      `Bir öğrenci ${info.topic.toLocaleLowerCase("tr")} metnini ` +
        "hızla okuyup önemli bilgileri hatırlayamadığını fark ediyor. " +
        "Okuma sürecindeki bir eksikliği belirleyiniz. " +
        "Bunu gidermek için bir yöntem ve yöntemin işe " +
        "yaradığını nasıl kontrol edeceğini yazınız.",
      "Örnek: Amaç belirlemeden ve not almadan okumuştur. " +
        "Önemli bilgileri not ederek yeniden okuyabilir. " +
        "Metni kapatıp notlarıyla özetleyerek, sonra metinle " +
        "karşılaştırarak öğrenmesini kontrol edebilir.",
      [
        ["Okuma sürecindeki eksikliği belirleme", 3],
        ["Uygulanabilir iyileştirme", 4],
        ["Sonucu değerlendirme", 3],
      ]
    );

    add(
      "T.Y.5.1",
      `${info.topic} hakkında kısa bir yazı hazırlayınız. ` +
        "Önce amacınızı ve okuyucunuzu belirtiniz; üç maddelik " +
        "plan yapınız. Ardından dört cümlelik taslak yazınız. " +
        "Son olarak taslakta geliştirdiğiniz bir cümleyi " +
        "eski ve yeni biçimiyle gösteriniz.",
      "Amaca ve okuyucuya uygun plan, planı izleyen bir " +
        "taslak ve gerekçeli bir düzeltme beklenir. " +
        "Konuya uygun farklı metinler kabul edilir.",
      [
        ["Amaç ve okuyucu", 4],
        ["Yazı planı", 5],
        ["Planı izleyen taslak", 7],
        ["Görünür düzeltme", 4],
      ]
    );

    const methods = [
      {
        method: "betimleme",
        task:
          "Bir okul bahçesini renk, ses ve görünüş ayrıntılarıyla " +
          "okuyucunun zihninde canlandırınız.",
        expectation:
          "Bahçeyi canlandıran somut duyu ayrıntıları",
      },
      {
        method: "açıklama",
        task:
          "Sınıfta kitap ödünç alma işleminin nasıl yapılacağını açıklayınız.",
        expectation:
          "İşlemi anlaşılır bir sıra ve yeterli bilgiyle açıklama",
      },
      {
        method: "öyküleme",
        task:
          "Bir arkadaşınıza yardım ettiğiniz bir olayı " +
          "başlangıç, gelişme ve sonuç sırasıyla anlatınız.",
        expectation:
          "Kişi ve eylemlerle ilerleyen tutarlı olay sırası",
      },
    ][i];

    add(
      "T.Y.5.2",
      `${methods.task} ${methods.method} yöntemini kullanarak ` +
        "5–6 cümle yazınız. Sonuna bu yöntemi seçme " +
        "nedeninizi bir cümleyle ekleyiniz.",
      `${methods.expectation} beklenir. Yöntemin yazının ` +
        "amacına uygunluğu açıklanmalıdır. Tek bir doğru metin yoktur.",
      [
        ["İstenen yöntemi kullanma", 8],
        ["Yönteme uygun içerik", 6],
        ["Tutarlı düzen", 3],
        ["Yöntem seçimini gerekçelendirme", 3],
      ]
    );

    add(
      "T.Y.5.3",
      `${info.topic} hakkında bir bilgilendirici yazı oluşturunuz. ` +
        "Önce girişte tanıtacağınız konuyu, gelişmede işleyeceğiniz " +
        "iki bilgiyi ve sonuçta vereceğiniz öneriyi planlayınız. " +
        "Bu plana uygun 5–6 cümlelik yazınıza başlık koyunuz.",
      "Konuya uygun başlık, içerik seçimini gösteren plan ve " +
        "giriş-gelişme-sonuç düzenindeki bilgilendirici yazı kabul edilir.",
      [
        ["Başlık ve konu seçimi", 3],
        ["İçerik planı", 5],
        ["Giriş-gelişme-sonuç yapısı", 6],
        ["Seçilen bilgileri geliştirme", 6],
      ]
    );

    add(
      "T.Y.5.4",
      `${info.topic} konusunda bir afiş tasarlayınız. ` +
        "Afişte bir başlık, iki kısa bilgilendirici cümle ve " +
        "bir slogan kullanınız. Mesajı destekleyen bir görsel " +
        "çiziniz; görselin yazıyla nasıl ilişkili olduğunu " +
        "bir cümleyle açıklayınız.",
      "Başlık, iki bilgilendirici cümle, slogan ve yazılı " +
        "mesajla ilişkili öğrencinin kendi görseli beklenir. " +
        "Sanatsal çizim becerisi değil, yazı-görsel ilişkisi değerlendirilir.",
      [
        ["Başlık ve slogan", 4],
        ["Bilgilendirici yazı", 6],
        ["Yazıyla anlam ilişkisi olan görsel", 6],
        ["Yazı-görsel ilişkisini açıklama", 4],
      ]
    );

    const creative = [
      "Bir sabah çantanızın konuşmaya başladığını",
      "Mahallenizdeki bir ağacın size geçmişini anlattığını",
      "Gelecekte açılacak bir okulda bir gün geçirdiğinizi",
    ][i];

    add(
      "T.Y.5.5",
      `${creative} hayal ediniz. Gözlem veya deneyimlerinizden ` +
        "de yararlanarak 6–8 cümlelik özgün bir hikâye yazınız. " +
        "Hikâyenize başlık koyunuz.",
      "Verilen başlangıçtan hareketle hayal gücünü kullanan, " +
        "gözlem/deneyim ayrıntıları içeren ve tutarlı ilerleyen " +
        "özgün bir hikâye beklenir. Sabit cevap yoktur.",
      [
        ["Özgün hayal unsurları", 8],
        ["Gözlem veya deneyim ayrıntıları", 4],
        ["Tutarlı olay akışı", 5],
        ["Başlık ve tamamlanan metin", 3],
      ]
    );

    const beginnings = [
      "Ela, kitap köşesine geldiğinde rafta küçük bir zarf gördü. " +
        "Zarfın üzerinde sınıfının adı yazıyordu.",
      "Eren uçurtmanın ipinde bağlı bir not gördü. " +
        "Notta parkın girişindeki saate dikkat etmesi yazıyordu.",
      "Zeynep seraya girdiğinde fidanının yanında yeni bir saksı gördü. " +
        "Saksının üzerinde bir soru vardı.",
    ][i];

    add(
      "T.Y.5.6",
      `${beginnings}\n` +
        "Bu başlangıçtaki ipuçlarından hareketle olayın nasıl " +
        "sürebileceğini tahmin ediniz. Tahmininizi geliştiren " +
        "5–6 cümlelik bir devam yazınız. Sonuna kullandığınız " +
        "ipucunu belirtiniz.",
      "Başlangıçtaki kişi, yer ve nesnelerle çelişmeyen bir " +
        "tahmine dayalı devam ve açıkça belirtilen ipucu " +
        "beklenir. Farklı sonuçlar kabul edilir.",
      [
        ["İpucuna dayalı tahmin", 6],
        ["Tahmini geliştiren devam", 7],
        ["Başlangıçla tutarlılık", 4],
        ["İpucunu belirtme", 3],
      ]
    );

    add(
      "T.Y.5.8",
      "Şu unsurları kullanarak kısa bir bilgilendirici yazı " +
        `yazınız: ${grouping.items}. Yazınızda ` +
        `“${grouping.groups}” sınıflandırmasını kullanınız. ` +
        "Her grubun ortak özelliğini birer cümleyle açıklayınız.",
      grouping.answer +
        " Sınıflandırmayı gösteren düzenli bir yazı ve " +
        "ortak özellik açıklaması beklenir.",
      [
        ["Unsurları doğru gruplandırarak yazma", 6],
        ["İki grubun ortak özelliğini açıklama", 4],
      ]
    );

    const idioms = [
      {
        phrase: "el ele vermek",
        meaning: "yardımlaşmak",
        topic: "bir sınıf etkinliği",
      },
      {
        phrase: "göz kulak olmak",
        meaning: "korumak, ilgilenmek",
        topic: "bir canlıya yardım",
      },
      {
        phrase: "kulak vermek",
        meaning: "dikkatle dinlemek",
        topic: "bir arkadaşını dinlemek",
      },
    ][i];

    add(
      "T.Y.5.13",
      `${idioms.topic} konusunda kısa bir paragraf yazınız. ` +
        `“${idioms.phrase}” deyimini anlamına uygun kullanınız. ` +
        "Aynı sözcüğü gereksiz yere tekrarlamadan anlatımınızı " +
        "farklı sözcüklerle zenginleştiriniz.",
      `“${idioms.phrase}” deyimi “${idioms.meaning}” anlamında ` +
        "kullanılmalıdır. Konuya uygun ve sözcük çeşitliliği " +
        "bulunan farklı paragraflar kabul edilir.",
      [
        ["Deyimi anlamına uygun kullanma", 5],
        ["Konuya uygun bağlam", 3],
        ["Sözcük çeşitliliği", 2],
      ]
    );

    const connectors = [
      "ama, çünkü, bu nedenle",
      "önce, sonra, sonunda",
      "örneğin, ayrıca, ancak",
    ][i];

    add(
      "T.Y.5.15",
      `${info.topic} konusunda 4–5 cümlelik bir paragraf yazınız. ` +
        "Şu bağlantı ifadelerini anlam ilişkilerine uygun " +
        `kullanınız: ${connectors}.`,
      `${connectors} ifadeleri işlevlerine uygun olmalı; ` +
        "cümleler arasında tutarlı bağlantı kurulmalıdır. " +
        "Tek doğru paragraf yoktur.",
      [
        ["Üç bağlantı ifadesini anlamına uygun kullanma (her biri 3)", 9],
        ["Paragrafın bütünlüğü", 1],
      ]
    );

    const spelling = [
      {
        text: "ela ankaraya gitti\nali de gelecek mi",
        answer:
          "Ela Ankara'ya gitti.\nAli de gelecek mi?",
      },
      {
        text: "eren izmirden geldi\nduru da burada mı",
        answer:
          "Eren İzmir'den geldi.\nDuru da burada mı?",
      },
      {
        text: "zeynep bursaya gidiyor\nali de gidiyor mu",
        answer:
          "Zeynep Bursa'ya gidiyor.\nAli de gidiyor mu?",
      },
    ][i];

    add(
      "T.Y.5.16",
      "Aşağıdaki iki cümleyi büyük harf, özel ada gelen ek " +
        "ve cümle sonu işaretlerine dikkat ederek yeniden yazınız:\n" +
        spelling.text,
      spelling.answer,
      [
        ["İki kişi adının büyük harfi (her biri 1)", 2],
        ["Şehir adının büyük harfi", 2],
        ["Özel ada gelen ekte kesme", 2],
        ["İlk cümlenin sonuna nokta", 2],
        ["İkinci cümlenin sonuna soru işareti", 2],
      ]
    );

    add(
      "T.Y.5.17",
      `Bir öğrenci ${info.topic} konusunda yazdığı taslağında ` +
        "aynı bilgiyi birkaç kez tekrarlamış ve yazısını " +
        "sonuç cümlesi olmadan bitirmiştir. Bu taslağın içerik " +
        "ve düzen bakımından iki eksikliğini belirtiniz. " +
        "Her eksiklik için bir düzeltme öneriniz. " +
        "Gelecek yazısında aynı sorunları önlemek için " +
        "kullanabileceği bir kontrol listesi maddesi yazınız.",
      "Eksikler: Gereksiz bilgi tekrarları ve sonuç bölümünün " +
        "yokluğu. Tekrarları birleştirme/çıkarma ve ana düşünceyi " +
        "toparlayan sonuç ekleme önerilebilir. Kontrol maddesi: " +
        "Tekrar var mı? Yazımın sonucu tamamlanmış mı?",
      [
        ["İki eksikliği belirleme (her biri 3)", 6],
        ["İki uygulanabilir düzeltme (her biri 5)", 10],
        ["Sonraki yazıya yönelik kontrol maddesi", 4],
      ]
    );
  }

  return questions;
}

export default function Grade5BankSeed({
  existing,
  disabled,
  onAdd,
}: Props) {
  const [message, setMessage] = useState("");

  const existingIds = new Set(existing.map((q) => q.id));

  const incoming = makeGrade5Questions().flatMap(q=>{
    const adapted=adaptReviewedQuestion(q,"2026-10-10T00:00:00Z");
    return adapted?[adapted]:[];
  }).filter(
    (q) => !existingIds.has(q.id)
  );

  function add() {
    if (disabled) return;

    const normalize = (value: string) =>
      value
        .replace(/[–—]/g, "-")
        .replaceAll(" ", "");

    const allowed = new Set(
      catalog.outcomes
        .filter((outcome) => outcome.grade === 5)
        .map((outcome) => outcome.code)
    );

    if (
      normalize(catalog.year) !== PROGRAM ||
      incoming.some(
        (q) =>
          !allowed.has(q.outcome) ||
          questionErrors(q).length > 0
      )
    ) {
      setMessage(
        "Paket ile kazanım kataloğu uyuşmuyor. " +
          "Katalog yılı ve kodlarını kontrol et."
      );
      return;
    }

    if (!incoming.length) {
      setMessage(
        "Bu paket zaten havuzda. Düzenlediğin sorular korunuyor."
      );
      return;
    }

    if (onAdd(incoming)) {
      setMessage(
        `${incoming.length} soru eklendi. ` +
          "Cevap ve puanlama hazır; ön izlemede seçebilirsin. " +
          "Sorular inceleme bekliyor."
      );
    } else {
      setMessage(
        "Sorular kaydedilemedi. Mevcut havuz korunuyor."
      );
    }
  }

  return (
    <section className="rounded-2xl border border-emerald-200 bg-emerald-50 p-5">
      <h2 className="text-lg font-bold text-emerald-950">
        📚 5. sınıf başlangıç soru paketi
      </h2>

      <p className="mt-2 text-sm leading-6 text-slate-700">
        Güncel alt beceri ve kurgu kataloğuna uyarlanmış başlangıç soruları.
        Cevap anahtarı, puanlama ve ortak metin bağlantıları birlikte düzenlendi;
        sorular öğretmen onayı bekler. Süreç görevleri normal yazılıya eklenmez.
        Paket yeniden eklenirse aynı sorular çoğaltılmaz;
        düzenlemelerin korunur.
      </p>

      <button
        type="button"
        disabled={disabled}
        onClick={add}
        className="mt-4 rounded-xl bg-emerald-700 px-5 py-3 font-bold text-white hover:bg-emerald-800 disabled:opacity-50"
      >
        {incoming.length
          ? `${incoming.length} yeni soruyu havuza ekle`
          : "Paket havuzda"}
      </button>

      {message && (
        <p
          role="status"
          className="mt-3 rounded-xl bg-white p-3 text-sm text-emerald-950"
        >
          {message}
        </p>
      )}

      <AppDisclosure className="mt-4 text-sm text-slate-700">
        <DisclosureTitle className="cursor-pointer font-semibold">
          T.O.5.2 — akıcı okuma görevleri
        </DisclosureTitle>

        <p className="mt-2">
          Bu kazanım sesli okuma performansıyla değerlendirilir;
          normal yazılı soru listesine eklenmez.
          Her metin için öğrencinin sözcükleri doğru okuması
          (4), uygun hız ve akıcılık (3), noktalama ve anlamı
          yansıtan vurgu (3) olmak üzere 10 puanlık gözlem
          yapılabilir.
        </p>

        {STORIES.map((story) => (
          <p key={story.title} className="mt-2">
            <strong>{story.title}:</strong> {story.text}
          </p>
        ))}
      </AppDisclosure>
    </section>
  );
}
