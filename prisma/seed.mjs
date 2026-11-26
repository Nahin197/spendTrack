import { PrismaClient } from "@prisma/client";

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

async function main() {
  console.log("Seeding SpendTrack default categories...");

  for (const cat of DEFAULT_CATEGORIES) {
    const existing = await prisma.category.findFirst({
      where: {
        name: cat.name,
        userId: null,
      },
    });

    if (!existing) {
      await prisma.category.create({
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
      console.log(`Created default spend category: ${cat.name}`);
    } else {
      await prisma.category.update({
        where: { id: existing.id },
        data: {
          icon: cat.icon,
          color: cat.color,
          allocatedAmount: cat.allocatedAmount,
          description: cat.description,
        },
      });
      console.log(`Updated default spend category: ${cat.name}`);
    }
  }

  console.log("SpendTrack default categories seeded successfully!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
