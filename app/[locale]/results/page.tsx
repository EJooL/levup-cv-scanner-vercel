import { HomeNav } from "@/components/home/HomeNav";
import { HomeFooter } from "@/components/home/HomeFooter";
import { ResultsView } from "@/components/results/ResultsView";
import { DUMMY_GLOBAL_RESULT } from "@/lib/dummy-data";

import { setRequestLocale } from 'next-intl/server';

// Hasil nyata dibaca client-side dari sessionStorage di dalam ResultsView.
// Data dummy hanya fallback saat /results dibuka langsung tanpa upload.
// Tema gelap — konsisten dengan homepage.
export default async function ResultsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  return (
    <div className="font-body flex min-h-screen flex-col">
      <HomeNav />
      <main className="mx-auto w-full max-w-3xl flex-1 px-4 pb-16 pt-28">
        <ResultsView fallback={DUMMY_GLOBAL_RESULT} />
      </main>
      <HomeFooter />
    </div>
  );
}
