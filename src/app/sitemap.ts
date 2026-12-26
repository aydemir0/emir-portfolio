import type { MetadataRoute } from 'next';
import { SITE_URL } from '../config/site';

/**
 * lastModified is the day the page's content last changed. Update it by hand:
 * a date that moves on every request teaches search engines to ignore it.
 */
const PAGES = [
  { path: '/', lastModified: '2026-12-26' },
  { path: '/recruiter', lastModified: '2026-12-26' },
  { path: '/projects/codex-engineering-kit', lastModified: '2026-12-26' },
  { path: '/projects/hit-ai', lastModified: '2026-12-24' },
  { path: '/projects/emirs-galaxy', lastModified: '2026-12-24' },
  { path: '/dns', lastModified: '2026-12-24' },
  { path: '/3d', lastModified: '2026-12-24' },
];

export default function sitemap(): MetadataRoute.Sitemap {
  return PAGES.map(({ path, lastModified }) => ({
    url: `${SITE_URL}${path}`,
    lastModified,
  }));
}
