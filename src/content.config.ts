import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

export const TOPIC_IDS = [
  'ai-and-llms',
  'alpine-linux',
  'docker-and-homelab',
  'raspberry-pi',
  'broadcast-and-av',
  'hardware-and-maker',
] as const;

export type TopicId = (typeof TOPIC_IDS)[number];

const guides = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/guides' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    pubDate: z.coerce.date(),
    updatedDate: z.coerce.date().optional(),
    topic: z.enum(TOPIC_IDS),
    tags: z.array(z.string()).default([]),
    type: z
      .enum(['project-guide', 'deep-dive', 'tutorial-series', 'reference', 'essay'])
      .default('project-guide'),
    difficulty: z.enum(['beginner', 'intermediate', 'advanced']).default('intermediate'),
    sourceType: z.enum(['github-repo', 'video-guide', 'original']).default('video-guide'),
    youtubeId: z.string().optional(),
    relatedVideos: z
      .array(
        z.object({
          id: z.string(),
          title: z.string(),
        })
      )
      .default([]),
    githubRepo: z.string().optional(),
    githubGist: z.string().optional(),
    hardware: z.array(z.string()).default([]),
    series: z
      .object({
        id: z.string(),
        title: z.string(),
        part: z.number(),
        total: z.number().optional(),
      })
      .optional(),
    featured: z.boolean().default(false),
    draft: z.boolean().default(false),
  }),
});

export const collections = { guides };
