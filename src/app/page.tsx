import Hero from "@/components/sections/Hero";
import AgenticWorkflow from "@/components/sections/AgenticWorkflow";
import Skills from "@/components/sections/Skills";
import Experience from "@/components/sections/Experience";
import Projects from "@/components/sections/Projects";
import Contact from "@/components/sections/Contact";

export default function Home() {
  return (
    <>
      <Hero />
      <AgenticWorkflow />
      <Skills />
      <Experience />
      <Projects />
      <Contact />
    </>
  );
}
