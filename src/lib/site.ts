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
  author: string;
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

/** The heading for each kind, as the library page and the front page show it. */
export const KIND_HEAD: Record<Kind, string> = { skill: 'Skills', method: 'Methods', template: 'Templates', note: 'Notes', role: 'Specialist roles' };

/** What each kind is, in one sentence: the library page and the front page use the same words. */
export const KIND_SAYS: Record<Kind, string> = {
  skill: 'Procedures your AI assistant follows a step at a time: the engineering sequence from the intake gate to acceptance, and the packs and analyses that keep delivery flowing.',
  method: 'A procedure for one job, such as reviewing a contract or weighing research evidence.',
  template: 'A document to fill in, own and sign, such as a DPIA screening or an incident runbook.',
  note: 'What we have learned, with the reasoning and the cases behind it.',
  role: 'A specialist your AI assistant can act as, with what that person knows and how they work.',
};
