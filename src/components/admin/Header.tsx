"use client";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { Menu, ArrowUpRight, ChevronRight } from "lucide-react";
const names: Record<string, string> = {
  dashboard: "Ringkasan",
  profile: "Foto intro",
  cv: "CV",
  "import-cv": "Impor dari CV",
  projects: "Proyek",
  experience: "Pengalaman",
  certificate: "Sertifikat",
  messages: "Pesan masuk",
};
export default function Header({
  open,
  onMenu,
}: {
  open: boolean;
  onMenu: () => void;
}) {
  const [, , section, item] = usePathname().split("/");
  const name = names[section] || "Konten";
  return (
    <header className="admin-topbar">
      <div className="flex items-center gap-3">
        <button
          onClick={onMenu}
          aria-label="Buka navigasi admin"
          aria-expanded={open}
          aria-controls="admin-navigation"
          className="icon-button lg:hidden"
        >
          <Menu size={20} />
        </button>
        <span className="admin-crumb">
          {item ? (
            <>
              <Link href={`/admin/${section}`}>{name}</Link>
              <ChevronRight size={14} aria-hidden="true" />
              <strong>{item === "new" ? "Tambah" : "Edit"}</strong>
            </>
          ) : (
            <strong>{name}</strong>
          )}
        </span>
      </div>
      <Link href="/" target="_blank" className="admin-action">
        Lihat situs <ArrowUpRight size={14} />
      </Link>
    </header>
  );
}
