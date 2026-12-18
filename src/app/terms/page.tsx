import type { Metadata } from "next";
import LegalPage from "@/components/LegalPage";
import { termsOfUse } from "@/content/legal/terms";
import { getLang } from "@/lib/lang";

export async function generateMetadata(): Promise<Metadata> {
  const lang = await getLang();
  return { title: `${termsOfUse(lang).title} · myRecipes` };
}

export default async function Page() {
  const lang = await getLang();
  return <LegalPage doc={termsOfUse(lang)} lang={lang} current="/terms" />;
}
