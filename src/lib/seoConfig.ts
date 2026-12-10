import { collection, doc, getDoc, getDocs, setDoc } from "firebase/firestore";
import { db, isFirebaseConfigured } from "@/lib/firebase";

export type SeoSchemaType =
  | "None"
  | "Organization"
  | "Service"
  | "WebPage"
  | "FAQ"
  | "LocalBusiness"
  | "Custom";

export interface SeoPageConfig {
  id: string; // e.g., "home", "privacy", "terms"
  path: string; // "/", "/privacy", "/terms"
  label: string;
  title: string;
  description: string;
  keywords: string[];
  canonicalUrl: string;
  robotsIndex: "index" | "noindex";
  robotsFollow: "follow" | "nofollow";
  ogTitle: string;
  ogDescription: string;
  ogImage: string;
  twitterTitle: string;
  twitterDescription: string;
  schemaType: SeoSchemaType;
  customJsonLd: string;
  updatedAt?: string;
}

export interface SeoGlobalSettings {
  siteName: string;
  siteUrl: string;
  robotsTxt: string;
  llmTxt?: string;
  sitemapEnabled: boolean;
  defaultOgImage: string;
  googleSiteVerification: string;
  updatedAt?: string;
}

export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://norvalor.com";

export const DEFAULT_SEO_PAGES: SeoPageConfig[] = [
  {
    id: "home",
    path: "/",
    label: "Home Page",
    title: "NORVALOR -- Regulatory & Quality",
    description:
      "Fixed-fee quality systems, FDA QMSR, EU MDR 2017/745 technical files, and UDI direct marking validation for surgical instrument legal manufacturers, startups, and OEMs.",
    keywords: [
      "Class I medical device",
      "Class Ir reusable device",
      "FDA QMSR",
      "ISO 13485",
      "EU MDR 2017/745",
      "UDI direct marking",
      "Surgical instrument quality",
      "Process validation",
    ],
    canonicalUrl: `${SITE_URL}/`,
    robotsIndex: "index",
    robotsFollow: "follow",
    ogTitle: "NORVALOR® — Precision in Every Requirement",
    ogDescription:
      "Low risk. Not low effort. Fixed-fee quality, regulatory and engineering support connecting the standard to the shop floor.",
    ogImage: `${SITE_URL}/images/hero-instrument.jpg`,
    twitterTitle: "NORVALOR® — Precision in Every Requirement",
    twitterDescription:
      "Fixed-fee quality, regulatory and engineering support for Class I & Class Ir medical devices.",
    schemaType: "Organization",
    customJsonLd: JSON.stringify(
      {
        "@context": "https://schema.org",
        "@type": "ProfessionalService",
        name: "NORVALOR",
        url: SITE_URL,
        description:
          "Quality, regulatory, and engineering consultancy for Class I & Class Ir medical devices, FDA QMSR, ISO 13485, and EU MDR 2017/745.",
        email: "info@norvalor.com",
      },
      null,
      2
    ),
  },
  {
    id: "privacy",
    path: "/privacy",
    label: "Privacy Policy",
    title: "Privacy Policy | NORVALOR",
    description:
      "Privacy Policy and client confidentiality commitments for NORVALOR medical device quality, regulatory, and engineering consultancy.",
    keywords: ["NORVALOR privacy policy", "medical device NDA", "GDPR compliance"],
    canonicalUrl: `${SITE_URL}/privacy`,
    robotsIndex: "index",
    robotsFollow: "follow",
    ogTitle: "Privacy Policy | NORVALOR",
    ogDescription: "Client confidentiality and data protection policy for NORVALOR.",
    ogImage: "",
    twitterTitle: "Privacy Policy | NORVALOR",
    twitterDescription: "Client confidentiality and data protection policy for NORVALOR.",
    schemaType: "WebPage",
    customJsonLd: "",
  },
  {
    id: "terms",
    path: "/terms",
    label: "Terms of Service",
    title: "Terms of Service | NORVALOR",
    description:
      "Terms of Service for NORVALOR medical device quality, regulatory, and engineering consultancy.",
    keywords: ["NORVALOR terms of service", "medical device consulting terms"],
    canonicalUrl: `${SITE_URL}/terms`,
    robotsIndex: "index",
    robotsFollow: "follow",
    ogTitle: "Terms of Service | NORVALOR",
    ogDescription: "Terms of Service for NORVALOR consulting engagements.",
    ogImage: "",
    twitterTitle: "Terms of Service | NORVALOR",
    twitterDescription: "Terms of Service for NORVALOR consulting engagements.",
    schemaType: "WebPage",
    customJsonLd: "",
  },
];

