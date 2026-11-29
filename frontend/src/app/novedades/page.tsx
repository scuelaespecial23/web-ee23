import { Feather, Sparkles } from "lucide-react";
import type { Metadata } from "next";

import { NovedadesPreview } from "@/components/novedades-preview";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Novedades",
  description: "Novedades institucionales y actividades de la Escuela Especial N 23.",
  alternates: {
    canonical: "/novedades",
  },
};

export default function NovedadesPage() {
  return (
    <main className="page-enter min-h-[60vh] bg-app px-5 py-10 sm:px-8">
      <div className="school-section mx-auto max-w-6xl space-y-6">
        <Feather aria-hidden="true" className="school-decoration right-[10%] top-6 size-24 -rotate-12 text-[#7dbfc5] sm:size-32" strokeWidth={1} />
        <Sparkles aria-hidden="true" className="school-decoration bottom-0 left-[18%] size-10 text-[#bd91ca]" strokeWidth={1.3} />
        <div data-reveal suppressHydrationWarning className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-bold tracking-[0.13em] text-brand-main uppercase">Comunidad EE23</p>
            <h1 className="text-3xl font-black text-brand-dark">Novedades institucionales</h1>
          </div>
          <p className="text-sm text-brand-dark/75">Selecciona una tarjeta para ver la nota completa.</p>
        </div>
        <NovedadesPreview cantidad={12} headingLevel="h2" />
      </div>
    </main>
  );
}
