import type { Metadata } from "next";
import { site } from "@/site.config";
import { getCases, getProcessSteps, getServices } from "@/lib/content";
import { CaseReel } from "@/components/page/CaseReel";
import { LooksLab } from "./LooksLab";

/** /lab/looks: dev-only demo of glass-free layouts and new palettes. */
export const metadata: Metadata = {
  title: "Lab — looks",
  robots: { index: false, follow: false },
};

export default function LooksPage() {
  return (
    <LooksLab
      reel={<CaseReel cases={getCases()} />}
      services={getServices().map((s) => ({
        slug: s.slug,
        name: s.name,
        short: s.short,
        price: `From ${s.priceFrom} ${s.priceUnit}`,
      }))}
      steps={getProcessSteps().map(({ name, body }) => ({ name, body }))}
      cities={[...site.serviceArea.cities]}
    />
  );
}
