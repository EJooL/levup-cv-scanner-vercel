import { HomeNav } from "@/components/home/HomeNav";
import { Hero } from "@/components/home/Hero";
import { HowItWorks } from "@/components/home/HowItWorks";
import { Features } from "@/components/home/Features";
import { SampleReport } from "@/components/home/SampleReport";
import { BeforeAfter } from "@/components/home/BeforeAfter";
import { Pricing } from "@/components/home/Pricing";
import { CTASection } from "@/components/home/CTASection";
import { HomeFooter } from "@/components/home/HomeFooter";

import { setRequestLocale } from 'next-intl/server';

export default async function Home({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  return (
    // Tema diatur oleh ThemeProvider di layout.tsx. font-body = Inter.
    <div className="font-body min-h-screen">
      <HomeNav />
      <Hero />
      <HowItWorks />
      <Features />
      <SampleReport />
      <BeforeAfter />
      <Pricing />
      <CTASection />
      <HomeFooter />
    </div>
  );
}
