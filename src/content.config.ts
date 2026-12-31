import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { projectCategoryIds } from './data/project-categories';

const month = z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/, 'Use YYYY-MM');

const projects = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/projects' }),
  schema: z.object({
    title: z.string().min(1),
    summary: z.string().min(1),
    field: z.string().min(1),
    category: z.enum(projectCategoryIds),
    section: z.enum(['projects', 'research']).default('projects'),
    period: z.object({ start: month, end: month }).refine(({ start, end }) => start <= end, {
      message: 'The end month must be on or after the start month.',
      path: ['end'],
    }).optional(),
    context: z.string().min(1).optional(),
    tools: z.array(z.string().min(1)).optional(),
    authors: z.array(z.string().min(1)).min(1).optional(),
    repository: z.url().optional(),
    featuredOrder: z.number().int().positive().optional(),
  }),
});

export const collections = { projects };
