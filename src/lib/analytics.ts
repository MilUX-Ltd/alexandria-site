// Cloudflare Web Analytics: a count of visits that sets no cookie (record
// 0007). The site token is public: it appears in every page's HTML. Empty
// means no counter is rendered and the footer says visits are not counted.
// Set it from the snippet Cloudflare shows for alexandria.milux.co.uk
// (Analytics, Web Analytics).
export const CF_BEACON_TOKEN = 'a9383ecb6f3946058a4f8ceba47bd16b';

export function beaconConfig(token: string = CF_BEACON_TOKEN): string | null {
  return /^[a-f0-9]{32}$/.test(token) ? JSON.stringify({ token }) : null;
}
