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

const articles = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/articles' }),
  schema: z.object({
    articleSlug: z.string(),
    lang: z.enum(['id', 'en']),
    title: z.string(),
    summary: z.string(),
    category: z.string(),
    publishDate: z.string(),
    readingMinutes: z.number(),
    relatedQuizHref: z.string(),
    relatedQuizLabel: z.string(),
    sources: z.array(
      z.object({
        label: z.string(),
        url: z.string().url(),
      })
    ),
  }),
});

export const collections = { modules, articles };
