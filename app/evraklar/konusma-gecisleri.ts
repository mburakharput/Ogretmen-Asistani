export function connectSpeeches(
  agenda: string,
  speeches: string[]
): string[] {
  const topic = agenda.toLocaleLowerCase("tr-TR");

  let transitions = [
    "Bu görüşü tamamlayarak",
    "Ayrıca",
  ];

  if (/destek|ihtiyaç|akademik|devam/.test(topic)) {
    transitions = [
      "Bu ihtiyaçlar doğrultusunda",
      "Bununla birlikte",
    ];
  } else if (/okuma|beceri|etkinlik|materyal|teknoloji/.test(topic)) {
    transitions = [
      "Bu çalışmaları desteklemek üzere",
      "Ayrıca",
    ];
  } else if (/iletişim|davranış|veli|rehberlik|iş birliği/.test(topic)) {
    transitions = [
      "Bu yaklaşımı tamamlayarak",
      "Bu süreçte ayrıca",
    ];
  } else if (/ölçme|değerlendirme|program|plan/.test(topic)) {
    transitions = [
      "Bu çerçevede",
      "Bunun yanında",
    ];
  }

  return speeches.map((speech, index) =>
    index === 0
      ? speech
      : `${transitions[(index - 1) % transitions.length]} ${speech}`
  );
}