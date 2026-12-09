'use client';

import React, { useState } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';

const PLACEHOLDER = `{
  "title": "My Page Title | Aqentiss",
  "description": "Meta description content",
  "keywords": ["custom software", "nextjs"],
  "canonicalUrl": "https://example.com/page",
  "robotsIndex": "index",
  "robotsFollow": "follow",
  "openGraph": { "title": "OG Title", "description": "OG text", "image": "https://example.com/og.jpg" },
  "twitterCard": { "title": "", "description": "", "image": "" },
  "schemaType": "Article",
  "schemaData": { "@context": "https://schema.org", "@type": "Article" }
}`;

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Returns an error message to display, or null once the JSON has been applied. */
  onInject: (text: string) => string | null;
};

export default function InjectJsonDialog({ open, onOpenChange, onInject }: Props) {
  const [text, setText] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleOpenChange = (next: boolean) => {
    if (!next) setError(null);
    onOpenChange(next);
  };

  const apply = () => {
    const problem = onInject(text);
    setError(problem);
    if (!problem) {
      setText('');
      onOpenChange(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-2xl bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800">
        <DialogHeader>
          <DialogTitle className="text-xl font-extrabold text-zinc-900 dark:text-white">Inject Raw SEO JSON</DialogTitle>
          <DialogDescription className="text-xs leading-relaxed text-zinc-500 dark:text-zinc-400">
            Paste a JSON object with any of the SEO fields below, or a bare schema.org JSON-LD object (anything with an
            <code className="mx-1 font-mono">@type</code>) to load it into the schema editor. Only the fields you include are changed.
          </DialogDescription>
        </DialogHeader>

        <textarea
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            setError(null);
          }}
          rows={14}
          spellCheck={false}
          placeholder={PLACEHOLDER}
          aria-label="SEO JSON payload"
          className="w-full resize-none rounded-lg border border-zinc-800 bg-zinc-900 p-4 font-mono text-xs text-green-400 focus:border-[#174c66] focus:outline-none focus:ring-1 focus:ring-[#174c66] dark:bg-black custom-scrollbar"
        />
        {error && (
          <p role="alert" className="text-xs font-semibold text-red-600 dark:text-red-400">
            {error}
          </p>
        )}

        <DialogFooter className="gap-2">
          <button
            type="button"
            onClick={() => handleOpenChange(false)}
            className="cursor-pointer rounded-lg px-5 py-2.5 text-xs font-bold text-zinc-600 transition-colors duration-200 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-zinc-800"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={apply}
            disabled={!text.trim()}
            className="cursor-pointer rounded-lg bg-[#174c66] px-6 py-2.5 text-xs font-bold text-white shadow-md transition-all duration-200 hover:bg-[#11384a] disabled:cursor-not-allowed disabled:opacity-50"
          >
            Apply &amp; Inject
          </button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
