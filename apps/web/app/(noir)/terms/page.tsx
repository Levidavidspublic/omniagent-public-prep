import type { Metadata } from "next";
import { LEGAL_LABELS, LegalScreen } from "@/components/noir/legal/LegalScreen";
import { requestLang } from "@/lib/noir/request";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const lang = await requestLang();
  return { title: `OmniAgent · ${LEGAL_LABELS.terms[lang]}` };
}

export default async function TermsPage() {
  return <LegalScreen lang={await requestLang()} page="terms" />;
}
