import { api } from "@/lib/api";
import Product from "@/models/Product";
import { productInput } from "@/lib/productInput";
export const GET = api("public", () =>
  Product.find({ isActive: true }).sort({ _id: -1 }),
);
export const POST = api("admin", async ({ request }) =>
  Product.create(await productInput(request)),
);
