import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const projects = defineCollection({
    loader: glob({ pattern: '*.md', base: './src/content/projects' }),
    schema: z.strictObject({
        title: z.string(),
        order: z.number().int(),
        summary: z.string().max(32),
        question: z.string().max(90),
        fields: z.array(z.string()).min(1).max(4),
        // Every project shows its source, or says that it is private. Not every project has a website.
        github: z.union([
            z.url({ protocol: /^https$/, hostname: /^github\.com$/ }),
            z.literal('private'),
        ]),
        website: z.url({ protocol: /^https$/ }).optional(),
    }),
});

export const collections = { projects };
