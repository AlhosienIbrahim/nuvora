import Link from "next/link";
import { ShoppingBag } from "lucide-react";

export default function Footer() {
  return (
    <footer className="border-t border-slate-800 bg-slate-900 px-5 pt-10 pb-24 text-slate-300 dark:bg-slate-950 lg:pb-10 lg:pr-28">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-5 lg:flex-row">
        <Link
          href="/"
          className="flex items-center gap-3 text-lg font-bold text-white"
        >
          <ShoppingBag className="size-9 rounded-lg bg-linear-to-br from-indigo-500 to-purple-600 p-2" />
          Nuvora
        </Link>
        <nav
          aria-label="Footer"
          className="flex flex-wrap justify-center gap-x-6 gap-y-1 text-sm [&_a]:py-2 [&_a:hover]:text-white [&_a:hover]:underline"
        >
          <Link href="/products">Products</Link>
          <Link href="/privacy">Privacy Policy</Link>
          <Link href="/terms">Terms of Service</Link>
        </nav>
        <small>© {new Date().getFullYear()} Nuvora. All rights reserved.</small>
      </div>
    </footer>
  );
}
