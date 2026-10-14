// Bu dar denemedeki sekiz kişi için ekler açıkça yazılır; tüm Türkçe adlara genellenmez.
const forms={
 'ce-01':['Tolga','Tolga’nın','Dilan’ı'],
 'ce-02':['ninesi','ninesinin','Yağız’ı'],
 'ce-03':['fırıncı','fırıncının','Melis’i'],
 'ce-04':['Onur','Onur’un','Buse’yi'],
 'ce-05':['bahçıvan','bahçıvanın','Selda’yı'],
 'ce-06':['Kerem','Kerem’in','Nalan’ı'],
 'ce-07':['İdil','İdil’in','Baran’ı'],
 'ce-08':['Ela','Ela’nın','Deniz’i']
};
function questionVariations(row,fullAnswer){
 const [actor,possessive,affected]=forms[row.caseId];
 return [
  {id:'behavior-and-effect',label:'Davranış ve etkisi',question:`Metne göre ${actor} ne yapmış ve bu davranışı ${affected} nasıl etkilemiştir?`,answer:fullAnswer,criteria:row.lockedCriteria,maxPoints:10,teacherApproved:false},
  {id:'effect-only',label:'Yalnız etkisi',question:`Metne göre ${possessive} davranışı ${affected} nasıl etkilemiştir?`,answer:row.relation.effect,criteria:[{description:`Metindeki davranışın ${row.relation.affected} üzerindeki etkisini açıklar: ${row.relation.effect}. Davranışı ayrıca yazması şart değildir.`,points:10}],maxPoints:10,teacherApproved:false}
 ];
}
module.exports={questionVariations};
