"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Coins,
  ArrowRight,
  AlertCircle,
  Sun,
  Moon,
  Eye,
  EyeOff,
  Sparkles,
  TrendingUp,
  ShieldCheck,
  CheckCircle2,
  Star,
  Flame,
} from "lucide-react";
import Button from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { useAuth } from "@/context/AuthContext";
import { useTheme } from "@/context/ThemeContext";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const { login } = useAuth();
  const { theme, toggleTheme, mounted } = useTheme();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!email || !password) {
      setError("Please enter both email and password.");
      return;
    }

    setLoading(true);
    try {
      await login(email, password);
    } catch (err) {
      setError(err.message || "Failed to log in.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-12 bg-slate-50 dark:bg-[#090d16] text-slate-900 dark:text-slate-100 transition-colors duration-200">
      {/* ================= LEFT COLUMN: AUTHENTICATION FORM ================= */}
      <div className="lg:col-span-5 xl:col-span-5 flex flex-col justify-between p-6 sm:p-10 lg:p-12 xl:p-16 relative z-10">
        {/* Top Header: Brand & Theme Toggle */}
        <div className="flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5 group">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-emerald-600 to-teal-400 flex items-center justify-center text-white shadow-md shadow-emerald-600/25 group-hover:scale-105 transition-transform">
              <Coins className="w-5 h-5" />
            </div>
            <div>
              <span className="text-base font-extrabold text-slate-900 dark:text-white tracking-tight leading-none block">
                SpendTrack
              </span>
              <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider block mt-0.5">
                Personal Spend Tracker
              </span>
            </div>
          </Link>

          <button
            onClick={toggleTheme}
            aria-label="Toggle theme"
            className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-all cursor-pointer shadow-xs"
          >
            {mounted && theme === "dark" ? (
              <Sun className="w-4 h-4 text-amber-400" />
            ) : (
              <Moon className="w-4 h-4 text-slate-600" />
            )}
          </button>
        </div>

        {/* Form Container */}
        <div className="my-auto py-8 max-w-sm sm:max-w-md w-full mx-auto animate-in fade-in slide-in-from-bottom-3 duration-500">
          <div className="space-y-2 mb-8">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 dark:bg-emerald-500/15 border border-emerald-500/20 text-emerald-700 dark:text-emerald-400 text-[11px] font-bold tracking-wide uppercase">
              <Sparkles className="w-3 h-3" />
              <span>Secure Authentication</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              Welcome back
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
              Enter your credentials to access your real-time finances
            </p>
          </div>

          {error && (
            <div className="mb-6 p-3.5 rounded-2xl bg-rose-50 dark:bg-rose-950/60 border border-rose-200/80 dark:border-rose-900/60 flex items-center gap-2.5 text-xs text-rose-700 dark:text-rose-400 animate-in fade-in">
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-500" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="Email address"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />

            <Input
              label="Password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              rightElement={
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 focus:outline-none p-1 rounded-lg transition-colors cursor-pointer"
                  title={showPassword ? "Hide password" : "Show password"}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              }
            />

            <div className="pt-2">
              <Button
                type="submit"
                variant="primary"
                loading={loading}
                icon={ArrowRight}
                className="w-full py-3 shadow-md shadow-emerald-600/30 font-semibold"
              >
                Sign In to Dashboard
              </Button>
            </div>
          </form>

          <div className="mt-8 pt-6 border-t border-slate-200/80 dark:border-slate-800/80 text-center text-xs text-slate-500 dark:text-slate-400">
            Don&apos;t have an account yet?{" "}
            <Link
              href="/register"
              className="font-bold text-emerald-600 hover:text-emerald-500 dark:text-emerald-400 transition-colors inline-flex items-center gap-1"
            >
              <span>Create an account</span>
              <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
        </div>

        {/* Security Trust Indicator */}
        <div className="pt-4 flex items-center justify-center sm:justify-start gap-2 text-[11px] text-slate-400">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
          <span>256-bit SSL encrypted • Edge Route Session Protection</span>
        </div>
      </div>

      {/* ================= RIGHT COLUMN: ANIMATED 3D COVER SHOWCASE ================= */}
      <div className="hidden lg:flex lg:col-span-7 xl:col-span-7 relative bg-[#060c18] overflow-hidden flex-col justify-between p-10 xl:p-14 border-l border-slate-800/80 text-white select-none">
        {/* Glowing Background Mesh & Animated Orbs */}
        <div className="absolute top-0 right-0 w-[550px] h-[550px] bg-emerald-500/15 rounded-full blur-[130px] pointer-events-none animate-pulse-glow" />
        <div className="absolute bottom-0 left-0 w-[550px] h-[550px] bg-teal-500/10 rounded-full blur-[140px] pointer-events-none animate-pulse-glow [animation-delay:4s]" />
        
        {/* Subtle Tech Dot Matrix Grid Overlay */}
        <div className="absolute inset-0 bg-[radial-gradient(#10b981_1px,transparent_1px)] [background-size:28px_28px] opacity-15 pointer-events-none" />

        {/* Top Feature Pill */}
        <div className="relative z-10 flex items-center justify-between">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/25 text-emerald-300 text-xs font-semibold backdrop-blur-md">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span>SpendTrack • Daily Spend Analytics</span>
          </div>

          <div className="text-xs text-slate-400 font-medium flex items-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
            <span>Neon Cloud PostgreSQL</span>
          </div>
        </div>

        {/* Center Animated Interactive Showcase with 3D Hero Art */}
        <div className="relative z-10 my-auto py-6 max-w-lg mx-auto w-full">
          {/* Floating Badge 1: Daily Spend Alert (Top Right) */}
          <div className="absolute -top-4 -right-4 z-20 animate-float-slow">
            <div className="bg-slate-900/95 backdrop-blur-xl border border-emerald-500/40 rounded-2xl p-3 shadow-2xl shadow-emerald-950/60 flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center border border-emerald-500/30">
                <Flame className="w-4 h-4" />
              </div>
              <div>
                <p className="text-[10px] font-bold text-emerald-400 uppercase tracking-wider">
                  Daily Spend Tracking
                </p>
                <p className="text-xs font-extrabold text-white">Today: ৳1,180.00</p>
              </div>
            </div>
          </div>

          {/* Floating Badge 2: Category Allocation Status (Bottom Left) */}
          <div className="absolute -bottom-4 -left-4 z-20 animate-float-delayed">
            <div className="bg-slate-900/95 backdrop-blur-xl border border-teal-500/40 rounded-2xl p-3 shadow-2xl shadow-teal-950/60 flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-teal-500/20 text-teal-400 flex items-center justify-center border border-teal-500/30">
                <ShieldCheck className="w-4 h-4" />
              </div>
              <div>
                <p className="text-[10px] font-bold text-teal-400 uppercase tracking-wider">
                  Category Allocations
                </p>
                <p className="text-xs font-extrabold text-white">Pocket Money & Transport</p>
              </div>
            </div>
          </div>

          {/* Main 3D Hero Art Frame */}
          <div className="relative rounded-3xl overflow-hidden border border-white/15 shadow-2xl shadow-emerald-950/80 group bg-slate-900/90">
            <img
              src="/images/auth-login.jpg"
              alt="SpendTrack Daily Spend Analytics Interface"
              className="w-full h-[370px] object-cover object-center transform group-hover:scale-103 transition-transform duration-700"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#060c18] via-[#060c18]/40 to-transparent flex flex-col justify-end p-6">
              <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-[11px] font-bold w-fit mb-2 backdrop-blur-md">
                <Sparkles className="w-3 h-3 text-emerald-400" />
                <span>Interactive Spend Timeline</span>
              </div>
              <h3 className="text-lg font-extrabold text-white tracking-tight leading-tight">
                Day-by-Day Spending Graphs & Insights
              </h3>
              <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                Track pocket money, transport fares, and daily meals with interactive Recharts visuals.
              </p>
            </div>
          </div>
        </div>

        {/* Bottom Social Proof & Testimonial */}
        <div className="relative z-10 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-1 text-amber-400">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className="w-3.5 h-3.5 fill-amber-400" />
              ))}
            </div>
            <p className="text-xs text-slate-300 italic font-medium">
              &ldquo;SpendTrack gave me total clarity over my daily pocket money and transport spending.&rdquo;
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex -space-x-2">
              <div className="w-7 h-7 rounded-full bg-emerald-600 border-2 border-slate-900 flex items-center justify-center text-[10px] font-bold">
                JD
              </div>
              <div className="w-7 h-7 rounded-full bg-teal-600 border-2 border-slate-900 flex items-center justify-center text-[10px] font-bold">
                AK
              </div>
              <div className="w-7 h-7 rounded-full bg-indigo-600 border-2 border-slate-900 flex items-center justify-center text-[10px] font-bold">
                NR
              </div>
            </div>
            <span className="text-[11px] text-slate-400 font-semibold">
              Daily Spend Tracking
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
