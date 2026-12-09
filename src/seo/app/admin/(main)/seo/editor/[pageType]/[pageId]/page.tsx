import { notFound } from 'next/navigation';
import SeoEditor from '@/features/Admin/Seo/SeoEditor';
import { isSeoPageType } from '@/lib/seo';

type Props = {
  params: Promise<{ pageType: string; pageId: string }>;
};

/** Next may or may not have decoded the segment already; never throw on a stray '%'. */
const safeDecode = (value: string): string => {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
};

export default async function SeoEditorPage({ params }: Props) {
  const { pageType, pageId } = await params;
  if (!isSeoPageType(pageType)) notFound();
  return <SeoEditor pageType={pageType} pageId={safeDecode(pageId)} />;
}
