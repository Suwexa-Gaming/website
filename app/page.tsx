import { ContactSection } from "@/components/sections/ContactSection";
import { FeaturedGames } from "@/components/sections/FeaturedGames";
import { Hero } from "@/components/sections/Hero";
import { NewsSection } from "@/components/sections/NewsSection";
import { Philosophy } from "@/components/sections/Philosophy";
import { Showcase } from "@/components/sections/Showcase";
import { StudioIntro } from "@/components/sections/StudioIntro";
import { TableAct } from "@/components/sections/TableAct";

export default function Home() {
  return (
    <>
      <Hero />
      <TableAct />
      <StudioIntro />
      <FeaturedGames />
      <Showcase />
      <Philosophy />
      <NewsSection />
      <ContactSection />
    </>
  );
}
