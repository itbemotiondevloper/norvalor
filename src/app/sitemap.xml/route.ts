import { NextResponse } from "next/server";
import { getAllSeoPages, getSeoGlobalSettings } from "@/lib/seoConfig";

export const dynamic = "force-dynamic";

export async function GET() {
  const [pages, settings] = await Promise.all([
    getAllSeoPages(),
    getSeoGlobalSettings(),
  ]);

  if (!settings.sitemapEnabled) {
    return new NextResponse(
      '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"></urlset>',
      { headers: { "Content-Type": "application/xml; charset=utf-8" } }
    );
  }

  const baseUrl = settings.siteUrl.replace(/\/+$/, "");
  const indexable = pages.filter((p) => p.robotsIndex === "index");

  const pageUrls = indexable
    .map((p) => {
      const loc = `${baseUrl}${p.path === "/" ? "" : p.path}`;
      const lastmod = p.updatedAt
        ? `<lastmod>${p.updatedAt.split("T")[0]}</lastmod>`
        : "";
      const priority = p.path === "/" ? "1.0" : "0.6";
      return `  <url>\n    <loc>${loc}</loc>\n    ${lastmod}\n    <changefreq>weekly</changefreq>\n    <priority>${priority}</priority>\n  </url>`;
    })
    .join("\n");

  const llmUrl = `  <url>\n    <loc>${baseUrl}/llm.txt</loc>\n    <changefreq>weekly</changefreq>\n    <priority>0.5</priority>\n  </url>`;

  const urls = pageUrls ? `${pageUrls}\n${llmUrl}` : llmUrl;

  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>`;

  return new NextResponse(xml, {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
    },
  });
}
