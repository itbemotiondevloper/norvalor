import { NextResponse } from "next/server";
import { getSiteContent } from "@/lib/siteContent";
import { getSeoGlobalSettings } from "@/lib/seoConfig";

export const dynamic = "force-dynamic";

export async function GET() {
  const [content, settings] = await Promise.all([
    getSiteContent(),
    getSeoGlobalSettings(),
  ]);

  if (settings.llmTxt?.trim()) {
    return new NextResponse(settings.llmTxt, {
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
      },
    });
  }

  const baseUrl = settings.siteUrl.replace(/\/+$/, "");

  const text = `# ${settings.siteName}

> ${content.hero.headlineMain} ${content.hero.headlineAccent}

${content.hero.subtitle}

## Key Pages
- Home: ${baseUrl}/
- Privacy Policy: ${baseUrl}/privacy
- Terms of Service: ${baseUrl}/terms
- Sitemap: ${baseUrl}/sitemap.xml

## Core Capabilities
${content.capabilities.items.map((c) => `- ${c.title}: ${c.scope}`).join("\n")}

## Who We Serve
${content.audience.cards.map((a) => `- ${a.title}: ${a.desc}`).join("\n")}

## Contact
- Email: ${content.footer.email}
- Website: ${baseUrl}
`;

  return new NextResponse(text, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
    },
  });
}
