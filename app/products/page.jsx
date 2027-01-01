"use client";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { pageNumber } from "@/lib/catalogPage";
import { samplePage } from "@/lib/catalogPreview";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useEffect, useState } from "react";
import Link from "next/link";
import { Search, Package, ShoppingBag, Loader2 } from "lucide-react";
import ProductCard from "@/components/ui/ProductCard";

function ProductsContent() {
  const params = useSearchParams();
  const searchQuery = (params.get("q") || "").slice(0, 80);
  const [input, setInput] = useState(searchQuery);
  useEffect(() => {
    const restore = () =>
      setInput(new URLSearchParams(location.search).get("q") || "");
    window.addEventListener("popstate", restore);
    return () => window.removeEventListener("popstate", restore);
  }, []);
  const q = searchQuery.trim();
  const requested = pageNumber(params.get("page"));
  const [result, setResult] = useState(null);
  const href = (n) =>
    "/products?" +
    new URLSearchParams({ page: String(n), ...(q ? { q } : {}) });
  const url =
    "/api/products?" + new URLSearchParams({ page: String(requested), q });
  const current = result?.url === url ? result : null;
  useEffect(() => {
    const controller = new AbortController();
    const preview = () => {
      if (!controller.signal.aborted)
        setResult({ ...samplePage(q, requested), url });
    };
    const fallback = setTimeout(preview, 1800);
    const timer = setTimeout(
      async () => {
        try {
          const response = await fetch(url, { signal: controller.signal });
          if (!response.ok) throw new Error();
          const data = await response.json();
          if (!controller.signal.aborted) setResult({ ...data, url });
        } catch {
          preview();
        } finally {
          clearTimeout(fallback);
        }
      },
      q ? 230 : 0,
    );
    return () => {
      controller.abort();
      clearTimeout(timer);
      clearTimeout(fallback);
    };
  }, [url, q, requested]);
  function search(value) {
    setInput(value);
    const params = new URLSearchParams();
    if (value) params.set("q", value);
    window.history.replaceState(
      null,
      "",
      value ? "/products?" + params : "/products",
    );
  }
  const { items = [], total = 0, pages = 1, page = 1 } = current || {};
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="bg-linear-to-r from-indigo-600 to-purple-600 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3 mb-4">
            <ShoppingBag className="w-10 h-10" />
            <h1 className="text-3xl font-bold">Products</h1>
          </div>

          <p className="text-indigo-100 text-lg">
            Discover our collection of premium products
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              aria-label="Search products"
              maxLength={80}
              value={input}
              onChange={(e) => search(e.target.value)}
              placeholder="Search products..."
              className="w-full pl-10 pr-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500"
            />
          </div>
        </div>
        <div className="mt-4 text-gray-600 dark:text-gray-400">
          <span aria-live="polite">
            {current
              ? total + " " + (total === 1 ? "product" : "products") + " found"
              : "Searching…"}
          </span>
          {current?.preview && (
            <p className="mt-2 text-amber-700 dark:text-amber-300">
              Sample catalog · Live inventory is temporarily unavailable.
            </p>
          )}
        </div>
      </div>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-28">
        {!current ? (
          <Loader2 className="mx-auto animate-spin text-indigo-600" />
        ) : items.length === 0 ? (
          <div className="text-center py-16">
            <Package className="w-16 h-16 text-gray-300 mx-auto mb-4 " />
            <h3 className="text-xl font-semibold text-gray-700 mb-2">
              No products found
            </h3>
            <p className="text-gray-500">Try adjusting your search criteria</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {items.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        )}
        {pages > 1 && (
          <nav
            aria-label="Product pages"
            className="mt-10 flex items-center justify-center gap-2"
          >
            {page > 1 && (
              <Link
                className="p-2"
                aria-label="Previous page"
                href={href(page - 1)}
              >
                <ChevronLeft />
              </Link>
            )}
            {Array.from(new Set([1, page - 1, page, page + 1, pages]))
              .filter((n) => n > 0 && n <= pages)
              .map((n) => (
                <Link
                  key={n}
                  aria-label={"Page " + n}
                  aria-current={page === n ? "page" : undefined}
                  href={href(n)}
                  className={
                    "grid place-items-center size-10 rounded-xl text-sm font-semibold " +
                    (page === n
                      ? "bg-indigo-600 text-white"
                      : "bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 hover:text-indigo-500")
                  }
                >
                  {n}
                </Link>
              ))}
            {page < pages && (
              <Link
                className="p-2"
                aria-label="Next page"
                href={href(page + 1)}
              >
                <ChevronRight />
              </Link>
            )}
          </nav>
        )}
      </div>
    </div>
  );
}

export default function ProductsPage() {
  return (
    <Suspense fallback={<Loader2 className="mx-auto animate-spin" />}>
      <ProductsContent />
    </Suspense>
  );
}
