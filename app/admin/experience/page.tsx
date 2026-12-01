import { requireAdminPage } from "@/lib/admin";
import { listExperiences } from "@/lib/services/portfolio";
import { formatMonth } from "@/lib/site";
import PageHeading from "@/components/admin/PageHeading";
import ContentList from "@/components/admin/ContentList";
export default async function Page() {
  await requireAdminPage();
  const items = await listExperiences();
  return (
    <>
      <PageHeading
        title="Pengalaman"
        description="Ceritakan perjalanan profesional, kontribusi, dan dokumentasi Anda."
        action={{ href: "/admin/experience/new", label: "Tambah pengalaman" }}
      />
      <ContentList
        kind="experience"
        emptyLabel="Belum ada pengalaman. Tambahkan perjalanan profesional Anda."
        items={items.map((item) => ({
          id: item.id,
          title: item.position,
          subtitle: item.company,
          meta: `${formatMonth(item.startDate)} — ${item.endDate ? formatMonth(item.endDate) : "Sekarang"}`,
        }))}
      />
    </>
  );
}
