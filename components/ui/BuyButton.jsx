"use client";
import { checkoutNotice } from "@/lib/checkoutNotice";
import { ShoppingCart } from "lucide-react";
import { useAuth } from "@/components/providers/AuthProvider";
import { useEffect, useState } from "react";
import Link from "next/link";
import { request } from "@/lib/request";
export default function BuyButton({ productId }) {
  const { isAuthenticated, isLoading } = useAuth();
  const [mode, setMode] = useState(null);
  const demo = mode?.demo;
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => {
    if (isAuthenticated)
      request("/api/orders/checkout")
        .then(setMode)
        .catch((e) => setError(e.message));
  }, [isAuthenticated]);
  async function buy() {
    setBusy(true);
    try {
      const data = await request("/api/orders/checkout", "POST", {
        productId,
        simulate: demo,
      });
      window.location.assign(data.url);
    } catch (e) {
      setError(e.message);
      setBusy(false);
    }
  }
  if (!isLoading && !isAuthenticated)
    return (
      <Link className="store-button" href="/auth/login">
        Sign in to buy
      </Link>
    );
  return (
    <>
      <button
        className="store-button w-full py-4 text-lg shadow-lg"
        disabled={busy || !mode?.available}
        onClick={buy}
      >
        <ShoppingCart size={22} />
        {busy
          ? "Processing…"
          : !mode
            ? "Checking checkout…"
            : !mode.available
              ? "Checkout unavailable"
              : mode.test
                ? "Continue to Stripe"
                : demo
                  ? "Place demo order · No charge"
                  : "Buy Now"}
      </button>
      {mode?.test && mode.available && (
        <p className="mt-3 text-sm leading-relaxed text-gray-600 dark:text-gray-300">
          {checkoutNotice}
        </p>
      )}
      {demo && (
        <p className="mt-2 text-sm">
          Simulation only. No card required and nothing will be shipped.
        </p>
      )}
      <p role="alert">{error}</p>
    </>
  );
}
