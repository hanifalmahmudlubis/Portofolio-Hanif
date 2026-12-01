import { requireAdminPage } from "@/lib/admin";
import PageHeading from "@/components/admin/PageHeading";
import CvImport from "@/components/admin/CvImport";

export default async function ImportCvPage() {
  await requireAdminPage();
  return (
    <>
      <PageHeading
        title="Impor dari CV"
        description="Perbarui proyek, pengalaman, sertifikat, dan keahlian website dari file CV terbaru"
      />
      <CvImport />
    </>
  );
}