export const DEFAULT_SEO_SETTINGS: SeoGlobalSettings = {
  siteName: "NORVALOR",
  siteUrl: SITE_URL,
  robotsTxt: `User-agent: *\nAllow: /\nAllow: /llm.txt\nDisallow: /admin/\n\nSitemap: ${SITE_URL}/sitemap.xml`,
  sitemapEnabled: true,
  defaultOgImage: `${SITE_URL}/images/hero-instrument.jpg`,
  googleSiteVerification: "",
};

export async function getAllSeoPages(): Promise<SeoPageConfig[]> {
  if (!isFirebaseConfigured || !db) {
    return DEFAULT_SEO_PAGES;
  }
  try {
    const snap = await getDocs(collection(db, "seo_pages"));
    if (snap.empty) {
      return DEFAULT_SEO_PAGES;
    }
    const map = new Map<string, SeoPageConfig>();
    for (const def of DEFAULT_SEO_PAGES) {
      map.set(def.id, def);
    }
    snap.forEach((docSnap) => {
      const data = docSnap.data() as Partial<SeoPageConfig>;
      const existing = map.get(docSnap.id);
      if (existing) {
        map.set(docSnap.id, { ...existing, ...data, id: docSnap.id });
      }
    });
    return Array.from(map.values());
  } catch (err) {
    console.error("Failed to fetch SEO pages:", err);
    return DEFAULT_SEO_PAGES;
  }
}

export async function saveSeoPage(page: SeoPageConfig): Promise<void> {
  if (!isFirebaseConfigured || !db) {
    throw new Error("Firebase is not configured. Add NEXT_PUBLIC_FIREBASE_* to .env.local.");
  }
  await setDoc(doc(db, "seo_pages", page.id), {
    ...page,
    updatedAt: new Date().toISOString(),
  });
}

export async function getSeoGlobalSettings(): Promise<SeoGlobalSettings> {
  if (!isFirebaseConfigured || !db) {
    return DEFAULT_SEO_SETTINGS;
  }
  try {
    const snap = await getDoc(doc(db, "seo_settings", "global"));
    if (!snap.exists()) {
      return DEFAULT_SEO_SETTINGS;
    }
    return { ...DEFAULT_SEO_SETTINGS, ...(snap.data() as Partial<SeoGlobalSettings>) };
  } catch (err) {
    console.error("Failed to fetch SEO global settings:", err);
    return DEFAULT_SEO_SETTINGS;
  }
}

export async function saveSeoGlobalSettings(settings: SeoGlobalSettings): Promise<void> {
  if (!isFirebaseConfigured || !db) {
    throw new Error("Firebase is not configured. Add NEXT_PUBLIC_FIREBASE_* to .env.local.");
  }
  await setDoc(doc(db, "seo_settings", "global"), {
    ...settings,
    updatedAt: new Date().toISOString(),
  });
}

export function runSeoAudit(page: SeoPageConfig) {
  const checks = [
    {
      label: "Title length (30–60 chars)",
      pass: page.title.length >= 25 && page.title.length <= 65,
      detail: `${page.title.length} chars`,
    },
    {
      label: "Meta description (70–160 chars)",
      pass: page.description.length >= 70 && page.description.length <= 165,
      detail: `${page.description.length} chars`,
    },
    {
      label: "Keywords defined (≥ 2)",
      pass: page.keywords.length >= 2,
      detail: `${page.keywords.length} keywords`,
    },
    {
      label: "Canonical URL set",
      pass: page.canonicalUrl.startsWith("http"),
      detail: page.canonicalUrl ? "Configured" : "Missing",
    },
    {
      label: "Open Graph title & description",
      pass: Boolean(page.ogTitle && page.ogDescription),
      detail: page.ogTitle ? "Ready" : "Incomplete",
    },
    {
      label: "Indexable (robots: index)",
      pass: page.robotsIndex === "index",
      detail: `${page.robotsIndex}, ${page.robotsFollow}`,
    },
  ];
  const passed = checks.filter((c) => c.pass).length;
  return {
    score: Math.round((passed / checks.length) * 100),
    checks,
  };
}
