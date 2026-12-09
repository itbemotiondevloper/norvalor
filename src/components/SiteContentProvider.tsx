"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { DEFAULT_SITE_CONTENT, getSiteContent, type SiteContent } from "@/lib/siteContent";

interface SiteContentContextValue {
  content: SiteContent;
  refreshContent: () => Promise<void>;
}

const SiteContentContext = createContext<SiteContentContextValue>({
  content: DEFAULT_SITE_CONTENT,
  refreshContent: async () => {},
});

export function SiteContentProvider({ children }: { children: React.ReactNode }) {
  const [content, setContent] = useState<SiteContent>(DEFAULT_SITE_CONTENT);

  const refreshContent = async () => {
    const latest = await getSiteContent();
    setContent(latest);
  };

  useEffect(() => {
    refreshContent();
  }, []);

  return (
    <SiteContentContext.Provider value={{ content, refreshContent }}>
      {children}
    </SiteContentContext.Provider>
  );
}

export function useSiteContent() {
  return useContext(SiteContentContext).content;
}

export function useRefreshSiteContent() {
  return useContext(SiteContentContext).refreshContent;
}
