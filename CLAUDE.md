# منصة إدارة الطلبات

## ملخص المشروع
منصة ويب لإدارة طلبات عملاء شركة تجارية عراقية.
- واجهة عامة لتقديم الطلبات بدون تسجيل دخول
- لوحة تحكم إدارية متكاملة بثلاثة أدوار
- التصميم: Apple-style منيمال، بدون emojis، يدعم RTL/LTR

## التقنيات
- **Framework**: Next.js 14 App Router + TypeScript
- **Styling**: Tailwind CSS (Apple-style minimal)
- **ORM**: Prisma
- **Database**: PostgreSQL
- **Auth**: NextAuth.js v5 (Auth.js)
- **i18n**: next-intl (Arabic + English)
- **PDF**: @react-pdf/renderer
- **Charts**: Recharts
- **Excel Export**: xlsx (SheetJS)
- **Push Notifications**: web-push
- **Hosting**: Cloudflare Pages

## تشغيل المشروع محلياً
```bash
npm install
npx prisma generate
npx prisma db push
npx prisma db seed
npm run dev
```

## المتغيرات البيئية (.env.local)
```
DATABASE_URL=postgresql://...
NEXTAUTH_SECRET=...
NEXTAUTH_URL=http://localhost:3000
VAPID_PUBLIC_KEY=...
VAPID_PRIVATE_KEY=...
VAPID_EMAIL=mailto:admin@company.com
```

## المسارات الرئيسية
| المسار | الوصف |
|--------|--------|
| `/` | صفحة تقديم الطلب (عامة) |
| `/track/[id]` | تتبع الطلب للعميل |
| `/admin` | Dashboard الإداري |
| `/admin/login` | تسجيل دخول الإداريين |
| `/admin/orders` | إدارة الطلبات |
| `/admin/customers` | سجل العملاء |
| `/admin/products` | إدارة المنتجات |
| `/admin/inventory` | إدارة المخزون |
| `/admin/reports` | التقارير والإحصائيات |
| `/admin/settings` | إعدادات النظام |

## الأدوار والصلاحيات
| الدور | الصلاحيات |
|-------|-----------|
| SUPER_ADMIN | صلاحيات كاملة بما فيها إدارة المستخدمين |
| SALES_MANAGER | الطلبات + العملاء + التقارير |
| INVENTORY_MANAGER | المخزون + المنتجات |

## نماذج قاعدة البيانات
- `User` — المستخدمون الإداريون
- `Customer` — سجل العملاء
- `Category` — فئات المنتجات (nameAr + nameEn)
- `Product` — المنتجات (basePrice + nameAr + nameEn)
- `Inventory` — المخزون + عتبة التنبيه
- `StockMovement` — تحركات المخزون
- `Order` — الطلبات (حالة، دفع، خصم، السعر قبل/بعد)
- `OrderItem` — عناصر كل طلب
- `OrderStatusHistory` — سجل تغييرات حالة الطلب
- `Coupon` — كوبونات الخصم
- `PushSubscription` — اشتراكات الإشعارات الفورية

## حالات الطلب
`NEW` → `PENDING` → `PROCESSING` → `SHIPPING` → `DELIVERED` | `CANCELLED`

## العملة
دينار عراقي (IQD) — بدون ضريبة

## قواعد التصميم
- لا emojis في أي مكان
- خط النظام (system font stack)
- ألوان: أبيض/رمادي فاتح (Light) + رمادي داكن/أسود (Dark)
- Border-radius خفيف (8px-12px)
- Shadows خفيفة جداً
- RTL للعربية، LTR للإنجليزية
