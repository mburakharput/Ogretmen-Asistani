import {minuteBody, minuteTemplates, petitionBody, petitionTemplates, type ReadyText} from "./ready-texts";
import type {ToolDocument} from "./tool-model";

export function documentTemplate(doc: ToolDocument): ReadyText | undefined {
  const list = doc.kind === "dilekce" ? petitionTemplates : doc.kind === "tutanak" ? minuteTemplates : [];
  return list.find(t => t.id === doc.fields.templateId);
}

/** Update generated text only while the teacher has not edited it. */
export function refreshDocumentText(doc: ToolDocument, force = false): ToolDocument {
  const template = documentTemplate(doc);
  if (!template) return doc;
  const body = doc.kind === "dilekce"
    ? petitionBody(template, {...doc.fields, school: doc.school, teacher: doc.teacher})
    : minuteBody(template.title, doc.date, doc.fields);
  if (!force && doc.fields.body.trim() && doc.fields.body !== doc.fields.generatedBody) return doc;
  return {...doc, fields: {...doc.fields, body, generatedBody: body}};
}

export function selectDocumentTemplate(doc: ToolDocument, template: ReadyText): ToolDocument {
  const fields = {...doc.fields};
  // Details are local to a type. Do not carry an old incident or request into another type.
  for (const key of Object.keys(fields)) if (/^detail\d+$/.test(key)) delete fields[key];
  for (const key of ["body", "generatedBody", "facts", "statements", "actions", "attachments", "involved", "time", "place"]) if (key in fields || !["time","place"].includes(key)) fields[key] = "";
  if (doc.kind === "tutanak" && doc.teacher?.trim()) {
    const roleLabel = doc.fields.role?.trim() || "Türkçe Öğretmeni";
    fields.signers = `${doc.teacher.trim()} — ${roleLabel}`;
  }
  if (doc.kind === "dilekce" && doc.school?.trim() && !fields.recipient?.trim()) {
    fields.recipient = `${doc.school.trim().toLocaleUpperCase("tr-TR")} MÜDÜRLÜĞÜNE`;
  }
  fields.templateId = template.id;
  fields.subject = template.title;
  for (const field of template.fields) fields[field.key] = "";
  return refreshDocumentText({...doc, title: template.title, fields, students: [], studentId: "", rows: doc.rows.map(row => row.map(() => ""))});
}

export function missingDocumentDetails(doc: ToolDocument): string[] {
  const template = documentTemplate(doc);
  if (!template) return [];
  const unfilled=(value:string|undefined)=>!value?.trim()||/\[[^\]]+\]/.test(value);
  const missing = template.fields.filter(f => f.required !== false && unfilled(doc.fields[f.key])).map(f => f.label);
  if (doc.kind === "tutanak") {
    if (!doc.fields.place?.trim()) missing.push("Olay / tespit yeri");
    if (unfilled(doc.fields.facts)) missing.push(template.sectionLabels?.[0] || "Doğrudan tespitler");
  }
  return missing;
}

export function appendPerson(value: string, name: string): string {
  const entries = value.split("\n").map(s => s.trim()).filter(Boolean);
  if (name.trim() && !entries.includes(name.trim())) entries.push(name.trim());
  return entries.join("\n");
}
