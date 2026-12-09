import { NextResponse } from "next/server";
import { getSeoGlobalSettings } from "@/lib/seoConfig";

export const revalidate = 300;

export async function GET() {
  const settings = await getSeoGlobalSettings();
  return new NextResponse(settings.robotsTxt, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
    },
  });
}
