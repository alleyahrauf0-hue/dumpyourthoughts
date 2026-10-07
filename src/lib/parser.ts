import { addDays, toISODate, type Category, type DraftTask, type Priority } from "./types";

const WEEKDAYS = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"];

const CATEGORY_WORDS: [Category, RegExp][] = [
  ["Study", /\b(assignment|homework|exam|quiz|study|lecture|class|essay|project|thesis|revise|revision|read|chapter|lab|course|professor|prof|notes|software engineering)\b/i],
  ["Work", /\b(meeting|work|office|client|report|email|slides|presentation|boss|deadline|shift|interview|team)\b/i],
  ["Shopping", /\b(buy|shop|shopping|order|purchase|groceries|grocery|pick up|stationery|milk|store)\b/i],
  ["Health", /\b(gym|doctor|dentist|workout|run|exercise|medicine|pill|yoga|walk|therapy|sleep|water|appointment)\b/i],
  ["Personal", /\b(call|text|mom|dad|sister|brother|friend|birthday|family|visit|clean|laundry|message|meet)\b/i],
];

function detectCategory(s: string): Category {
  for (const [c, re] of CATEGORY_WORDS) if (re.test(s)) return c;
  return "Other";
}

function detectPriority(s: string, category: Category, dueDays: number | null): Priority {
  if (/\b(urgent|asap|important|must|critical|exam|deadline|assignment)\b/i.test(s)) return "High";
  if (/\b(maybe|sometime|eventually|whenever)\b/i.test(s)) return "Low";
  if (category === "Shopping") return "Low";
  if (dueDays !== null && dueDays <= 1 && category !== "Personal") return "High";
  return "Medium";
}

function to24(h: number, m: number, ap?: string) {
  if (ap) {
    ap = ap.toLowerCase();
    if (ap.startsWith("p") && h < 12) h += 12;
    if (ap.startsWith("a") && h === 12) h = 0;
  }
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

export function parseThoughts(text: string, now = new Date()): DraftTask[] {
  const parts = text
    .replace(/\n+/g, ". ")
    .split(/[.;!?]+|,|\band then\b|\balso\b|\band\b(?=\s+(?:i\s+)?(?:have to|need to|must|should|call|buy|finish|go|email|send|book|pay|clean|do|submit|read|study|meet|pick|get|text|visit|prepare|write)\b)/i)
    .map((s) => s.trim())
    .filter((s) => s.length > 2);

  const out: DraftTask[] = [];
  for (const raw of parts) {
    let s = raw;
    let dueDate: Date | null = null;
    let time: string | null = null;

    const tm = s.match(/\b(?:at|by|@)\s*(\d{1,2})(?::(\d{2}))?\s*(am|pm|a\.m\.|p\.m\.)?/i) || s.match(/\b(\d{1,2})(?::(\d{2}))?\s*(am|pm)\b/i);
    if (tm) {
      time = to24(parseInt(tm[1]), tm[2] ? parseInt(tm[2]) : 0, tm[3]);
      s = s.replace(tm[0], " ");
    }
    if (/\btonight\b/i.test(s)) { dueDate = now; time ??= "20:00"; s = s.replace(/\btonight\b/i, " "); }
    if (/\bthis morning\b/i.test(s)) { dueDate = now; time ??= "09:00"; s = s.replace(/\bthis morning\b/i, " "); }
    if (/\bthis evening\b/i.test(s)) { dueDate = now; time ??= "18:00"; s = s.replace(/\bthis evening\b/i, " "); }
    if (/\btoday\b/i.test(s)) { dueDate = now; s = s.replace(/\btoday\b/i, " "); }
    if (/\b(day after tomorrow)\b/i.test(s)) { dueDate = addDays(now, 2); s = s.replace(/\bday after tomorrow\b/i, " "); }
    else if (/\btomorrow\b/i.test(s)) { dueDate = addDays(now, 1); s = s.replace(/\btomorrow\b/i, " "); }
    if (/\bnext week\b/i.test(s)) { dueDate = addDays(now, 7); s = s.replace(/\bnext week\b/i, " "); }
    if (/\bthis weekend|weekend\b/i.test(s)) { dueDate = addDays(now, (6 - now.getDay() + 7) % 7 || 7); s = s.replace(/\b(this )?weekend\b/i, " "); }
    const wd = s.match(new RegExp(`\\b(?:on |this |next )?(${WEEKDAYS.join("|")})\\b`, "i"));
    if (wd) {
      const target = WEEKDAYS.indexOf(wd[1].toLowerCase());
      let diff = (target - now.getDay() + 7) % 7;
      if (diff === 0) diff = 7;
      dueDate = addDays(now, diff);
      s = s.replace(wd[0], " ");
    }

    let title = s
      .replace(/^\s*(i\s+)?(also\s+)?(have to|need to|must|should|gotta|got to|want to|will|have|need)\s+/i, "")
      .replace(/^\s*(i|and|to|then)\s+/i, "")
      .replace(/\b(my)\b/gi, "")
      .replace(/\s+(on|by|at|before)\s*$/i, "")
      .replace(/\s{2,}/g, " ")
      .trim();
    if (!title) continue;
    title = title.charAt(0).toUpperCase() + title.slice(1);

    const category = detectCategory(raw);
    const days = dueDate ? Math.round((new Date(toISODate(dueDate)).getTime() - new Date(toISODate(now)).getTime()) / 86400000) : null;
    out.push({
      title,
      category,
      priority: detectPriority(raw, category, days),
      due_date: dueDate ? toISODate(dueDate) : null,
      due_time: time,
    });
  }
  return out;
}
