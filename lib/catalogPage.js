export const pageSize = 4;
export function pageNumber(value) {
  const n = Number(value);
  return Number.isSafeInteger(n) && n > 0 ? n : 1;
}
export function pageBounds(total, requested) {
  const pages = Math.max(1, Math.ceil(total / pageSize));
  const page = Math.min(pageNumber(requested), pages);
  return { total, pages, page, offset: (page - 1) * pageSize };
}
