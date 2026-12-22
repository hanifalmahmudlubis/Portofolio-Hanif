import { requireAdminPage } from "@/lib/admin";
import { listProjects, listTechnologies } from "@/lib/services/portfolio";
import ProjectForm from "@/components/admin/ProjectForm";
import PageHeading from "@/components/admin/PageHeading";
export default async function Page() {
  await requireAdminPage();
  const [projects, technologies] = await Promise.all([
    listProjects(true),
    listTechnologies(),
  ]);
  const positions = projects.length + 1;
  return (
    <>
      <PageHeading
        title="Tambah proyek"
        description="Dari ide menjadi karya. Bagikan cerita dan hasilnya."
        back="/admin/projects"
      />
      <ProjectForm
        technologies={technologies}
        position={positions}
        positions={positions}
      />
    </>
  );
}
