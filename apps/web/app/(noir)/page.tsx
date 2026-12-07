import type { Metadata } from "next";
import type { JoinProblem } from "@/components/noir/landing/JoinForm";
import { LandingScreen } from "@/components/noir/landing/LandingScreen";
import { requestLang } from "@/lib/noir/request";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const lang = await requestLang();
  return { title: lang === "he" ? "OmniAgent · בקרוב" : "OmniAgent · coming soon" };
}

const PROBLEMS: JoinProblem[] = ["email", "rate", "unavailable", "origin"];

type Search = Promise<Record<string, string | string[] | undefined>>;

export default async function LandingPage({ searchParams }: { searchParams: Search }) {
  const [lang, params] = await Promise.all([requestLang(), searchParams]);
  const asked = typeof params.join === "string" ? params.join : "";
  const joinProblem = PROBLEMS.find((name) => name === asked) ?? null;
  return <LandingScreen joinProblem={joinProblem} lang={lang} />;
}
