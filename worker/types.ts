export interface RateLimit {
  limit(options: { key: string }): Promise<{ success: boolean }>;
}

export interface Env {
  ASSETS: { fetch(request: Request | string): Promise<Response> };
  MCP_RATE_LIMIT?: RateLimit;
}

export interface Item {
  id: string;
  kind: 'note' | 'method' | 'skill' | 'role' | 'template';
  group: string;
  title: string;
  summary: string;
  source: string;
  author?: string;
  version: string;
  reviewed: string;
  reviewBy: string;
  licence: string;
  text: string;
}

export interface Library {
  version: string;
  built: string;
  items: Item[];
}
