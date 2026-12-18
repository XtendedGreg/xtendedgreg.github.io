import rss from '@astrojs/rss';
import { getCollection } from 'astro:content';
import type { APIContext } from 'astro';
import { SITE } from '../data/site';

export async function GET(context: APIContext) {
  const guides = (await getCollection('guides', ({ data }) => !data.draft)).sort(
    (a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf()
  );

  return rss({
    title: `${SITE.title} — Technical Guides & Write-Ups`,
    description: SITE.description,
    site: context.site ?? SITE.url,
    items: guides.map((g) => ({
      title: g.data.title,
      pubDate: g.data.pubDate,
      description: g.data.description,
      link: `/guides/${g.id}/`,
      categories: [g.data.topic, ...g.data.tags],
    })),
  });
}
