import { api, fail } from "@/lib/api";
import Product from "@/models/Product";
const aliases = {
  لابتوب: "laptop",
  لاب: "laptop",
  ماك: "macbook",
  ماكبوك: "macbook",
  موبايل: "phone",
  ايفون: "iphone",
  آيفون: "iphone",
  تابلت: "tablet",
  ايباد: "ipad",
  سماعة: "earbuds",
  سماعات: "audio",
  كاميرا: "camera",
  ساعة: "watch",
  ماوس: "mouse",
  كيبورد: "keyboard",
  سبيكر: "speaker",
  كمبيوتر: "desktop",
  دراع: "controller",
  هيدفون: "headphones",
};
export const POST = api("user", async ({ request }) => {
  const { message } = await request.json();
  if (typeof message !== "string" || !message.trim() || message.length > 500)
    fail(400, "Enter a short search");
  const q = message
    .toLowerCase()
    .replace(/[٠-٩]/g, (n) => "٠١٢٣٤٥٦٧٨٩".indexOf(n));
  const arabic = /[ء-ي]/.test(q);
  const filter = { isActive: true, stock: { $gt: 0 } };
  const amount = q.match(/\d+(?:\.\d+)?/);
  if (amount)
    filter.price = /over|above|more than|فوق|[أا]كتر/.test(q)
      ? { $gt: +amount[0] }
      : { $lte: +amount[0] };
  const skip =
    "i a an the any some want looking for buy show me find get search under over above below than less more price cost cheap cheapest expensive products product dollars usd please do you have عايز عاوز في من عن اقل أقل اكتر أكتر تحت فوق دولار ارخص أرخص منتجات عرض عندك توب".split(
      " ",
    );
  const words = (q.match(/[a-zء-ي]+/g) || [])
    .filter((w) => !skip.includes(w))
    .map((w) => aliases[w] || w)
    .slice(0, 10);
  if (words.length)
    filter.$or = ["title", "category", "description"].map((k) => ({
      [k]: new RegExp(words.join("|"), "i"),
    }));
  const products = await Product.find(filter)
    .sort({ price: /expensive|أغلى/.test(q) ? -1 : 1 })
    .limit(6);
  return {
    products,
    reply: products.length
      ? arabic
        ? "دي المنتجات المتاحة حسب بحثك"
        : "Here are matching products in stock."
      : arabic
        ? "ملقتش منتج مطابق. جرّب اسم تاني أو سعر مختلف."
        : "No matches. Try a different name or budget.",
  };
});
