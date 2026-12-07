import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const posts = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/posts' }),
  schema: z.object({
    date: z.coerce.date(),
    corner: z.enum(['masterpiece', 'exhibition', 'korea', 'details', 'spoonful']),
    title: z.string(),
    titleOriginal: z.string().optional(),
    artist: z.string().optional(),
    artistLife: z.string().optional(),
    year: z.string().optional(),
    medium: z.string().optional(),
    dimensions: z.string().optional(),
    collection: z.string().optional(),
    summary: z.string(),
    image: z
      .object({
        src: z.url(),
        zoom: z.url().optional(),
        alt: z.string(),
        credit: z.string(),
        license: z.string(),
      })
      .optional(),
    question: z.string(),
    answer: z.string().optional(),
    links: z.array(z.object({ label: z.string(), url: z.url() })).default([]),
    draft: z.boolean().default(false),
  }),
});

export const collections = { posts };
