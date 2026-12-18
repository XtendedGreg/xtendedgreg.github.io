#!/usr/bin/env node
/**
 * Zero-dependency CLI scaffolder for adding new XtendedGreg guides.
 *
 * Usage:
 *   npm run new-guide -- --slug my-guide --title "My Guide" --topic alpine-linux --youtube VIDEO_ID --repo XtendedGreg/my-repo
 */
import fs from 'node:fs';
import path from 'node:path';

const VALID_TOPICS = [
  'ai-and-llms',
  'alpine-linux',
  'docker-and-homelab',
  'raspberry-pi',
  'broadcast-and-av',
  'hardware-and-maker',
];

const VALID_TYPES = ['project-guide', 'deep-dive', 'tutorial-series', 'reference', 'essay'];
const VALID_DIFFS = ['beginner', 'intermediate', 'advanced'];

function parseArgs(argv) {
  const args = {};
  for (let i = 0; i < argv.length; i++) {
    const token = argv[i];
    if (token.startsWith('--')) {
      const key = token.slice(2);
      const next = argv[i + 1];
      if (!next || next.startsWith('--')) {
        args[key] = 'true';
      } else {
        args[key] = next;
        i++;
      }
    }
  }
  return args;
}

const args = parseArgs(process.argv.slice(2));

if (args.help || !args.slug || !args.title || !args.topic) {
  console.log(`Usage:
  npm run new-guide -- --slug <kebab-slug> --title "<Guide Title>" --topic <topic-id> [options]

Options:
  --description "<summary>"   Short summary for cards & SEO
  --type <type>               ${VALID_TYPES.join(' | ')} (default: project-guide)
  --difficulty <level>        ${VALID_DIFFS.join(' | ')} (default: intermediate)
  --youtube <VIDEO_ID>        YouTube video ID
  --repo <Owner/Repo>         GitHub repository (sets sourceType to github-repo)
  --tags "tag1,tag2"          Comma-separated tags
  --featured                  Mark guide as featured
`);
  process.exit(args.help ? 0 : 1);
}

const slug = args.slug
  .toLowerCase()
  .replace(/[^a-z0-9-]+/g, '-')
  .replace(/^-+|-+$/g, '');

if (!VALID_TOPICS.includes(args.topic)) {
  console.error(`Invalid --topic "${args.topic}". Must be one of:\n  ${VALID_TOPICS.join(', ')}`);
  process.exit(1);
}

const type = args.type && VALID_TYPES.includes(args.type) ? args.type : 'project-guide';
const difficulty = args.difficulty && VALID_DIFFS.includes(args.difficulty) ? args.difficulty : 'intermediate';
const sourceType = args.repo ? 'github-repo' : args.youtube ? 'video-guide' : 'original';
const tags = args.tags
  ? args.tags
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean)
  : [args.topic];
const today = new Date().toISOString().slice(0, 10);
const outPath = path.join(process.cwd(), 'src', 'content', 'guides', `${slug}.md`);

if (fs.existsSync(outPath)) {
  console.error(`Guide already exists: ${outPath}`);
  process.exit(1);
}

const lines = [
  '---',
  `title: ${JSON.stringify(args.title)}`,
  `description: ${JSON.stringify(args.description || `Step-by-step guide for ${args.title}.`)}`,
  `pubDate: ${today}`,
  `topic: ${args.topic}`,
  `tags: [${tags.map((t) => JSON.stringify(t)).join(', ')}]`,
  `type: ${type}`,
  `difficulty: ${difficulty}`,
  `sourceType: ${sourceType}`,
];

if (args.youtube) lines.push(`youtubeId: ${args.youtube}`);
if (args.repo) lines.push(`githubRepo: ${args.repo}`);
lines.push('hardware: []');
if (args.featured === 'true') lines.push('featured: true');
lines.push('---', '');

const body = `Introduce what this guide builds or explains and why it matters.

## Prerequisites

- Hardware, OS version, or dependencies required.

## Step-by-Step Setup

### 1. First Step

\`\`\`bash
# Add copyable commands here
\`\`\`

## Verification & Troubleshooting

Document common gotchas and how to confirm everything works.

## Related Resources

- Add links to companion guides or external documentation.
`;

fs.mkdirSync(path.dirname(outPath), { recursive: true });
fs.writeFileSync(outPath, lines.join('\n') + '\n' + body, 'utf8');
console.log(`Created new guide: ${outPath}`);
