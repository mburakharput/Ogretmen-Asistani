export function prioritizeAttendanceSpeakers(agendas: string[], groups: string[][], people: { id: string; role?: string }[]): string[][] {
 const result = groups.map(g => [...g]);
 const priorities = [people.find(p => p.role === "vice_principal")?.id, people.find(p => p.role === "school_counselor")?.id].filter((id): id is string => Boolean(id));
 agendas.forEach((agenda, index) => {
  if (!agenda.toLocaleLowerCase("tr-TR").includes("devamsız")) return;
  const target = result[index];
  for (const id of priorities) {
   if (target.includes(id)) continue;
   if (target.length < 3) { target.push(id); continue; }
   const slot = target.findIndex(p => !priorities.includes(p));
   const donor = result.findIndex((g, i) => i !== index && g.includes(id));
   if (slot >= 0 && donor >= 0) {
    const displaced = target[slot]; target[slot] = id;
    const source = result[donor], position = source.indexOf(id);
    if (source.includes(displaced)) source.splice(position, 1); else source[position] = displaced;
   }
  }
  result[index] = [...priorities.filter(id => target.includes(id)), ...target.filter(id => !priorities.includes(id))];
 });
 return result;
}
