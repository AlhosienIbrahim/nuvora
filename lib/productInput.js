import { fail } from "./api";
export async function productInput(request) {
  const {
    title,
    description,
    imageUrl,
    category,
    price,
    stock,
    isActive,
    currency = "USD",
  } = await request.json();
  if (
    ![title, description, imageUrl, category].every(
      (x) => typeof x === "string" && x.trim(),
    ) ||
    !/^(https:\/\/|\/(?!\/))/.test(imageUrl) ||
    title.length > 150 ||
    description.length > 5000 ||
    category.length > 80 ||
    imageUrl.length > 2048 ||
    price > 999999.99 ||
    !Number.isSafeInteger(stock) ||
    stock < 0 ||
    !Number.isFinite(price) ||
    price < 0.5 ||
    Number(price.toFixed(2)) !== price ||
    typeof isActive !== "boolean" ||
    currency !== "USD"
  )
    fail(400, "Check product fields, USD price and image URL");
  return {
    title,
    description,
    imageUrl,
    category,
    price,
    stock,
    isActive,
    currency,
  };
}
