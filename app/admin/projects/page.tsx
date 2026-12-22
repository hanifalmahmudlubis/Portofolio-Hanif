import { requireAdminPage } from "@/lib/admin";
import { projectCover } from "@/lib/project-cover";
import { listProjects } from "@/lib/services/portfolio";

import PageHeading from "@/components/admin/PageHeading";
import ContentList from "@/components/admin/ContentList";
export default async function Page() {
  await requireAdminPage();
  const items = await listProjects(true);
  return (
    <>
      <PageHeading
        title="Proyek"
        description="Kelola karya, urutan tampil, dan status publikasinya."
        action={{ href: "/admin/projects/new", label: "Tambah proyek" }}
      />
      <ContentList
        kind="projects"
        emptyLabel="Belum ada proyek. Mulai dengan menambahkan karya pertama."
        items={items.map((item, index) => ({
          id: item.id,
          title: item.title,
          subtitle: item.category,
          meta: String(item.year),
          position: index + 1,
          image: projectCover(item),
          published: item.published,
          featured: item.featured,
          publicHref: item.published ? `/projects/${item.slug}` : undefined,
        }))}
      />
    </>
  );
}
