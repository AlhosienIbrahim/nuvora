export const metadata = {
  title: "Terms of Service | Nuvora",
  description: "A short guide to using Nuvora and placing test orders.",
};

export default function Terms() {
  return (
    <>
      <h1>Terms of Service</h1>
      <p>
        Nuvora is a demo store. You can browse products, try checkout and follow
        an order from your account.
      </p>
      <h2>Products and prices</h2>
      <p>
        Product listings, prices and stock levels are examples. No items are for
        sale or delivery.
      </p>
      <h2>Test payments</h2>
      <p>
        Checkout runs in Stripe’s test environment. Use test cards only. A
        confirmation means your demo order was saved. No money changes hands and
        nothing ships.
      </p>
      <h2>Using your account</h2>
      <p>
        Keep your sign-in details private. Use only your own account and avoid
        automated requests that interrupt the demo for others.
      </p>
    </>
  );
}
