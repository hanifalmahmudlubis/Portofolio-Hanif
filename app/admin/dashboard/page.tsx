import Image from "next/image";
import Link from "next/link";
import {
  Award,
  Briefcase,
  FileInput,
  FolderKanban,
  MessageSquare,
  Plus,
  type LucideIcon,
} from "lucide-react";
import { requireAdminPage } from "@/lib/admin";
import { getDashboard, listProjects } from "@/lib/services/portfolio";
import { initials, projectCover } from "@/lib/project-cover";
import { projectsByCategory, technologyUsage } from "@/lib/insights";
import BarChart from "@/components/charts/BarChart";
export default async function Dashboard() {
  await requireAdminPage();
  const [data, projects] = await Promise.all([
    getDashboard(),
    listProjects(true),
  ]);
  const stats: {
    label: string;
    value: number;
    note: string;
    href: string;
    icon: LucideIcon;
    alert?: boolean;
  }[] = [
    {
      label: "Proyek",
      value: data.projects,
      note: `${data.published} publik · ${data.drafts} draft`,
      href: "/admin/projects",
      icon: FolderKanban,
    },
    {
      label: "Pengalaman",
      value: data.experiences,
      note: "Total pengalaman",
      href: "/admin/experience",
      icon: Briefcase,
    },
    {
      label: "Sertifikat",
      value: data.certificates,
      note: "Total sertifikat",
      href: "/admin/certificate",
      icon: Award,
    },
    {
      label: "Pesan baru",
      value: data.unreadMessages,
      note: "Belum dibaca",
      href: "/admin/messages",
      icon: MessageSquare,
      alert: data.unreadMessages > 0,
    },
  ];
  return (
    <>
      <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="admin-page-title">Ringkasan</h1>
          <p className="muted mt-2 text-sm">
            {data.published} proyek tampil di website
            {data.drafts > 0 && `, ${data.drafts} masih draft`}.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/admin/import-cv" className="button button-secondary">
            <FileInput size={16} /> Impor dari CV
          </Link>
          <Link href="/admin/projects/new" className="button button-primary">
            <Plus size={16} /> Tambah proyek
          </Link>
        </div>
      </div>
      <div className="admin-stats">
        {stats.map(({ icon: Icon, alert, ...item }) => (
          <Link
            key={item.href}
            href={item.href}
            className="admin-stat"
            data-alert={alert}
          >
            <span className="admin-stat-label">
              {item.label}
              <Icon size={18} strokeWidth={1.7} />
            </span>
            <span className="admin-stat-value">{item.value}</span>
            <span className="admin-stat-note">{item.note}</span>
          </Link>
        ))}
      </div>
      <div className="admin-board">
        <section className="admin-panel">
          <div className="mb-3 flex items-center justify-between gap-4">
            <h2 className="text-base font-semibold">Urutan proyek</h2>
            <Link
              href="/admin/projects"
              className="text-sm font-semibold text-brand hover:text-brand-deep"
            >
              Lihat semua
            </Link>
          </div>
          {data.recentProjects.length ? (
            data.recentProjects.map((project, index) => {
              const cover = projectCover(project);
              return (
                <Link
                  key={project.id}
                  href={`/admin/projects/${project.id}`}
                  className="admin-project-row"
                >
                  <span className="admin-order">{index + 1}</span>
                  <span className="admin-thumb">
                    {cover ? (
                      <Image src={cover} alt="" fill sizes="72px" />
                    ) : (
                      initials(project.title)
                    )}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[15px] font-semibold">
                      {project.title}
                    </span>
                    <span className="muted mt-0.5 block text-[13px]">
                      {project.category} · {project.year}
                    </span>
                  </span>
                  <span
                    className={`status ${project.published ? "" : "status-draft"}`}
                  >
                    {project.published ? "Publik" : "Draft"}
                  </span>
                </Link>
              );
            })
          ) : (
            <p className="muted text-sm">Belum ada proyek.</p>
          )}
        </section>
        {!!projects.length && (
          <div className="grid gap-[14px]">
            <div className="admin-panel">
              <BarChart
                title="Proyek per kategori"
                data={projectsByCategory(projects)}
                unit={["proyek", "proyek"]}
              />
            </div>
            <div className="admin-panel">
              <BarChart
                title="Teknologi paling sering dipakai"
                data={technologyUsage(projects, 5)}
                unit={["proyek", "proyek"]}
              />
            </div>
          </div>
        )}
      </div>
    </>
  );
}
