"use client";

import { useEffect, useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { ArrowRight, CheckCircle, Loader2, Package } from "lucide-react";

function SuccessContent() {
  const searchParams = useSearchParams();
  const sessionId = searchParams.get("session_id");
  const [isLoading, setIsLoading] = useState(true);

  const [result, setResult] = useState(null);
  useEffect(() => {
    let active = true;
    fetch("/api/orders/verify", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ sessionId }),
    })
      .then(async (r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (active) setResult(data);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [sessionId]);
  if (!isLoading && !result)
    return (
      <div>
        Payment could not be confirmed.{" "}
        <Link className="text-indigo-600" href="/orders">
          Check your orders
        </Link>
      </div>
    );
  if (isLoading) {
    return (
      <div className="text-center">
        <Loader2 className="w-12 h-12 text-indigo-600 animate-spin mx-auto mb-4" />
        <p className="text-gray-600 dark:text-gray-400">
          Processing your order...
        </p>
      </div>
    );
  }

  return (
    <div className="max-w-md w-full bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-8 text-center border border-gray-200 dark:border-gray-700">
      <div className="w-20 h-20 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center mx-auto mb-6">
        <CheckCircle className="w-10 h-10 text-green-600 dark:text-green-400 " />
      </div>

      <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
        {result.demo
          ? "Demo order confirmed · No charge"
          : "Payment Successful!"}
      </h1>

      <p className="text-gray-600 dark:text-gray-400 mb-2">
        {result.demo
          ? "Saved to My Orders. No payment was taken and nothing will be shipped."
          : "Thank you for your purchase. Your order has been confirmed."}
      </p>

      {sessionId && (
        <p className="text-sm text-gray-700 dark:text-gray-500 mb-8">
          Session ID: <span className="font-mono">{sessionId.slice(-12)}</span>
        </p>
      )}

      <div className="flex flex-col sm:flex-row gap-4">
        <Link
          href="/orders"
          className="flex-1 inline-flex items-center justify-center gap-2 px-6 py-3 bg-indigo-600 text-white font-medium rounded-lg hover:bg-indigo-700 transition-colors"
        >
          <Package className="w-5 h-5" />
          View Orders
        </Link>

        <Link
          href="/products"
          className="flex-1 inline-flex items-center justify-center gap-2 px-6 py-3 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 font-medium rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
        >
          Continue Shopping
          <ArrowRight className="w-5 h-5" />
        </Link>
      </div>
    </div>
  );
}

function LoadingFallback() {
  return (
    <div className="text-center">
      <Loader2 className="w-12 h-12 text-indigo-600 mb-4" />
      <p className="text-gray-600 dark:text-gray-400">Loading...</p>
    </div>
  );
}

export default function SuccessPage() {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center p-4">
      <Suspense fallback={<LoadingFallback />}>
        <SuccessContent />
      </Suspense>
    </div>
  );
}
