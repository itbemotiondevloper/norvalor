import 'server-only';
import { getDoc, getDocs, collection } from '@/lib/firebase/adminFirestoreCompat';
import {
  SITEMAP_DOC_IDS,
  EMPTY_URLSET,
  EMPTY_SITEMAP_INDEX,
  type SitemapKind,
  type RedirectRule,
} from '@/services/seo.service';

/**
 * Server-only (Admin SDK / REST) reads for the sitemap/robots/redirects routes, which are hit by
 * search-engine crawlers on every pass and must never go through the client Firestore SDK — that
 * transport never settles on Cloudflare Workers (see `adminFirestoreCompat.ts`).
 *
 * Only covers the fast path (serving the pre-generated, cached doc). If that doc is ever missing —
 * normally only before the first admin regenerate / cron run — this falls back to the existing
 * client-SDK `seoService.getSitemapXml`, same as before this change, just not Workers-safe for
 * that rare case.
 */
export async function getSitemapXmlServer(kind: SitemapKind = 'index'): Promise<string> {
  try {
    const snap = await getDoc('seoConfig', SITEMAP_DOC_IDS[kind]);
    const content = snap.exists ? snap.data()?.content : null;
    if (typeof content === 'string' && content) return content;
  } catch (err) {
    console.warn(`Could not read cached sitemap (${kind}) via Admin SDK:`, err);
  }

  try {
    const { seoService } = await import('@/services/seo.service');
    return await seoService.getSitemapXml(kind);
  } catch (err) {
    console.warn(`Falling back to empty sitemap (${kind}):`, err);
    return kind === 'index' ? EMPTY_SITEMAP_INDEX : EMPTY_URLSET;
  }
}

export async function getRobotsServer(): Promise<string> {
  try {
    const snap = await getDoc('seoConfig', 'robots');
    if (snap.exists) return snap.data()?.content || '';
  } catch (err) {
    console.warn('Could not read robots.txt via Admin SDK:', err);
  }
  return 'User-agent: *\nAllow: /\nSitemap: https://aqentiss.com/sitemap.xml';
}

export async function getRedirectsServer(): Promise<RedirectRule[]> {
  try {
    const snap = await getDocs(collection('redirects'));
    return snap.docs.map((d) => {
      const data = d.data() as any;
      return {
        id: d.id,
        sourceUrl: data.sourceUrl || data.oldUrl || '',
        destinationUrl: data.destinationUrl || data.newUrl || '',
        type: data.type === 302 || data.type === '302' ? 302 : 301,
        status: data.status || (data.isEnabled === false ? 'inactive' : 'active'),
        notes: data.notes || '',
        hits: data.hits || 0,
        createdAt: data.createdAt || new Date().toISOString(),
        updatedAt: data.updatedAt || new Date().toISOString(),
      } as RedirectRule;
    });
  } catch (err) {
    console.error('Failed to get redirects via Admin SDK:', err);
    return [];
  }
}
