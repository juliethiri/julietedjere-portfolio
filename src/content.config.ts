import { defineCollection } from 'astro:content';
import { z } from 'astro/zod';
import { glob } from 'astro/loaders';
import { TAGS } from './lib/tags';

const blog = defineCollection({
  loader: glob({
    pattern: '**/*.mdoc',
    base: './src/content/blog',
    generateId: ({ entry }) => entry.replace(/(\/index)?\.mdoc$/, ''),
  }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    publishedAt: z.coerce.date(),
    updatedAt: z.coerce.date().optional(),
    tags: z.array(z.enum(TAGS)).default([]),
    coverImage: z.string().nullable().optional(),
    coverAlt: z.string().default(''),
    canonicalUrl: z.url().optional(),
    draft: z.boolean().default(false),
    featured: z.boolean().default(false),
  }),
});

export const collections = { blog };
