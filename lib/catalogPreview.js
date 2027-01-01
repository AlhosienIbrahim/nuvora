import catalog from "./catalog.json";
import { pageBounds, pageSize } from "./catalogPage";
export const previews = catalog.map(
  ({ title, description, category, imageUrl, currency, price }) => ({
    _id: "preview-" + imageUrl.split("/").pop().split(".")[0],
    preview: true,
    title,
    description,
    category,
    imageUrl,
    currency,
    price,
  }),
);
export function samplePage(query, requested) {
  const matches = previews.filter((p) =>
    [p.title, p.category, p.description].some((v) =>
      v.toLowerCase().includes(query.toLowerCase()),
    ),
  );
  const bounds = pageBounds(matches.length, requested);
  return {
    ...bounds,
    items: matches.slice(bounds.offset, bounds.offset + pageSize),
    preview: true,
  };
}
