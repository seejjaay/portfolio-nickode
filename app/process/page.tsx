import type { Metadata } from "next";
import { ClosingCall } from "@/components/process/ClosingCall";
import { MileplanSection } from "@/components/process/MileplanSection";
import { ProcessHeader } from "@/components/process/ProcessHeader";
import { StepList } from "@/components/process/StepList";
import { Reveal } from "@/components/ui/Reveal";
import { ScrollProgress } from "@/components/ui/ScrollProgress";
import { site } from "@/content/site";

/* How we could work (DESIGN.md 8.1): one static page. Sections sit 96px apart,
   as on Project Detail. */
const description =
  "How a freelance project with NICK.ODE could run, from the first conversation to the handover, and where it is tracked in MilePlan.";

export const metadata: Metadata = {
  title: "How we could work",
  description,
  alternates: { canonical: "/process" },
  openGraph: {
    type: "website",
    siteName: site.name,
    title: `How we could work | ${site.name}`,
    description,
    url: "/process",
  },
  twitter: { card: "summary_large_image", title: `How we could work | ${site.name}`, description },
};

export default function ProcessPage() {
  return (
    <div className="flex flex-col gap-24 pb-24">
      <ScrollProgress />
      <ProcessHeader />
      <StepList />
      <MileplanSection />
      <ClosingCall />
      <Reveal />
    </div>
  );
}
