export function distributeSpeakers(
  agendas: string[],
  participantIds: string[],
  chairId: string
): string[][] {
  const people = [...new Set(participantIds)];

  if (!agendas.length || !people.length) return [];
  if (people.length > agendas.length * 3) {
    throw new Error(
      "Herkesin konuşması için gündem sayısı yetersiz. Gündem ekleyin."
    );
  }

  function shuffle<T>(values: T[]): T[] {
    const result = [...values];
    for (let i = result.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [result[i], result[j]] = [result[j], result[i]];
    }
    return result;
  }

  const groups: string[][] = agendas.map(() => []);
  const chair = people.includes(chairId) ? chairId : people[0];

  // Önce her katılımcıya en az bir konuşma ver.
  shuffle(people).forEach((id, index) => {
    groups[index % groups.length].push(id);
  });

  // Başkana mümkün olan gündemlerde ek konuşma ver.
  for (const group of groups) {
    if (group.length < 3 && !group.includes(chair)) {
      group.push(chair);
    }
  }

  // Gündemleri, katılımcı sayısı uygunsa 2–3 kişiye tamamla.
  for (const group of groups) {
    const target = Math.min(
      people.length,
      Math.random() < 0.5 ? 2 : 3
    );

    const candidates = shuffle(
      people.filter((id) => !group.includes(id))
    );

    while (group.length < target && candidates.length) {
      group.push(candidates.pop()!);
    }

    // Başkan konuşuyorsa önce onun adı gelsin.
    if (group.includes(chair)) {
      group.splice(group.indexOf(chair), 1);
      group.unshift(chair);
    }
  }

  return groups;
}