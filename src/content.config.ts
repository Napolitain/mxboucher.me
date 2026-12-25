import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const projects = defineCollection({
    loader: glob({ pattern: '*.md', base: './src/content/projects' }),
    schema: z.strictObject({
        title: z.string(),
        order: z.number().int(),
        summary: z.string().max(60),
        question: z.string().max(90),
        fields: z.array(z.string()).min(1).max(4),
        links: z
            .array(z.strictObject({ label: z.string(), url: z.url({ protocol: /^https$/ }) }))
            .min(1),
    }),
});

export const collections = { projects };
