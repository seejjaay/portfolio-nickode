import { AboutContent } from "@/components/about/AboutContent";
import { AboutSlider } from "@/components/about/AboutSlider";
import { AchievementsSection } from "@/components/achievements/AchievementsSection";
import { TitlesDivider } from "@/components/divider/TitlesDivider";
import { ExperienceSection } from "@/components/experience/ExperienceSection";
import { ContactSection } from "@/components/contact/ContactSection";
import { Hero } from "@/components/hero/Hero";
import { Narrator } from "@/components/narrator/Narrator";
import { ServicesSection } from "@/components/services/ServicesSection";
import { WorkSection } from "@/components/work/WorkSection";
import { Reveal } from "@/components/ui/Reveal";

export default function Home() {
  return (
    <>
      <Hero />
      <section id="about" className="relative">
        <AboutSlider>
          <AboutContent />
        </AboutSlider>
      </section>
      <TitlesDivider />
      <ServicesSection />
      <WorkSection />
      <AchievementsSection />
      <ExperienceSection />
      <ContactSection />
      <Reveal />
      <Narrator />
    </>
  );
}
