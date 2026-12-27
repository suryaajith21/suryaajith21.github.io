import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const month = z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/, 'Use YYYY-MM');

const projects = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/projects' }),
  schema: z.object({
    title: z.string().min(1),
    summary: z.string().min(1),
    field: z.string().min(1),
    start: month,
    end: month,
    context: z.string().min(1).optional(),
    tools: z.array(z.string().min(1)).optional(),
    repository: z.url().optional(),
    featuredOrder: z.number().int().positive().optional(),
  }).refine(({ start, end }) => start <= end, {
    message: 'The end month must be on or after the start month.',
    path: ['end'],
  }),
});

export const collections = { projects };
