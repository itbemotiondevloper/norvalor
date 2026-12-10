import LegalPageClient from "@/components/LegalPageClient";

export const metadata = {
  title: "Terms of Service | Norvalor",
  description: "Terms of Service for Norvalor Class I medical device quality, regulatory, and engineering consultancy.",
};

export default function TermsOfServicePage() {
  return <LegalPageClient type="terms" />;
}
