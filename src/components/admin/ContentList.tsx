"use client";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { Pencil, Search, FolderOpen, ArrowUpRight } from "lucide-react";
import { initials } from "@/lib/project-cover";
import DeleteButton from "./DeleteButton";
type Item = {
  id: string;
  title: string;
  subtitle: string;
  meta: string;
  published?: boolean;
  featured?: boolean;
  publicHref?: string;
  /** Place in the public order; the list must arrive in that order. */
  position?: number;
  image?: string | null;
};
const statuses = [
  ["all", "Semua"],
  ["published", "Publik"],
  ["draft", "Draft"],
] as const;
export default function ContentList({
  items,
  kind,
  emptyLabel,
}: {
  items: Item[];
  kind: "projects" | "experience" | "certificate";
  emptyLabel: string;
}) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("all");
  const [deleted, setDeleted] = useState<string[]>([]);
  const visible = items.filter(
    (item) =>
      !deleted.includes(item.id) &&
      `${item.title} ${item.subtitle}`
        .toLowerCase()
        .includes(query.toLowerCase()) &&
      (filter === "all" || item.published === (filter === "published")),
  );
  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <label className="relative w-full max-w-sm">
          <Search
            size={15}
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-mute"
          />
          <input
            aria-label="Cari konten"
            className="input !pl-10"
            placeholder="Cari judul atau kategori…"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        </label>
        {kind === "projects" && (
          <div className="admin-tabs" role="group" aria-label="Filter status">
            {statuses.map(([value, label]) => (
              <button
                key={value}
                type="button"
                aria-pressed={filter === value}
                onClick={() => setFilter(value)}
              >
                {label}
              </button>
            ))}
          </div>
        )}
      </div>
      <div className="admin-list">
        <table className="admin-table">
          <thead>
            <tr>
              {kind === "projects" && <th className="w-20">Urutan</th>}
              <th>Konten</th>
              <th>{kind === "projects" ? "Tahun" : "Periode"}</th>
              {kind === "projects" && <th>Status</th>}
              <th className="!text-right">Tindakan</th>
            </tr>
          </thead>
          <tbody>
            {visible.map((item) => (
              <tr key={item.id}>
                {kind === "projects" && (
                  <td>
                    <span className="admin-order">{item.position}</span>
                  </td>
                )}
                <td className="admin-list-main">
                  <div className="flex items-center gap-4">
                    {kind === "projects" && (
                      <span className="admin-thumb">
                        {item.image ? (
                          <Image src={item.image} alt="" fill sizes="72px" />
                        ) : (
                          initials(item.title)
                        )}
                      </span>
                    )}
                    <div className="min-w-0">
                      <Link
                        href={`/admin/${kind}/${item.id}`}
                        className="font-semibold hover:text-brand"
                      >
                        {item.title}
                      </Link>
                      <p className="muted mt-1 text-[13px]">
                        {item.subtitle}
                        {item.featured && (
                          <span className="ml-2 text-brand">· Unggulan</span>
                        )}
                      </p>
                    </div>
                  </div>
                </td>
                <td className="whitespace-nowrap text-[13px] tabular-nums text-ink-soft">
                  {item.meta}
                </td>
                {kind === "projects" && (
                  <td>
                    <span
                      className={`status ${item.published ? "" : "status-draft"}`}
                    >
                      <span className="h-1.5 w-1.5 rounded-full bg-current" />
                      {item.published ? "Dipublikasikan" : "Draft"}
                    </span>
                  </td>
                )}
                <td className="admin-list-actions">
                  <div className="flex justify-end gap-1.5">
                    {item.publicHref && (
                      <Link
                        href={item.publicHref}
                        target="_blank"
                        className="admin-action"
                        aria-label={`Lihat ${item.title}`}
                      >
                        <ArrowUpRight size={14} />
                      </Link>
                    )}
                    <Link
                      href={`/admin/${kind}/${item.id}`}
                      className="admin-action"
                    >
                      <Pencil size={13} />
                      Edit
                    </Link>
                    <DeleteButton
                      endpoint={`/api/${kind}/${item.id}`}
                      title={item.title}
                      iconOnly
                      onDeleted={() =>
                        setDeleted((previous) => [...previous, item.id])
                      }
                    />
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!visible.length && (
          <div className="p-12 text-center">
            <FolderOpen className="mx-auto mb-4 text-mute" size={30} />
            <p className="muted text-sm">
              {query || filter !== "all"
                ? "Tidak ada hasil yang cocok."
                : emptyLabel}
            </p>
            {(query || filter !== "all") && (
              <button
                className="mt-4 text-xs text-brand"
                onClick={() => {
                  setQuery("");
                  setFilter("all");
                }}
              >
                Reset filter
              </button>
            )}
          </div>
        )}
      </div>
      <p className="muted mt-4 text-[13px]" aria-live="polite">
        {visible.length} konten ditampilkan
      </p>
    </div>
  );
}
