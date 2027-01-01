# تشغيل Nuvora
الإعداد الحالي على جهازك يستخدم MongoDB Atlas وقاعدة nuvora. شغّل `npm run dev` لاستخدامها. الدفع التجريبي في وضع التطوير يحفظ الطلبات ويخصم من مخزون Atlas بدون خصم فلوس. بيانات المدير المحلي تخص وضع local فقط.

## التشغيل بقاعدة منفصلة على الجهاز

من مجلد المشروع شغّل `npm run local` وافتح http://127.0.0.1:3000. عند أول تشغيل على جهاز جديد نفّذ `npm ci` أولًا. التشغيل المحلي ينزّل MongoDB أول مرة ويشغّل نسخة خاصة على جهازك. البيانات محفوظة في `~/.local/share/nuvora-local` حتى بعد إيقاف السيرفر. استخدم Ctrl+C لإيقافه.

- بيانات المدير في `~/.local/share/nuvora-local/admin.txt`. السطر الأول البريد والثاني كلمة المرور. لا تشارك الملف.
- سجّل حساب عميل عادي. افتح منتجًا واضغط Place demo order. لن يتم خصم مال. ستجد الطلب في My Orders والإشعار في Notifications.
- افتح حساب المدير في نافذة منفصلة لتحديث حالة الطلب من Dashboard ثم Manage Orders. الطلبات التجريبية لا تدخل في الإيرادات.
- جرّب في الشات «عايز لابتوب تحت ١٠٠٠» أو «earbuds under 100». البحث يعتمد على كلمات من الكتالوج والسعر.
- لوحة المنتجات تدعم رابط صورة HTTPS أو مسارًا مثل `/products/laptop.jpg`. الأسعار بالدولار. المنتجات والأسعار الأولية أمثلة للتعلم.

## ترتيب قراءة الكود

1. ابدأ من `app/orders/page.jsx` عند إجمالي الطلب، ثم راجع `app/api/orders/myorders/route.js` وملف الصلاحيات المشترك `lib/api.js`.
2. اقرأ `app/notifications/page.jsx` ثم `components/ui/StoreView.jsx`. هذا المكوّن يعيد تحميل البيانات بعد تعديلها.
3. افتح صفحات `app/dashboard` ثم المسارات تحت `app/api/dashboard` و`app/api/products` و`app/api/orders`.
4. تتبّع الشراء من `components/ui/BuyButton.jsx` إلى `app/api/orders/checkout/route.js` ثم `lib/payment.js`. يُحجز المخزون عند بدء الدفع ويعود عند انتهاء جلسة Stripe دون دفع بعد وصول webhook.
5. البحث في `app/api/chat/route.js`، وصورة الغلاف في `app/page.jsx`، والمنتجات المحلية في `scripts/local.mjs`.

## ربط الخدمات

لتجربة Atlas استخدم `npm run dev` بعد ضبط `MONGO_URI` لقاعدة تدعم المعاملات و`JWT_SECRET` العشوائي في `.env.local`. أمر local يستخدم قاعدة منفصلة دائمًا. لا يتم نسخ بيانات المدير أو المنتجات إلى Atlas. يجب ضبط صلاحية admin لحسابك في قاعدة البيانات ثم تسجيل الدخول مجددًا.

لتجربة Stripe استخدم مفاتيح الاختبار في `STRIPE_SECRET_KEY` و`STRIPE_WEBHOOK_SECRET` واضبط `NEXT_PUBLIC_URL` على عنوان المتجر بدون شرطة أخيرة. وجّه الحدثين checkout.session.completed وcheckout.session.expired إلى `/api/webhook`. أعد تشغيل السيرفر. عند وجود مفتاح Stripe يتوقف وضع المحاكاة. لا تستخدم أموالًا حقيقية قبل اختبار الإشعارات وتأكيد الدفع وانتهاء الجلسة. الرجوع من صفحة الدفع وحده لا يحرر الحجز فورًا.

## الصور الفوتوغرافية

[الغلاف](https://images.unsplash.com/photo-1517336714731-489689fd1ca8) · [اللابتوب](https://images.unsplash.com/photo-1611186871348-b1ce696e52c9) · [الموبايل](https://images.unsplash.com/photo-1511707171634-5f897ff02aa9) · [التابلت](https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0) · [السماعات](https://images.unsplash.com/photo-1606220945770-b5b6c2c55bf1)


صور المنتجات الإضافية على Unsplash

- [Studio Headphones](https://images.unsplash.com/photo-1505740420928-5e560c06d30e)
- [Mirrorless Camera](https://images.unsplash.com/photo-1516035069371-29a1b244cc32)
- [Sport Smartwatch](https://images.unsplash.com/photo-1546868871-7041f2a55e12)
- [Mechanical Keyboard](https://images.unsplash.com/photo-1612198188060-c7c2a3b66eae)
- [Portable Bluetooth Speaker](https://images.unsplash.com/photo-1608043152269-423dbba4e7e1)
- [Wireless Game Controller](https://images.unsplash.com/photo-1606144042614-b2417e99c4e3)
- [Precision Mouse](https://images.unsplash.com/photo-1615663245857-ac93bb7c39e7)
- [All-in-One Desktop](https://images.unsplash.com/photo-1527443224154-c4a3942d3acf)
