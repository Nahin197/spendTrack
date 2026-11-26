import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getAuthenticatedUser } from "@/lib/auth";

export async function GET(req) {
  try {
    const user = await getAuthenticatedUser(req);
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const startDate = searchParams.get("startDate");
    const endDate = searchParams.get("endDate");
    const categoryId = searchParams.get("categoryId");
    const paymentMethod = searchParams.get("paymentMethod");

    const where = {
      userId: user.id,
    };

    if (categoryId) {
      where.categoryId = categoryId;
    }

    if (paymentMethod) {
      where.paymentMethod = paymentMethod;
    }

    if (startDate || endDate) {
      where.date = {};
      if (startDate) where.date.gte = new Date(startDate);
      if (endDate) {
        const end = new Date(endDate);
        end.setHours(23, 59, 59, 999);
        where.date.lte = end;
      }
    }

    const transactions = await prisma.transaction.findMany({
      where,
      include: {
        category: {
          select: { name: true },
        },
      },
      orderBy: { date: "desc" },
    });

    // Generate CSV string
    const headers = ["ID", "Date", "Time", "Spend Title", "Category", "Amount", "Payment Method", "Note"];
    const rows = transactions.map((t) => {
      const d = new Date(t.date);
      const dateStr = !isNaN(d.getTime()) ? d.toISOString().split("T")[0] : "";
      const timeStr = !isNaN(d.getTime())
        ? new Intl.DateTimeFormat("en-US", { hour: "numeric", minute: "2-digit", hour12: true }).format(d)
        : "";

      return [
        `"${t.id}"`,
        `"${dateStr}"`,
        `"${timeStr}"`,
        `"${(t.title || "").replace(/"/g, '""')}"`,
        `"${(t.category?.name || "Other").replace(/"/g, '""')}"`,
        Number(t.amount).toFixed(2),
        `"${t.paymentMethod || "Cash"}"`,
        `"${(t.note || "").replace(/"/g, '""')}"`,
      ];
    });

    const csvContent = [headers.join(","), ...rows.map((r) => r.join(","))].join("\r\n");

    return new NextResponse(csvContent, {
      status: 200,
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="spendtrack-spends-${new Date().toISOString().split("T")[0]}.csv"`,
      },
    });
  } catch (error) {
    if (error?.digest) throw error;
    console.error("Export report error:", error);
    return NextResponse.json({ error: "Failed to export report" }, { status: 500 });
  }
}
