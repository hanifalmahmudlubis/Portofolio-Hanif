import Link from "next/link";
import { ArrowLeft, Plus } from "lucide-react";
export default function PageHeading({
  title,
  description,
  back,
  action,
}: {
  title: string;
  description?: string;
  back?: string;
  action?: { href: string; label: string };
}) {
  return (
    <div className="mb-7">
      {back && (
        <Link href={back} className="detail-back mb-3">
          <ArrowLeft size={14} />
          Kembali
        </Link>
      )}
      <div className="flex flex-wrap items-end justify-between gap-5">
        <div>
          <h1 className="admin-page-title">{title}</h1>
          {description && (
            <p className="muted mt-2 max-w-2xl text-sm leading-6">
              {description}
            </p>
          )}
        </div>
        {action && (
          <Link href={action.href} className="button button-primary">
            <Plus size={15} />
            {action.label}
          </Link>
        )}
      </div>
    </div>
  );
}
