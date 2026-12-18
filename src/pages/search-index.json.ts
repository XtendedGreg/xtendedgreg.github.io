import { getCollection } from 'astro:content';
import type { APIRoute } from 'astro';
import videosData from '../data/videos.json';

export const GET: APIRoute = async () => {
  const guides = await getCollection('guides', ({ data }) => !data.draft);

  const items = [
    ...guides.map((g) => ({
      title: g.data.title,
      url: `/guides/${g.id}/`,
      excerpt: g.data.description,
      kind: 'Guide',
      tags: [g.data.topic, ...g.data.tags],
    })),
    ...videosData.map((v) => ({
      title: v.title,
      url: v.guideSlug ? `/guides/${v.guideSlug}/` : v.url,
      excerpt: v.summary || `YouTube video (${v.published})`,
      kind: 'Video',
      tags: [v.topic, ...v.playlists],
    })),
  ];

  return new Response(JSON.stringify(items), {
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
};
