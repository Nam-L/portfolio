import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

// The design disciplines Nam is aiming for, in tab order on the Projects screen
export const disciplines = ['Level design', 'Systems design', 'Technical design', 'Game jams'];

// One Markdown file per project in src/content/projects. The file name is the
// project's id (used in links like /projects/vr-game/) and the body is its write-up.
const projects = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/projects' }),
  schema: z.object({
    title: z.string(),
    summary: z.string(),
    order: z.number().default(99),
    featured: z.boolean().default(false),
    discipline: z.enum(disciplines),
    status: z.string().optional(), // badge in the list, e.g. Prototype, Jam build, Shipped
    year: z.string().optional(),
    tags: z.array(z.string()).default([]),
    role: z.string().optional(),
    team: z.string().optional(),
    engine: z.string().optional(),
    platform: z.string().optional(),
    duration: z.string().optional(),
    goals: z.array(z.string()).default([]), // "Design goals": what the player should feel or do
    highlights: z.array(z.string()).default([]), // "My contribution"
    process: z.array(z.string()).default([]), // "Iteration & playtesting": what changed and why
    challenge: z.object({ problem: z.string(), solution: z.string() }).optional(),
    code: z.object({ file: z.string(), source: z.string() }).optional(), // short script or Blueprint-logic excerpt
    docs: z.array(z.object({ label: z.string(), url: z.url() })).default([]), // design docs, spreadsheets, one-pagers
    cover: z.string().optional(),
    images: z.array(z.object({ src: z.string(), alt: z.string() })).default([]), // alt is also the caption: say what it shows (map, blockout, beat chart...)
    video: z.string().optional(),
    clip: z.string().optional(), // short muted .mp4/.webm loop that plays in the Projects preview
    github: z.url().optional(),
    links: z.array(z.object({ label: z.string(), url: z.url() })).default([])
  })
});

export const collections = { projects };
