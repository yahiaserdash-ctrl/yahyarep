import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import bcrypt from "bcryptjs";
import dotenv from "dotenv";
dotenv.config({ path: ".env.local" });

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL! });
const db = new PrismaClient({ adapter });

async function main() {
  console.log("Seeding database...");

  // Create super admin
  const passwordHash = await bcrypt.hash("admin123", 12);

  const admin = await db.user.upsert({
    where: { email: "admin@company.com" },
    update: {},
    create: {
      name: "مدير النظام",
      email: "admin@company.com",
      passwordHash,
      role: "SUPER_ADMIN",
    },
  });
  console.log("Created admin:", admin.email);

  // Create sales manager
  await db.user.upsert({
    where: { email: "sales@company.com" },
    update: {},
    create: {
      name: "مدير المبيعات",
      email: "sales@company.com",
      passwordHash: await bcrypt.hash("sales123", 12),
      role: "SALES_MANAGER",
    },
  });

  // Create categories
  const cat1 = await db.category.upsert({
    where: { id: "cat-electronics" },
    update: {},
    create: { id: "cat-electronics", nameAr: "إلكترونيات", nameEn: "Electronics" },
  });

  const cat2 = await db.category.upsert({
    where: { id: "cat-clothing" },
    update: {},
    create: { id: "cat-clothing", nameAr: "ملابس", nameEn: "Clothing" },
  });

  const cat3 = await db.category.upsert({
    where: { id: "cat-food" },
    update: {},
    create: { id: "cat-food", nameAr: "مواد غذائية", nameEn: "Food" },
  });

  // Create products
  const products = [
    { nameAr: "هاتف ذكي", nameEn: "Smartphone", basePrice: 500000, categoryId: cat1.id, qty: 25 },
    { nameAr: "لابتوب", nameEn: "Laptop", basePrice: 1200000, categoryId: cat1.id, qty: 10 },
    { nameAr: "سماعات لاسلكية", nameEn: "Wireless Headphones", basePrice: 150000, categoryId: cat1.id, qty: 40 },
    { nameAr: "قميص قطني", nameEn: "Cotton Shirt", basePrice: 25000, categoryId: cat2.id, qty: 100 },
    { nameAr: "بنطال جينز", nameEn: "Jeans", basePrice: 45000, categoryId: cat2.id, qty: 60 },
    { nameAr: "زيت زيتون", nameEn: "Olive Oil", basePrice: 15000, categoryId: cat3.id, qty: 5 },
    { nameAr: "شاي أخضر", nameEn: "Green Tea", basePrice: 8000, categoryId: cat3.id, qty: 200 },
  ];

  for (const p of products) {
    const existing = await db.product.findFirst({ where: { nameEn: p.nameEn } });
    if (!existing) {
      await db.product.create({
        data: {
          nameAr: p.nameAr,
          nameEn: p.nameEn,
          basePrice: p.basePrice,
          categoryId: p.categoryId,
          inventory: {
            create: {
              quantity: p.qty,
              lowStockThreshold: 5,
            },
          },
        },
      });
    }
  }

  // System settings
  await db.systemSetting.upsert({
    where: { key: "companyName" },
    update: {},
    create: { key: "companyName", value: "شركة الطلبات" },
  });

  await db.systemSetting.upsert({
    where: { key: "companyPhone" },
    update: {},
    create: { key: "companyPhone", value: "07700000000" },
  });

  // Sample coupon
  await db.coupon.upsert({
    where: { code: "SAVE10" },
    update: {},
    create: {
      code: "SAVE10",
      type: "PERCENTAGE",
      value: 10,
      maxUses: 100,
      isActive: true,
    },
  });

  console.log("Seed complete!");
  console.log("Admin login: admin@company.com / admin123");
}

main()
  .catch(console.error)
  .finally(() => db.$disconnect());
