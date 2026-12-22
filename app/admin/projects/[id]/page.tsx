import { notFound } from "next/navigation";
import { requireAdminPage } from "@/lib/admin";
import { listProjects, listTechnologies } from "@/lib/services/portfolio";
import ProjectForm from "@/components/admin/ProjectForm";
import PageHeading from "@/components/admin/PageHeading";
export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireAdminPage();
  const { id } = await params;
  const [projects, technologies] = await Promise.all([
    listProjects(true),
    listTechnologies(),
  ]);
  const index = projects.findIndex((item) => item.id === id);
  if (index < 0) notFound();
  return (
    <>
      <PageHeading
        title="Edit proyek"
        description="Perbarui detail karya, gambar, dan publikasi Anda."
        back="/admin/projects"
      />
      <ProjectForm
        project={projects[index]}
        technologies={technologies}
        position={index + 1}
        positions={projects.length}
      />
    </>
  );
}
