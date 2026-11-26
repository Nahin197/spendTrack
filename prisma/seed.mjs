import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

const DEFAULT_CATEGORIES = [
  { name: "Pocket Money", type: "EXPENSE", icon: "Coins", color: "#10B981", allocatedAmount: 5000, description: "Daily pocket cash & personal discretionary" },
  { name: "Transport", type: "EXPENSE", icon: "Car", color: "#3B82F6", allocatedAmount: 3500, description: "Daily bus, train, metro, rideshare & fuel" },
  { name: "Food & Dining", type: "EXPENSE", icon: "Utensils", color: "#F59E0B", allocatedAmount: 7000, description: "Groceries, daily lunch, tea, dining & takeout" },
  { name: "Shopping", type: "EXPENSE", icon: "ShoppingBag", color: "#EC4899", allocatedAmount: null, description: "Clothes, personal items & electronics" },
  { name: "Entertainment", type: "EXPENSE", icon: "Film", color: "#8B5CF6", allocatedAmount: 2000, description: "Movies, outings, subscriptions & games" },
  { name: "Utilities & Bills", type: "EXPENSE", icon: "Zap", color: "#F97316", allocatedAmount: 4500, description: "Electricity, gas, internet & phone recharge" },
  { name: "Health & Personal Care", type: "EXPENSE", icon: "HeartPulse", color: "#EF4444", allocatedAmount: null, description: "Medicine, doctor visits & fitness" },
  { name: "Education & Learning", type: "EXPENSE", icon: "GraduationCap", color: "#06B6D4", allocatedAmount: 2500, description: "Books, courses & supplies" },
  { name: "Other Spends", type: "EXPENSE", icon: "MoreHorizontal", color: "#64748B", allocatedAmount: null, description: "Miscellaneous daily expenses" },
];

const SAMPLE_SPENDS = [
  { title: "Morning Metro Card Recharge", amount: 500, categoryName: "Transport", date: "2026-11-26", paymentMethod: "bKash", note: "Monthly metro balance top-up" },
  { title: "Afternoon Coffee & Snacks", amount: 180, categoryName: "Pocket Money", date: "2026-11-26", paymentMethod: "Cash", note: "Tea and samosa break" },
  { title: "Daily Office Lunch", amount: 220, categoryName: "Food & Dining", date: "2026-11-25", paymentMethod: "Cash", note: "Lunch with colleagues" },
  { title: "Rickshaw Fare to Market", amount: 80, categoryName: "Transport", date: "2026-11-25", paymentMethod: "Cash", note: "Short commute" },
  { title: "Evening Street Food & Treats", amount: 150, categoryName: "Pocket Money", date: "2026-11-25", paymentMethod: "bKash", note: "Fuchka and cha with friends" },
  { title: "Weekly Fresh Groceries & Fruits", amount: 1250, categoryName: "Food & Dining", date: "2026-11-24", paymentMethod: "Card", note: "Vegetables, eggs, chicken, and milk" },
  { title: "Mobile Phone Bill Top-Up", amount: 300, categoryName: "Utilities & Bills", date: "2026-11-24", paymentMethod: "Nagad", note: "Monthly data package" },
  { title: "Weekend Cinema Tickets", amount: 700, categoryName: "Entertainment", date: "2026-11-22", paymentMethod: "Card", note: "Blockbuster movie ticket + popcorn" },
  { title: "Bus Pass & Local Transport", amount: 120, categoryName: "Transport", date: "2026-11-22", paymentMethod: "Cash", note: "City transit" },
  { title: "Casual T-Shirt from Local Store", amount: 650, categoryName: "Shopping", date: "2026-11-21", paymentMethod: "bKash", note: "Cotton polo shirt" },
  { title: "Pocket Money Withdrawal", amount: 400, categoryName: "Pocket Money", date: "2026-11-20", paymentMethod: "Cash", note: "Loose cash for daily pocket expenses" },
  { title: "Internet Fiber Monthly Bill", amount: 1200, categoryName: "Utilities & Bills", date: "2026-11-18", paymentMethod: "bKash", note: "50 Mbps broadband connection" },
  { title: "Books & Technical Guides", amount: 850, categoryName: "Education & Learning", date: "2026-11-15", paymentMethod: "Card", note: "Web architecture books" },
  { title: "Monthly Metro Travel Pass", amount: 1200, categoryName: "Transport", date: "2026-11-14", paymentMethod: "bKash", note: "Unlimited 30-day card" },
  { title: "Dinner with Family at Restaurant", amount: 2450, categoryName: "Food & Dining", date: "2026-11-12", paymentMethod: "Card", note: "Weekend family treat" },
  { title: "Winter Jacket & Sneakers", amount: 3200, categoryName: "Shopping", date: "2026-11-10", paymentMethod: "Card", note: "Winter seasonal shopping" },
  { title: "Pharmacy & Essential Vitamins", amount: 620, categoryName: "Health & Personal Care", date: "2026-11-08", paymentMethod: "Cash", note: "Multivitamins and first aid" },
  { title: "Uber Ride from Airport", amount: 450, categoryName: "Transport", date: "2026-11-05", paymentMethod: "bKash", note: "Ride home" },
  { title: "First Week Market Run", amount: 1800, categoryName: "Food & Dining", date: "2026-11-02", paymentMethod: "Cash", note: "Monthly staples and rice" },
  { title: "Morning Breakfast & Coffee", amount: 160, categoryName: "Pocket Money", date: "2026-11-01", paymentMethod: "Cash", note: "Bakery snack and coffee" },
];

