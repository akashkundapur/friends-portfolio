import { CollectionPage } from "@/components/dashboard/collection-page";

export default function ProjectsPage() {
  return (
    <CollectionPage
      table="projects"
      title="Projects"
      description="The things you have built. Drag to reorder."
    />
  );
}
