import type { Metadata } from "next";
import LegalPage from "@/components/LegalPage";
import { accessibilityStatement } from "@/content/legal/accessibility";
import { getLang } from "@/lib/lang";

export async function generateMetadata(): Promise<Metadata> {
  const lang = await getLang();
  return { title: `${accessibilityStatement(lang).title} · myRecipes` };
}

export default async function Page() {
  const lang = await getLang();
  return <LegalPage doc={accessibilityStatement(lang)} lang={lang} current="/accessibility" />;
}
