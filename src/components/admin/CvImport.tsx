"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { FileUp, Upload } from "lucide-react";
import type { TextItem } from "pdfjs-dist/types/src/display/api";
import { api, errorMessage } from "@/lib/api-client";
import { parseCv, pdfLines, type ImportedCv } from "@/lib/cv-import";
import type { ImportPlan } from "@/lib/services/cv-import";

const MAX_PDF = 5 * 1024 * 1024;
type ListKey = "experiences" | "projects" | "certificates";
const lists: { key: ListKey; title: string }[] = [
  { key: "experiences", title: "Pengalaman" },
  { key: "projects", title: "Proyek" },
  { key: "certificates", title: "Sertifikat" },
];

async function readPdf(file: File) {
  const pdfjs = await import("pdfjs-dist");
  pdfjs.GlobalWorkerOptions.workerSrc = new URL(
    "pdfjs-dist/build/pdf.worker.min.mjs",
    import.meta.url,
  ).toString();
  const task = pdfjs.getDocument({
    data: new Uint8Array(await file.arrayBuffer()),
    useSystemFonts: true,
    useWasm: false,
  });
  try {
    const document = await task.promise;
    const pages = [];
    for (let number = 1; number <= document.numPages; number++) {
      const { items } = await (await document.getPage(number)).getTextContent();
      pages.push(
        items
          .filter(
            (item): item is TextItem => "str" in item && !!item.str.trim(),
          )
          .map((item) => ({
            text: item.str,
            x: item.transform[4],
            y: item.transform[5],
          })),
      );
    }
    return parseCv(pdfLines(pages));
  } finally {
    await task.destroy();
  }
}

export default function CvImport() {
  const router = useRouter();
  const [cv, setCv] = useState<ImportedCv | null>(null);
  const [plan, setPlan] = useState<ImportPlan | null>(null);
  const [skip, setSkip] = useState<Set<string>>(new Set());
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

  async function choose(file: File | undefined) {
    if (!file) return;
    setError("");
    setDone(false);
    setPlan(null);
    setSkip(new Set());
    if (file.type !== "application/pdf" || file.size > MAX_PDF)
      return setError("Pilih file PDF CV dengan ukuran maksimal 5 MB.");
    setBusy(true);
    try {
      const parsed = await readPdf(file);
      if (!parsed.experiences.length && !parsed.projects.length)
        throw new Error(
          "Tidak ada pengalaman atau proyek yang terbaca. Pastikan PDF berisi teks (bukan hasil scan) dengan judul bagian seperti EXPERIENCE dan PROJECTS.",
        );
      setCv(parsed);
      setPlan(
        await api<ImportPlan>("/api/admin/cv/import", {
          method: "POST",
          body: JSON.stringify({ cv: parsed, apply: false }),
        }),
      );
    } catch (error) {
      setError(errorMessage(error));
    } finally {
      setBusy(false);
    }
  }

  function selected(): ImportedCv {
    const keep = (key: string) => !skip.has(key);
    return {
      profile: keep("profile") ? cv!.profile : {},
      skills: keep("skills") ? cv!.skills : [],
      softSkills: keep("skills") ? cv!.softSkills : [],
      languages: keep("skills") ? cv!.languages : [],
      experiences: cv!.experiences.filter((_, i) => keep(`experiences.${i}`)),
      projects: cv!.projects.filter((_, i) => keep(`projects.${i}`)),
      certificates: cv!.certificates.filter((_, i) =>
        keep(`certificates.${i}`),
      ),
    };
  }

  async function apply() {
    setBusy(true);
    setError("");
    try {
      await api("/api/admin/cv/import", {
        method: "POST",
        body: JSON.stringify({ cv: selected(), apply: true }),
      });
      setDone(true);
      setPlan(null);
      router.refresh();
    } catch (error) {
      setError(errorMessage(error));
    } finally {
      setBusy(false);
    }
  }

  const toggle = (key: string) =>
    setSkip((current) => {
      const next = new Set(current);
      if (!next.delete(key)) next.add(key);
      return next;
    });
  // Plain render helpers (not components) so a toggle keeps keyboard focus.
  const check = (id: string, children: React.ReactNode) => (
    <label className="flex items-start gap-3 py-2">
      <input
        type="checkbox"
        className="mt-1"
        checked={!skip.has(id)}
        onChange={() => toggle(id)}
      />
      <span>{children}</span>
    </label>
  );

  return (
    <div className="max-w-3xl space-y-6">
      {error && (
        <p className="notice notice-error" role="alert">
          {error}
        </p>
      )}
      {done && (
        <p className="notice" role="status">
          Data CV sudah diterapkan ke website. Periksa hasilnya di halaman
          Proyek dan Pengalaman; foto proyek baru bisa ditambahkan dari sana.
        </p>
      )}
      <section className="admin-panel space-y-3">
        <h2 className="font-semibold">1. Unggah CV (PDF)</h2>
        <p className="muted text-sm">
          Gunakan PDF berbasis teks dengan format seperti CV yang diunduh dari
          halaman CV: bagian PROFIL, EXPERIENCE, PROJECTS, CERTIFICATIONS, dan
          SKILLS. File dibaca di browser; hanya hasil bacaannya yang dikirim.
        </p>
        <label className="button button-secondary w-fit cursor-pointer">
          <FileUp size={16} />
          {busy && !plan ? "Membaca CV…" : "Pilih file PDF"}
          <input
            type="file"
            accept="application/pdf"
            className="sr-only"
            disabled={busy}
            onChange={(event) => {
              void choose(event.target.files?.[0]);
              event.target.value = "";
            }}
          />
        </label>
      </section>

      {plan && cv && (
        <section className="admin-panel space-y-5">
          <div>
            <h2 className="font-semibold">2. Periksa perubahan</h2>
            <p className="muted text-sm">
              Hapus centang untuk melewati item. Data yang sudah ada dicocokkan
              berdasarkan nama perusahaan atau judul; deskripsi website dan foto
              tidak diubah, dan tidak ada data yang dihapus.
            </p>
          </div>
          <div>
            <h3 className="font-medium">Profil</h3>
            {check(
              "profile",
              plan.profile.length
                ? `Perbarui: ${plan.profile.join(", ")}`
                : "Tidak ada perubahan profil",
            )}
          </div>
          {plan.skills && (
            <div>
              <h3 className="font-medium">Keahlian, soft skills & bahasa</h3>
              {check(
                "skills",
                <>
                  Tampilkan {plan.skills.shown.length} keahlian dari CV
                  {plan.skills.hidden.length > 0 && (
                    <small className="muted block">
                      Disembunyikan dari bagian Skills (tetap ada di proyek):{" "}
                      {plan.skills.hidden.join(", ")}
                    </small>
                  )}
                </>,
              )}
            </div>
          )}
          {lists.map(({ key, title }) => (
            <div key={key}>
              <h3 className="font-medium">
                {title} ({plan[key].length})
              </h3>
              {plan[key].map((item, index) => (
                <div key={index}>
                  {check(
                    `${key}.${index}`,
                    <>
                      {item.label}
                      <span className="tag ml-2">
                        {item.action === "create" ? "baru" : "perbarui"}
                      </span>
                    </>,
                  )}
                </div>
              ))}
            </div>
          ))}
          <div className="flex justify-end">
            <button
              onClick={() => void apply()}
              disabled={busy}
              className="button button-primary"
            >
              <Upload size={16} />
              {busy ? "Menerapkan…" : "Terapkan ke website"}
            </button>
          </div>
        </section>
      )}
    </div>
  );
}
