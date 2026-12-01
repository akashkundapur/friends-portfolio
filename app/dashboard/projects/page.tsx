import { CollectionPage } from "@/components/dashboard/collection-page";

export default function ProjectsPage() {
  return (
    <CollectionPage
      table="projects"
      title="Projects"
      description="Tap the pencil on a project to change its picture, live link, code link and tags. Drag to reorder."
    />
  );
}
