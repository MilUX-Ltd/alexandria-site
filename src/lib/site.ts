// The shape of src/data/site.json, written by scripts/prepare-data.mjs. The
// file itself is built from the library's data file and is never committed,
// so its type is stated here rather than inferred from whatever was built last.
import data from '../data/site.json';

export const KINDS = ['note', 'method', 'skill', 'role', 'template'] as const;
export type Kind = (typeof KINDS)[number];

export interface SiteItem {
  id: string;
  kind: Kind;
  group: string;
  title: string;
  summary: string;
  does: string;
  source: string;
  version: string;
  reviewed: string;
  reviewBy: string;
  timeSensitive: boolean;
  licence: string;
  words: number;
  html: string;
  out: string[];
  in: string[];
  related: string[];
  external: Array<{ title: string }>;
}

export interface Route {
  id: string;
  name: string;
  steps: string[];
}

export interface SiteData {
  version: string;
  built: string;
  counts: Record<Kind, number>;
  routes: Route[];
  skillOrder: string[];
  edges: Array<[string, string]>;
  items: SiteItem[];
}

export const lib = data as unknown as SiteData;

/** The name of each kind, as a label. */
export const KIND_NAME: Record<Kind, string> = { note: 'Note', method: 'Method', skill: 'Skill', role: 'Role', template: 'Template' };
