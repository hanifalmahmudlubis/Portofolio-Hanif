import { requireAdmin } from "@/lib/admin";
import { apiHandler, readJson } from "@/lib/api/errors";
import {
  addProjectImages,
  deleteAllProjectImages,
  deleteProjectImage,
  setProjectCover,
} from "@/lib/services/images";
import { refreshPortfolio } from "@/lib/revalidate";
type Context = { params: Promise<{ id: string }> };
export const POST = (request: Request, context: Context) =>
  apiHandler(async () => {
    await requireAdmin(request);
    const images = await addProjectImages((await context.params).id, request);
    refreshPortfolio();
    return images;
  }, 201);
export const DELETE = (request: Request, context: Context) =>
  apiHandler(async () => {
    await requireAdmin(request);
    const { id } = await context.params;
    const query = new URL(request.url).searchParams;
    // Explicit flag, so a request that only forgot imageId never wipes the gallery.
    const result =
      query.get("all") === "1"
        ? await deleteAllProjectImages(id)
        : await deleteProjectImage(id, query.get("imageId"));
    refreshPortfolio();
    return result;
  });
export const PATCH = (request: Request, context: Context) =>
  apiHandler(async () => {
    await requireAdmin(request);
    const result = await setProjectCover(
      (await context.params).id,
      (await readJson(request)).imageId,
    );
    refreshPortfolio();
    return result;
  });
