import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import prisma from "@/lib/prisma";
import { verifyPassword, createSessionToken, COOKIE_NAME } from "@/lib/auth";

export async function POST(req) {
  try {
    const body = await req.json();
    const { email, password } = body;

    if (!email || !password) {
      return NextResponse.json(
        { error: "Email and password are required." },
        { status: 400 }
      );
    }

    const user = await prisma.user.findUnique({
      where: { email: email.toLowerCase().trim() },
    });

    if (!user) {
      return NextResponse.json(
        { error: "Invalid email or password." },
        { status: 401 }
      );
    }

    const isValid = await verifyPassword(password, user.passwordHash);
    if (!isValid) {
      return NextResponse.json(
        { error: "Invalid email or password." },
        { status: 401 }
      );
    }

    // Set secure session cookie with user identity in payload
    const token = await createSessionToken({ sub: user.id, email: user.email, name: user.name });
    const cookieStore = await cookies();
    cookieStore.set(COOKIE_NAME, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 7 * 24 * 60 * 60,
    });

    return NextResponse.json({
      message: "Login successful",
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        createdAt: user.createdAt,
      },
    });
  } catch (error) {
    console.error("Login error:", error);
    const isDbError =
      !process.env.DATABASE_URL ||
      error?.message?.includes("DATABASE_URL") ||
      error?.message?.includes("Can't reach database") ||
      error?.code?.startsWith("P10") ||
      error?.message?.includes("PrismaClientInitializationError");
    
    const errorMsg = isDbError
      ? "Cannot connect to database. Please make sure DATABASE_URL is added to Vercel Environment Variables and redeploy."
      : "An unexpected error occurred during login.";

    return NextResponse.json(
      { error: errorMsg },
      { status: 500 }
    );
  }
}
