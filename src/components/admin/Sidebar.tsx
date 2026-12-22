"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import {
  LayoutDashboard,
  FolderKanban,
  Briefcase,
  Award,
  MessageSquare,
  LogOut,
  X,
  UserRound,
  FileText,
  ShieldCheck,
  FileInput,
} from "lucide-react";
const navigation = [
  {
    label: "",
    items: [
      { title: "Ringkasan", href: "/admin/dashboard", icon: LayoutDashboard },
    ],
  },
  {
    label: "Konten",
    items: [
      { title: "Proyek", href: "/admin/projects", icon: FolderKanban },
      { title: "Pengalaman", href: "/admin/experience", icon: Briefcase },
      { title: "Sertifikat", href: "/admin/certificate", icon: Award },
      { title: "Foto intro", href: "/admin/profile", icon: UserRound },
    ],
  },
  {
    label: "Curriculum vitae",
    items: [
      { title: "CV", href: "/admin/cv", icon: FileText },
      { title: "Impor dari CV", href: "/admin/import-cv", icon: FileInput },
    ],
  },
  {
    label: "Lainnya",
    items: [
      { title: "Pesan masuk", href: "/admin/messages", icon: MessageSquare },
      { title: "Sesi browser", href: "/admin/session", icon: ShieldCheck },
    ],
  },
];
export default function Sidebar({
  open,
  close,
}: {
  open: boolean;
  close: () => void;
}) {
  const pathname = usePathname();
  return (
    <aside id="admin-navigation" className="admin-sidebar" data-open={open}>
      <div className="flex min-h-11 items-center justify-between">
        <Link href="/admin/dashboard" onClick={close} className="brand px-3">
          Hanif<span className="dot">.</span>
        </Link>
        <button
          onClick={close}
          className="rounded-full p-2 text-[#e9dfd2] hover:bg-white/10 lg:hidden"
          aria-label="Tutup menu"
        >
          <X size={18} />
        </button>
      </div>
      <nav aria-label="Navigasi admin" className="admin-nav">
        {navigation.map(({ label, items }) => (
          <div key={label}>
            {label && <p className="admin-sidebar-label">{label}</p>}
            {items.map(({ title, href, icon: Icon }) => (
              <Link
                key={href}
                href={href}
                onClick={close}
                className="admin-nav-link"
                aria-current={pathname.startsWith(href) ? "page" : undefined}
              >
                <Icon size={17} strokeWidth={1.7} />
                {title}
              </Link>
            ))}
          </div>
        ))}
      </nav>
      <div className="border-t border-white/10 pt-3">
        <button
          onClick={() => signOut({ callbackUrl: "/admin/login" })}
          className="admin-nav-link w-full"
        >
          <LogOut size={17} strokeWidth={1.7} />
          Keluar
        </button>
      </div>
    </aside>
  );
}
