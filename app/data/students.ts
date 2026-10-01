import "server-only";
import { createClient } from "../../utils/supabase/server";
import { classes } from "./school";

export async function getStudentCounts() {
  const supabase = await createClient();
  const counts = await Promise.all(classes.map(async (item) => {
    const { count, error } = await supabase.from("students")
      .select("id", { count: "exact", head: true }).eq("class_id", item.id);
    return [item.id, error ? null : count ?? 0] as const;
  }));
  const byClass = Object.fromEntries(counts);
  const total = counts.some(([, count]) => count === null)
    ? null : counts.reduce((sum, [, count]) => sum + (count ?? 0), 0);
  return { byClass, total };
}
