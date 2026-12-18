export const SITE = {
  title: 'XtendedGreg',
  tagline: 'Technical Write-Ups, Project Guides & Lab Reference',
  motto: 'Always technical, sometimes Xceptional!',
  description:
    'Hands-on guides, architecture write-ups, scripts, and companion reference docs for XtendedGreg YouTube videos covering AI on the edge, Alpine Linux, Docker, Proxmox, Raspberry Pi, broadcast AV, and electronics.',
  url: 'https://xtendedgreg.github.io',
  youtubeChannelId: 'UCHG85DrLWjTcIEUId7mhdkg',
  youtubeUrl: 'https://www.youtube.com/@xtendedgreg',
  githubUrl: 'https://github.com/XtendedGreg',
  streamlabsUrl: 'https://streamlabs.com/xtendedgreg/',
  redditUrl: 'https://www.reddit.com/user/XtendedGreg',
  instagramUrl: 'https://www.instagram.com/xtendedgreg/',
  twitterUrl: 'https://twitter.com/XtendedGreg',
  emailParts: ['X', 't', 'e', 'n', 'd', 'e', 'd', 'G', 'r', 'e', 'g', '@', 'g', 'm', 'a', 'i', 'l', '.', 'c', 'o', 'm'],
  analytics: {
    ga4Id: 'G-18QDQ5DL4C',
    adsId: 'AW-11077374299',
  },
  copyright: '© 2022–2026 XtendedGreg. All rights reserved.',
} as const;

export const GUIDE_TYPE_LABELS: Record<string, string> = {
  'project-guide': 'Project Guide',
  'deep-dive': 'Deep Dive',
  'tutorial-series': 'Tutorial Series',
  reference: 'Reference',
  essay: 'Essay',
};

export const DIFFICULTY_LABELS: Record<string, string> = {
  beginner: 'Beginner',
  intermediate: 'Intermediate',
  advanced: 'Advanced',
};

export const SOURCE_TYPE_LABELS: Record<string, string> = {
  'github-repo': 'Companion Repo',
  'video-guide': 'Video Guide',
  original: 'Original Write-Up',
};

export function slugifyTag(tag: string): string {
  return tag
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function formatDate(date: Date): string {
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  });
}

export function estimateReadingTime(body: string | undefined): number {
  if (!body) return 3;
  const words = body.trim().split(/\s+/).length;
  return Math.max(2, Math.round(words / 220));
}
