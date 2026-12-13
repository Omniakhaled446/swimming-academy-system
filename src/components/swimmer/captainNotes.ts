// The bridge between the Coach Portal and the Swimmer Portal.
// The captain sends a note to a swimmer by NAME, and it shows up in that swimmer's portal.
// TODO: replace localStorage with your API (POST /notes, GET /notes?swimmer=...)

export type CaptainNote = {
  id: string;
  swimmerName: string;
  date: string; // yyyy-mm-dd of the session
  captain: string; // name of the captain who sent it
  text: string;
  progress: "On track" | "Needs practice";
  evaluation?: { breathing: number; kick: number; armStroke: number }; // 0-100
  levelProgress?: number; // 0-100, how far she is toward the next level
  sentAt: number;
};

export const NOTES_EVENT = "captain-notes-changed";
const KEY = "academy-captain-notes-v2";
type Store = Record<string, CaptainNote[]>;

// "  Sondos   Khames " and "sondos khames" are the same name.
// Arabic: أ إ آ -> ا, ى -> ي, ة -> ه, and diacritics are ignored.
export function normalizeName(name: string) {
  return name
    .normalize("NFKD")
    .replace(/[\u064B-\u065F\u0670]/g, "")
    .replace(/[أإآ]/g, "ا")
    .replace(/ى/g, "ي")
    .replace(/ة/g, "ه")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();
}

function read(): Store {
  try {
    return JSON.parse(localStorage.getItem(KEY) || "{}");
  } catch {
    return {};
  }
}

export function getNotesFor(swimmerName: string): CaptainNote[] {
  const key = normalizeName(swimmerName);
  if (!key) return [];
  return (read()[key] ?? []).slice().sort((a, b) => b.sentAt - a.sentAt);
}

// Called by the Coach Portal
export function sendCaptainNote(
  swimmerName: string,
  note: Omit<CaptainNote, "id" | "swimmerName" | "sentAt">
) {
  const key = normalizeName(swimmerName);
  if (!key) throw new Error("Swimmer name is required");
  const store = read();
  const entry: CaptainNote = { ...note, id: `note-${Date.now()}`, swimmerName: swimmerName.trim(), sentAt: Date.now() };
  store[key] = [entry, ...(store[key] ?? [])];
  localStorage.setItem(KEY, JSON.stringify(store));
  window.dispatchEvent(new Event(NOTES_EVENT));
  return entry;
}