/*
  Testimonials and their categories (Prismic types `testimonial` and
  `testimonial_category`). They aren't pages, so they're read apart from
  src/lib/pages.ts, the same way: once per build, or once per request while
  previewing so drafts show.
*/
import type { PrismicDocument } from '@prismicio/client';
import { client, prismic, richHTML, textOf } from './prismic';

export interface Category {
  id: string;
  /** For the filter button and the address, e.g. publishers. */
  slug: string;
  name: string;
}

export interface Testimonial {
  id: string;
  /** The paragraphs as HTML, with quote marks round the whole. */
  html: string;
  /** Characters of text, to choose a size that suits it. */
  length: number;
  name: string;
  jobTitle: string;
  company: string;
  categories: Category[];
}

export interface Testimonials {
  /** Newest first. */
  all: Testimonial[];
  byId: Map<string, Testimonial>;
  /** In the editors' order. */
  categories: Category[];
}

const slugOf = (s: string) =>
  s.toLowerCase().replace(/&/g, ' and ').replace(/['’]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

/** The paragraphs as HTML with quote marks round the whole, not doubled if the editor pasted some in. */
function quoted(paragraphs: any[]) {
  const pasted = /^\s*[“"]/.test(paragraphs[0].text) && /[”"]\s*$/.test(paragraphs[paragraphs.length - 1].text);
  let html = richHTML(paragraphs as any);
  if (pasted) {
    html = html
      .replace(/^((?:<[^>]+>)*)\s*(?:“|"|&quot;)/, '$1')
      .replace(/(?:”|"|&quot;)\s*((?:<\/[^>]+>)*)$/, '$1');
  }
  return html.replace(/^((?:<[^>]+>)*)\s*/, '$1“').replace(/\s*((?:<\/[^>]+>)*)$/, '”$1');
}

async function load(ref?: string): Promise<Testimonials> {
  const docs: PrismicDocument[] = await client.dangerouslyGetAll({
    filters: [prismic.filter.any('document.type', ['testimonial', 'testimonial_category'])],
    orderings: [{ field: 'document.first_publication_date', direction: 'desc' }],
    ...(ref ? { ref } : {}),
  });
  const categories = docs
    .filter((d) => d.type === 'testimonial_category' && textOf(d.data.name))
    .sort((a, b) => (a.data.order ?? Infinity) - (b.data.order ?? Infinity) || textOf(a.data.name).localeCompare(textOf(b.data.name)))
    .map((d) => ({ id: d.id, name: textOf(d.data.name), slug: slugOf(textOf(d.data.name)) }));
  const all = docs
    .filter((d) => d.type === 'testimonial')
    .flatMap((d): Testimonial[] => {
      const paragraphs = ((d.data.quote ?? []) as any[]).filter((n) => n.text?.trim());
      if (!paragraphs.length) return [];
      const ids = new Set(((d.data.categories ?? []) as any[]).map((c) => c.category?.id));
      return [
        {
          id: d.id,
          html: quoted(paragraphs),
          length: paragraphs.reduce((n, p) => n + p.text.length, 0),
          name: textOf(d.data.name),
          jobTitle: textOf(d.data.job_title),
          company: textOf(d.data.company),
          categories: categories.filter((c) => ids.has(c.id)),
        },
      ];
    });
  return { all, byId: new Map(all.map((t) => [t.id, t])), categories };
}

let published: Promise<Testimonials> | undefined;
const perRequest = new WeakMap<object, Promise<Testimonials>>();

export function testimonials(locals?: App.Locals): Promise<Testimonials> {
  const ref = locals?.prismicPreview?.ref;
  if (!locals || !ref) return (published ??= load());
  if (!perRequest.has(locals)) perRequest.set(locals, load(ref));
  return perRequest.get(locals)!;
}
