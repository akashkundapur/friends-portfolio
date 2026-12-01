import { Section } from "@/components/sections/section";
import { SkillsBento } from "@/components/sections/skills-bento";
import { SkillsSphere } from "@/components/sections/skills-sphere";
import type { Skill, SkillsStyle } from "@/lib/types";

export function Skills({ skills, style }: { skills: Skill[]; style: SkillsStyle }) {
  return (
    <Section id="skills" title="Skills">
      {style === "sphere" ? <SkillsSphere skills={skills} /> : <SkillsBento skills={skills} />}
    </Section>
  );
}
