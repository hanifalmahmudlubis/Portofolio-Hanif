import { requireAdmin } from "@/lib/admin";
import { apiHandler, readJson } from "@/lib/api/errors";
import { importCv, importInput } from "@/lib/services/cv-import";
import { refreshPortfolio } from "@/lib/revalidate";

/** { cv, apply: false } previews what would change; { cv, apply: true } writes it. */
export const POST = (request: Request) =>
  apiHandler(async () => {
    await requireAdmin(request);
    const body = await readJson(request);
    const plan = await importCv(importInput(body), body.apply === true);
    if (body.apply === true) refreshPortfolio();
    return plan;
  });
