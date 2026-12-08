import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const insights = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/insights' }),
  schema: z.object({
    title: z.string(),
    metaTitle: z.string(),
    description: z.string().max(170),
    answer: z.string(),
    published: z.string(),
    updated: z.string().optional(),
    wireframe: z.string().default('scan'),
    related: z.array(z.string()).default([]),
    sources: z.array(z.object({ name: z.string(), url: z.string().url() })).default([]),
  }),
});

export const collections = { insights };
