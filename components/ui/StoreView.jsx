"use client";
import { useState, useEffect } from "react";
import { request } from "@/lib/request";
import { ArrowLeft, Loader2 } from "lucide-react";
import Link from "next/link";
export default function StoreView({
  title,
  subtitle,
  url,
  children,
  icon: Icon,
  actions,
  badge,
  narrow = false,
  back = false,
}) {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    let active = true;
    request(url)
      .then((d) => {
        if (active) setData(d);
      })
      .catch((e) => {
        if (active) setError(e.message);
      });
    return () => {
      active = false;
    };
  }, [url]);
  async function mutate(path, method, body) {
    setBusy(true);
    setError("");
    try {
      await request(path, method, body);
      setData(await request(url));
      return true;
    } catch (e) {
      setError(e.message);
      return false;
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="min-h-screen bg-gray-50 text-gray-900 dark:bg-gray-900 dark:text-white">
      <header className="bg-linear-to-r from-indigo-600 to-purple-600 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          {back && (
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-2 text-indigo-100 hover:text-white mb-4"
            >
              <ArrowLeft size={16} /> Back to Dashboard
            </Link>
          )}
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <div
                className={
                  "flex flex-wrap items-center gap-3 " +
                  (back ? "mb-2" : "mb-4")
                }
              >
                <Icon size={40} />
                <h1 className="text-3xl font-bold">{title}</h1>
                {data && badge?.(data)}
              </div>
              <p className={"text-indigo-100 " + (back ? "" : "text-lg")}>
                {subtitle}
              </p>
            </div>
            {data && actions?.(data, mutate, busy)}
          </div>
        </div>
      </header>
      <div
        className={
          (narrow ? "max-w-3xl space-y-3" : "max-w-7xl space-y-8") +
          " mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-28"
        }
      >
        {error && (
          <p role="alert" className="text-red-500">
            {error}
          </p>
        )}
        {data
          ? children(data, mutate, busy, error)
          : !error && (
              <Loader2
                aria-label="Loading"
                className="mx-auto animate-spin text-indigo-600"
                size={32}
              />
            )}
      </div>
    </div>
  );
}
