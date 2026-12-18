import type { Metadata } from "next";
import LegalPage from "@/components/LegalPage";
import { privacyPolicy } from "@/content/legal/privacy";
import { getLang } from "@/lib/lang";

export async function generateMetadata(): Promise<Metadata> {
  const lang = await getLang();
  return { title: `${privacyPolicy(lang).title} · myRecipes` };
}

export default async function Page() {
  const lang = await getLang();
  return <LegalPage doc={privacyPolicy(lang)} lang={lang} current="/privacy" />;
}
