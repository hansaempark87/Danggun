import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const posts = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/posts' }),
  schema: z.object({
    date: z.coerce.date(),
    // 회화·조각·판화·사진·공예·건축 등 무엇이든
    genre: z.string().default('회화'),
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
    // 입체 작품(건축·조각 등)의 다른 각도 사진. 대표 이미지 다음에 슬라이드로 넘겨 봐요.
    gallery: z
      .array(
        z.object({
          src: z.url(),
          zoom: z.url().optional(),
          alt: z.string(),
          caption: z.string(),
          credit: z.string(),
          license: z.string(),
        }),
      )
      .default([]),
    // 이미지 대신 포스터에 크게 보여 줄 글자(예: '@')
    glyph: z.string().optional(),
    question: z.string(),
    answer: z.string().optional(),
    links: z.array(z.object({ label: z.string(), url: z.url() })).default([]),
    draft: z.boolean().default(false),
  }),
});

export const collections = { posts };
