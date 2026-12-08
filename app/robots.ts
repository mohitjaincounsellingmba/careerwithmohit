import { MetadataRoute } from 'next';

export const dynamic = 'force-static';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: ['/private/', '/admin/', '/api/'],
      },
      {
        // Explicitly allow AI search/answer crawlers & SEO indexers.
        // TODO: Confirm whether owner wants AI training crawlers (GPTBot, ClaudeBot, Google-Extended, CCBot) enabled;
        // also check Cloudflare Dashboard -> Security -> Bots ("Block AI Bots" / Bot Fight Mode) as it can override robots.txt.
        userAgent: [
          'Googlebot',
          'Googlebot-Image',
          'Google-Extended',
          'GoogleOther',
          'GPTBot',
          'OAI-SearchBot',
          'ChatGPT-User',
          'PerplexityBot',
          'ClaudeBot',
          'anthropic-ai',
          'Applebot-Extended',
          'Applebot',
          'cohere-ai',
          'Meta-ExternalAgent',
          'DuckAssistBot',
          'Bingbot',
          'Amazonbot',
          'facebookexternalhit',
          'CCBot',
          'AhrefsBot',
          'SemrushBot',
          'SEMrushBot',
          'SEOptimerBot',
          'DotBot',
          'MozBot',
          'rogerbot'
        ],
        allow: '/',
        disallow: ['/private/', '/admin/', '/api/'],
      },
      {
        // Disallow aggressive scraping bots
        userAgent: ['MJ12bot', 'PetalBot', 'Bytespider'],
        disallow: '/',
      }
    ],
    sitemap: 'https://www.careerwithmohit.online/sitemap.xml',
  };
}
