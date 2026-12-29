import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const modules = defineCollection({
  loader: glob({ pattern: '*.json', base: './src/content/modules' }),
  schema: z.object({
    id: z.string(),
    slug: z.string(),
    route: z.string(),
    track: z.enum(['warga-aman', 'cara-kerja-ai', 'usaha-belajar']),
    trackLabel: z.string(),
    title: z.string(),
    estimatedMinutes: z.number(),
    baseSizeKb: z.number(),
  }).passthrough(),
});

export const collections = { modules };
