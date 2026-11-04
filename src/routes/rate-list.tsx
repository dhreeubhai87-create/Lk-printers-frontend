import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { RateList } from "@/components/customizers/visiting-cards/RateList";

export const Route = createFileRoute("/rate-list")({
  component: RateListPage,
});

function RateListPage() {
  return (
    <div className="min-h-dvh bg-slate-50 flex flex-col font-sans">
      <SiteHeader />

      <main className="flex-1 container mx-auto px-4 sm:px-6 py-6 sm:py-8 max-w-7xl">
        {/* Breadcrumbs */}
        <div className="flex items-center justify-between border-b border-slate-200 pb-4 mb-6 print:hidden">
          <Link
            to="/category/$slug"
            params={{ slug: "visiting-cards" }}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-slate-900 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Visiting Cards
          </Link>
          <span className="text-xs text-slate-400 uppercase tracking-widest font-semibold">
            B2B Transparent Rates
          </span>
        </div>

        {/* Rate List Component */}
        <RateList />
      </main>

      <SiteFooter />
    </div>
  );
}

export default RateListPage;
