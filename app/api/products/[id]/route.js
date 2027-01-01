import { api, fail } from "@/lib/api";
import Product from "@/models/Product";
import { productInput } from "@/lib/productInput";
export const GET = api(
  "public",
  async ({ id }) =>
    (await Product.findOne({ _id: id, isActive: true })) ||
    fail(404, "Product unavailable"),
);
export const PUT = api(
  "admin",
  async ({ request, id }) =>
    (await Product.findByIdAndUpdate(id, await productInput(request), {
      returnDocument: "after",
      runValidators: true,
    })) || fail(404, "Product unavailable"),
);
export const DELETE = api(
  "admin",
  async ({ id }) =>
    (await Product.findByIdAndDelete(id)) || fail(404, "Product unavailable"),
);