async function main() {
  console.log("Seeding SpendTrack default categories into Neon PostgreSQL...");

  const catMap = {};
  for (const cat of DEFAULT_CATEGORIES) {
    const existing = await prisma.category.findFirst({
      where: {
        name: cat.name,
        userId: null,
      },
    });

    if (!existing) {
      const created = await prisma.category.create({
        data: {
          name: cat.name,
          type: cat.type,
          icon: cat.icon,
          color: cat.color,
          allocatedAmount: cat.allocatedAmount,
          description: cat.description,
          userId: null,
        },
      });
      catMap[cat.name] = created.id;
      console.log(`✓ Created category: ${cat.name}`);
    } else {
      const updated = await prisma.category.update({
        where: { id: existing.id },
        data: {
          icon: cat.icon,
          color: cat.color,
          allocatedAmount: cat.allocatedAmount,
          description: cat.description,
        },
      });
      catMap[cat.name] = updated.id;
      console.log(`✓ Updated category: ${cat.name}`);
    }
  }

  // Seed Demo User
  console.log("\nSeeding demo user into Neon PostgreSQL...");
  const demoEmail = "demo@spendtrack.io";
  let demoUser = await prisma.user.findUnique({
    where: { email: demoEmail },
  });

  if (!demoUser) {
    const passwordHash = await bcrypt.hash("password123", 12);
    demoUser = await prisma.user.create({
      data: {
        name: "Demo User",
        email: demoEmail,
        passwordHash,
      },
    });
    console.log(`✓ Created demo user: ${demoEmail} (Password: password123)`);
  } else {
    console.log(`✓ Demo user exists: ${demoEmail}`);
  }

  // Seed Sample Spends for Demo User
  console.log("\nSeeding sample daily spends for demo user...");
  const existingSpendsCount = await prisma.transaction.count({
    where: { userId: demoUser.id },
  });

  if (existingSpendsCount === 0) {
    for (const sp of SAMPLE_SPENDS) {
      const categoryId = catMap[sp.categoryName];
      if (categoryId) {
        await prisma.transaction.create({
          data: {
            userId: demoUser.id,
            categoryId,
            title: sp.title,
            amount: sp.amount,
            type: "EXPENSE",
            date: new Date(`${sp.date}T12:00:00.000Z`),
            paymentMethod: sp.paymentMethod,
            note: sp.note,
          },
        });
      }
    }
    console.log(`✓ Seeded ${SAMPLE_SPENDS.length} sample daily spends for ${demoEmail}!`);
  } else {
    console.log(`✓ Demo user already has ${existingSpendsCount} spends recorded.`);
  }

  console.log("\nAll SpendTrack database seeding completed successfully!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
