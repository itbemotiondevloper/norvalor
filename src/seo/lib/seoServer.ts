import 'server-only';
import { cache } from 'react';
import { collection, query, where, limit, getDoc, getDocs } from '@/lib/firebase/adminFirestoreCompat';
import { normalizeSeo, type SeoForm } from '@/lib/seo';
import type { SchemaTemplate } from '@/services/seo.service';

/**
 * Server-only (Admin SDK / REST) mirror of `seoService.fetchPageMetadata` / `getSchemaTemplates`.
 * Runs on every page's `generateMetadata` and in `JsonLd`, so it must never go through the client
 * Firestore SDK — that transport never settles on Cloudflare Workers (see `adminFirestoreCompat.ts`).
 */
async function fetchPageMetadataServer(pageIdOrUrl: string): Promise<SeoForm | null> {
  try {
    const snap = await getDoc('seo', pageIdOrUrl);
    const data = snap.exists ? snap.data() : undefined;
    if (data?.seo) return normalizeSeo(data.seo);

    const querySnap = await getDocs(query(collection('seo'), where('url', '==', pageIdOrUrl), limit(1)));
    const queryData = !querySnap.empty ? querySnap.docs[0].data() : undefined;
    if (queryData?.seo) return normalizeSeo(queryData.seo);
  } catch (error) {
    console.warn(`Could not fetch metadata for ${pageIdOrUrl}:`, error);
  }
  return null;
}

async function getSchemaTemplatesServer(): Promise<SchemaTemplate[]> {
  try {
    const snap = await getDoc('seoConfig', 'schemaTemplates');
    if (!snap.exists) return [];
    const data = snap.data();
    if (!Array.isArray(data?.templates)) return [];
    return data.templates as SchemaTemplate[];
  } catch (err) {
    console.warn('Could not fetch schema templates from seoConfig/schemaTemplates:', err);
    return [];
  }
}

/**
 * Saved SEO record for a static route (id such as 'contact' or the page slug), de-duplicated per request so
 * `generateMetadata` and the page's JSON-LD share one Firestore read.
 */
export const getPageSeo = cache(fetchPageMetadataServer);

/**
 * Global schema templates, cached per request.
 */
export const getSchemaTemplates = cache(getSchemaTemplatesServer);
