import {formatTeacherExampleForModel} from './reading-teacher-examples';
export type ReadingExampleBasedPilotExample = {
  taskId:string;
  title:string;
  genre:'story';
  responseFormat:'short-open';
  passageText:string;
  question:string;
  answer:string;
  acceptedAnswers:string[];
  scoringCriteria:string[];
  evidence:string;
};

/**
 * Teacher-reviewable, original worked examples for the five T.O.5.13/b pilot scenarios.
 * Keep these separate from the held-out passages used to evaluate the pilot.
 */
export const readingExampleBasedPilotExamples:readonly ReadingExampleBasedPilotExample[]=[
  {
    taskId:'reviewed-reading:T.O.5.13:b:1',
    title:'Yer–olay ilişkisi',
    genre:'story',
    responseFormat:'short-open',
    passageText:'Yağmurdan sonra okul bahçesindeki kısa yol çamurla kaplandı. Ece topunu almak için bu yola girdi; ayakkabıları çamura batınca yürüyemedi. Taş döşeli yoldan dolaşıp topuna ulaştı.',
    question:'Çamurlu yol, Ece’nin topuna ulaşmasını nasıl etkilemiştir?',
    answer:'Çamurda ilerleyemediği için taş döşeli yoldan dolaşması gerekmiştir.',
    acceptedAnswers:['Ayakkabıları çamura batıp yürüyemediği için başka yoldan gitmiştir.'],
    scoringCriteria:['Yolun çamurlu olmasını Ece’nin ilerleyememesi ve başka yolu kullanmasıyla ilişkilendirme.'],
    evidence:'ayakkabıları çamura batınca yürüyemedi'
  },
  {
    taskId:'reviewed-reading:T.O.5.13:b:2',
    title:'Kahramanın davranışı–sonuç ilişkisi',
    genre:'story',
    responseFormat:'short-open',
    passageText:'Mert masayı pencerenin önüne çok yakın çekti. Pencereyi açınca esen rüzgâr masanın üzerindeki kâğıtları yere savurdu. Mert masayı pencerenin uzağına çekince kâğıtlar yerinde kaldı.',
    question:'Mert’in masayı pencereye çok yakın çekmesi neye yol açmıştır?',
    answer:'Pencere açılınca rüzgâr kâğıtları masadan yere savurmuştur.',
    acceptedAnswers:['Masa pencereye yakın olduğu için rüzgâr kâğıtları yere uçurmuştur.'],
    scoringCriteria:['Mert’in masa yerleştirme davranışını rüzgârın kâğıtlara etkisiyle ilişkilendirme.'],
    evidence:'rüzgâr masanın üzerindeki kâğıtları yere savurdu'
  },
  {
    taskId:'reviewed-reading:T.O.5.13:b:3',
    title:'Bir kahramanın diğerine etkisi',
    genre:'story',
    responseFormat:'short-open',
    passageText:'Lina sınıf kapısının önünde anahtarını düşürdü. Can bunu gördü, anahtarı yerden alıp Lina’ya verdi. Lina anahtarla kapıyı açıp sınıfa girdi.',
    question:'Can’ın davranışı Lina’nın sınıfa girmesini nasıl sağlamıştır?',
    answer:'Can anahtarı Lina’ya verdiği için Lina kapıyı açabilmiştir.',
    acceptedAnswers:['Can’ın verdiği anahtarla Lina kapıyı açıp sınıfa girmiştir.'],
    scoringCriteria:['Can’ın anahtarı vermesini Lina’nın kapıyı açıp sınıfa girebilmesiyle ilişkilendirme.'],
    evidence:'anahtarı yerden alıp Lina’ya verdi'
  },
  {
    taskId:'reviewed-reading:T.O.5.13:b:4',
    title:'Zaman–davranış ilişkisi',
    genre:'story',
    responseFormat:'short-open',
    passageText:'Öğle sıcağında suladığı toprağın akşama kadar kuruduğunu gören Arda, ertesi gün akşam hava serinleyince fidanı suladı. Ertesi sabah toprak nemliydi.',
    question:'Arda neden sulama zamanını akşama değiştirmiştir?',
    answer:'Öğle sıcağında suladığı toprak akşama kadar kuruduğu için akşam serinleyince sulamıştır.',
    acceptedAnswers:['Gündüz toprağın kuruduğunu gördüğü için akşam sulamıştır.'],
    scoringCriteria:['Akşam serinliği ile sulama davranışı veya toprağın nemli kalması arasındaki metinsel bağı açıklama.'],
    evidence:'Öğle sıcağında suladığı toprağın akşama kadar kuruduğunu'
  },
  {
    taskId:'reviewed-reading:T.O.5.13:b:5',
    title:'Olaylar arasındaki ilerletici bağlantı',
    genre:'story',
    responseFormat:'short-open',
    passageText:'Duru eski kutuları biriktirdi. Kutuları kesip boyayarak kitaplık için etiketler yaptı. Etiketleri raflara yapıştırınca kitaplar türlerine göre ayrıldı.',
    question:'Duru’nun kutulardan etiket yapması kitapların ayrılmasına nasıl yardım etmiştir?',
    answer:'Etiketleri raflara yapıştırdığı için kitaplar türlerine göre ayrılabilmiştir.',
    acceptedAnswers:['Kutulardan yaptığı etiketler rafları gösterdi ve kitapları türlerine göre düzenlemeyi sağladı.'],
    scoringCriteria:['Etiket hazırlama ve kullanma olaylarını kitapların türlerine göre ayrılmasıyla ilişkilendirme.'],
    evidence:'Etiketleri raflara yapıştırınca kitaplar türlerine göre ayrıldı'
  }
];

export function readingExampleBasedPilotExample(taskId:string){
  return readingExampleBasedPilotExamples.find(example=>example.taskId===taskId);
}

export function isReadingExampleBasedPilotTask(taskId:string){
  return readingExampleBasedPilotExamples.some(example=>example.taskId===taskId);
}

export function formatReadingExampleBasedPilotExample(taskId:string){
  const approvedTeachingExample=formatTeacherExampleForModel(taskId);
  if(approvedTeachingExample)return approvedTeachingExample;
  const example=readingExampleBasedPilotExample(taskId);
  return example?JSON.stringify(example):'';
}
