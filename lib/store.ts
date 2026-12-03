import 'server-only';
import { promises as fs } from 'fs';
import path from 'path';
import { createClient, SupabaseClient } from '@supabase/supabase-js';

export type House = {
  id: string;
  ownerName: string;
  ownerKeyHash: string;
  startDay: number;
  openedDays: number[];
  createdAt: string;
};

export type Note = {
  id: string;
  houseId: string;
  day: number;
  questionIdx: number;
  body: string;
  authorName: string | null;
  createdAt: string;
};

export interface Store {
  createHouse(h: Omit<House, 'openedDays' | 'createdAt'>): Promise<House>;
  getHouse(id: string): Promise<House | null>;
  setOpenedDays(id: string, days: number[]): Promise<void>;
  addNote(n: Omit<Note, 'id' | 'createdAt'>): Promise<Note>;
  noteCounts(houseId: string): Promise<Record<number, number>>;
  notesForDay(houseId: string, day: number): Promise<Note[]>;
  allNotes(houseId: string): Promise<Note[]>;
}

/* ---------- 로컬 개발용: .data/db.json ---------- */

type Db = { houses: House[]; notes: Note[] };
const DB_FILE = path.join(process.cwd(), '.data', 'db.json');
let lock: Promise<unknown> = Promise.resolve();

async function readDb(): Promise<Db> {
  try { return JSON.parse(await fs.readFile(DB_FILE, 'utf8')); }
  catch { return { houses: [], notes: [] }; }
}
async function writeDb(db: Db) {
  await fs.mkdir(path.dirname(DB_FILE), { recursive: true });
  await fs.writeFile(DB_FILE, JSON.stringify(db, null, 2));
}
function withDb<T>(fn: (db: Db) => T | Promise<T>, save = false): Promise<T> {
  const run = lock.then(async () => {
    const db = await readDb();
    const out = await fn(db);
    if (save) await writeDb(db);
    return out;
  });
  lock = run.catch(() => undefined);
  return run;
}

const fileStore: Store = {
  createHouse: h => withDb(db => {
    const house: House = { ...h, openedDays: [], createdAt: new Date().toISOString() };
    db.houses.push(house);
    return house;
  }, true),
  getHouse: id => withDb(db => db.houses.find(h => h.id === id) ?? null),
  setOpenedDays: (id, days) => withDb(db => {
    const h = db.houses.find(x => x.id === id);
    if (h) h.openedDays = days;
  }, true),
  addNote: n => withDb(db => {
    const note: Note = { ...n, id: crypto.randomUUID(), createdAt: new Date().toISOString() };
    db.notes.push(note);
    return note;
  }, true),
  noteCounts: houseId => withDb(db => {
    const c: Record<number, number> = {};
    for (const n of db.notes) if (n.houseId === houseId) c[n.day] = (c[n.day] || 0) + 1;
    return c;
  }),
  notesForDay: (houseId, day) => withDb(db =>
    db.notes.filter(n => n.houseId === houseId && n.day === day).sort((a, b) => a.createdAt.localeCompare(b.createdAt))),
  allNotes: houseId => withDb(db =>
    db.notes.filter(n => n.houseId === houseId).sort((a, b) => a.createdAt.localeCompare(b.createdAt)))
};

/* ---------- 배포용: Supabase (supabase/schema.sql) ---------- */

function supabaseStore(sb: SupabaseClient): Store {
  const toHouse = (r: any): House => ({ id: r.id, ownerName: r.owner_name, ownerKeyHash: r.owner_key_hash, startDay: r.start_day, openedDays: r.opened_days ?? [], createdAt: r.created_at });
  const toNote = (r: any): Note => ({ id: r.id, houseId: r.house_id, day: r.day, questionIdx: r.question_idx, body: r.body, authorName: r.author_name, createdAt: r.created_at });
  const check = <T,>(res: { data: T; error: any }) => { if (res.error) throw new Error(res.error.message); return res.data; };
  return {
    async createHouse(h) {
      const r = check(await sb.from('houses').insert({ id: h.id, owner_name: h.ownerName, owner_key_hash: h.ownerKeyHash, start_day: h.startDay }).select().single());
      return toHouse(r);
    },
    async getHouse(id) {
      const r = check(await sb.from('houses').select('*').eq('id', id).maybeSingle());
      return r ? toHouse(r) : null;
    },
    async setOpenedDays(id, days) {
      check(await sb.from('houses').update({ opened_days: days }).eq('id', id));
    },
    async addNote(n) {
      const r = check(await sb.from('notes').insert({ house_id: n.houseId, day: n.day, question_idx: n.questionIdx, body: n.body, author_name: n.authorName }).select().single());
      return toNote(r);
    },
    async noteCounts(houseId) {
      const rows = check(await sb.from('notes').select('day').eq('house_id', houseId)) as { day: number }[];
      const c: Record<number, number> = {};
      for (const r of rows) c[r.day] = (c[r.day] || 0) + 1;
      return c;
    },
    async notesForDay(houseId, day) {
      const rows = check(await sb.from('notes').select('*').eq('house_id', houseId).eq('day', day).order('created_at'));
      return (rows as any[]).map(toNote);
    },
    async allNotes(houseId) {
      const rows = check(await sb.from('notes').select('*').eq('house_id', houseId).order('created_at'));
      return (rows as any[]).map(toNote);
    }
  };
}

let cached: Store | null = null;
export function store(): Store {
  if (cached) return cached;
  const url = process.env.SUPABASE_URL, key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (url && key) {
    cached = supabaseStore(createClient(url, key, { auth: { persistSession: false } }));
  } else {
    if (process.env.VERCEL) throw new Error('배포 환경에는 SUPABASE_URL과 SUPABASE_SERVICE_ROLE_KEY가 필요해요');
    cached = fileStore;
  }
  return cached;
}
