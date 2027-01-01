import { pageSize, pageBounds } from "@/lib/catalogPage";
import { api } from "@/lib/api";
import Product from "@/models/Product";
import { productInput } from "@/lib/productInput";
import { previews, samplePage } from "@/lib/catalogPreview";

const liveCatalog = api("public", async ({ request }) => {
  const params = new URL(request.url).searchParams;
  const filter = { isActive: true };
  if (!params.has("page")) return Product.find(filter).sort({ _id: -1 });
  const q = (params.get("q") || "").trim().slice(0, 80);
  if (q) {
    const literal = q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    filter.$or = ["title", "category", "description"].map((key) => ({
      [key]: new RegExp(literal, "i"),
    }));
  }
  const bounds = pageBounds(
    await Product.countDocuments(filter),
    params.get("page"),
  );
  const items = await Product.find(filter)
    .sort({ _id: -1 })
    .skip(bounds.offset)
    .limit(pageSize)
    .lean();
  return { ...bounds, items };
});
export function GET(request, context) {
  if (process.env.CATALOG_ONLY !== "true") return liveCatalog(request, context);
  const params = new URL(request.url).searchParams;
  const query = (params.get("q") || "").trim().slice(0, 80);
  return Response.json(
    params.has("page") ? samplePage(query, params.get("page")) : previews,
  );
}

export const POST = api("admin", async ({ request }) =>
  Product.create(await productInput(request)),
);
