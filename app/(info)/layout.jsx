import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import Footer from "@/components/layout/Footer";

export default function InfoLayout({ children }) {
  return (
    <div className="bg-slate-50 text-slate-900 dark:bg-gray-900 dark:text-white">
      <div className="mx-auto max-w-3xl px-5 py-10 sm:py-16">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm font-medium text-indigo-700 hover:underline dark:text-indigo-300"
        >
          <ArrowLeft size={16} /> Back to home
        </Link>
        <article className="panel mt-6 border-t-4 border-t-indigo-500 sm:p-10 [&_h1]:text-3xl [&_h1]:font-bold [&_h1]:tracking-tight [&_h2]:mt-7 [&_h2]:text-lg [&_h2]:font-semibold [&_p]:mt-2 [&_p]:leading-7 [&_p]:text-slate-600 dark:[&_p]:text-slate-300">
          {children}
        </article>
      </div>
      <Footer />
    </div>
  );
}
