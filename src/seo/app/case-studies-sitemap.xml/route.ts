import { getSitemapXmlServer } from '@/lib/sitemapServer';
import type { SitemapKind } from '@/services/seo.service';
import { NextResponse } from 'next/server';

export const revalidate = 3600; // Cache for 1 hour

const KIND: SitemapKind = 'case-studies';

export async function GET() {
  try {
    const xml = await getSitemapXmlServer(KIND);
    return new NextResponse(xml, {
      headers: {
        'Content-Type': 'application/xml',
      },
    });
  } catch (error) {
    console.error('Failed to fetch case-studies-sitemap.xml:', error);
    return new NextResponse(
      '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml"></urlset>',
      {
        headers: {
          'Content-Type': 'application/xml',
        },
      }
    );
  }
}
