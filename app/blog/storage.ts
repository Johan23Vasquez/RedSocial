export interface BlogEntry {
  id: string;
  author: string;
  title: string;
  content: string;
  emoji: string;
  imageBase64?: string;
  createdAt: string;
}

const KEY = "blog_entries";

export function getEntries(): BlogEntry[] {
  if (typeof window === "undefined") return [];
  try {
    return JSON.parse(localStorage.getItem(KEY) || "[]");
  } catch {
    return [];
  }
}

export function addEntry(entry: Omit<BlogEntry, "id" | "createdAt">): BlogEntry {
  const entries = getEntries();
  const newEntry: BlogEntry = {
    ...entry,
    id: Math.random().toString(36).slice(2),
    createdAt: new Date().toISOString(),
  };
  entries.unshift(newEntry);
  localStorage.setItem(KEY, JSON.stringify(entries));
  return newEntry;
}