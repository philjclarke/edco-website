/*
  Copy for the single-instance pages still built from fixed fields (the case
  studies list, Search, Page not found) and the site settings, from Prismic.
  Pages built from components are read through src/lib/pages.ts instead. Each document is turned back into the shape
  the page templates read, using prismic/specs.ts.

  The published copy is read once per build. Pages read it through
  siteCopy() in src/lib/content.ts, which swaps in draft copy during a
  Prismic preview.
*/
import { client } from '@/lib/prismic';
import { specs } from '../../prismic/specs';
import { shapeOf } from '../../prismic/shape';

const KEYS = {
  case_studies_hub: 'caseStudies', search_page: 'search', not_found_page: 'notFound',
} as const;

export type PageKey = (typeof KEYS)[keyof typeof KEYS];
export interface SiteCopy {
  settings: any;
  /** Copy for each single-instance page, by the key the templates use. */
  pages: Record<PageKey, any>;
}

/** Every single-instance page and the settings, at a preview ref or published. */
export async function loadSiteCopy(ref?: string): Promise<SiteCopy> {
  const load = async (id: string) => {
    const spec = specs.find((s) => s.id === id)!;
    // A page unpublished in Prismic (e.g. Case studies while it's hidden) mustn't
    // stop the whole site building: its copy comes back empty instead.
    const doc = await client.getSingle(id, ref ? { ref } : {}).catch((e) => {
      if (id !== 'site_settings' && e instanceof Error && /No documents were returned/.test(e.message)) {
        console.warn(`[prismic] ${id} isn't published; building without its copy.`);
        return { data: {} };
      }
      throw e;
    });
    return shapeOf(spec, doc.data);
  };
  const ids = ['site_settings', ...Object.keys(KEYS)];
  const [settings, ...rest] = await Promise.all(ids.map(load));
  const pages = Object.fromEntries(Object.values(KEYS).map((k, i) => [k, rest[i]])) as SiteCopy['pages'];
  return { settings, pages };
}

export const published = await loadSiteCopy();
export const { settings, pages } = published;
