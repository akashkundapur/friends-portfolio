import { CollectionPage } from "@/components/dashboard/collection-page";

export default function SkillsPage() {
  return (
    <CollectionPage
      table="skills"
      title="Skills"
      description="What you're good at. Drag to reorder; the first ones show most prominently."
    />
  );
}
