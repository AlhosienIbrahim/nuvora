import { api } from "@/lib/api";
import Product from "@/models/Product";
export const GET = api("admin", () => Product.find().sort({ _id: -1 }));
