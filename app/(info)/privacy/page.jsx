export const metadata = {
  title: "Privacy Policy | Nuvora",
  description: "How Nuvora handles accounts, demo orders and Stripe checkout.",
};

export default function Privacy() {
  return (
    <>
      <h1>Privacy Policy</h1>
      <p>
        Nuvora is a demo store. We save account and order information so you can
        return to your order history.
      </p>
      <h2>Your account</h2>
      <p>
        We store your name, email address and a hashed password. A cookie keeps
        you signed in for up to seven days. Sign out when using a shared device.
      </p>
      <h2>Checkout and orders</h2>
      <p>
        We send your email and order details to Stripe for test checkout. You
        enter test card details directly on Stripe. Nuvora stores the items,
        total, order status and payment references, but no card details.
      </p>
      <h2>Keeping the demo safe</h2>
      <p>
        We use temporary request counters to limit repeated attempts. Please use
        a unique password and keep personal or financial information out of
        chat.
      </p>
    </>
  );
}
