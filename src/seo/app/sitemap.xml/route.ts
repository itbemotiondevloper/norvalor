import { getSitemapXmlServer } from '@/lib/sitemapServer';
import { NextResponse } from 'next/server';

export const revalidate = 3600; // Cache for 1 hour

/** Sitemap INDEX — the single URL search engines are pointed at (robots.txt / Search Console). */
export async function GET() {
  try {
    const sitemapXml = await getSitemapXmlServer('index');
    return new NextResponse(sitemapXml, {
      headers: {
        'Content-Type': 'application/xml',
      },
    });
  } catch (error) {
    console.error('Failed to fetch sitemap.xml:', error);
    return new NextResponse(
      '<?xml version="1.0" encoding="UTF-8"?><sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"></sitemapindex>',
      {
        headers: {
          'Content-Type': 'application/xml',
        },
      }
    );
  }
}
