"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { Mail, Lock, User, ArrowRight, Loader2, AlertCircle, ShieldCheck } from "lucide-react";

export default function RegisterClient({ googleConfigured }: { googleConfigured: boolean }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const preferredTemplate = searchParams.get("template") || "clothing_cream";

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          password,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Registration failed");

      const nextUrl = preferredTemplate
        ? `/onboarding?template=${encodeURIComponent(preferredTemplate)}`
        : "/onboarding";
      router.push(nextUrl);
      router.refresh();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  const googleHref = preferredTemplate
    ? `/api/auth/google?template=${encodeURIComponent(preferredTemplate)}`
    : "/api/auth/google";

  return (
    <main className="min-h-screen bg-[#FAF8F5] grid grid-cols-1 lg:grid-cols-12 text-[#111111]">
      <div className="hidden lg:flex lg:col-span-5 bg-[#18181B] text-[#FAF8F5] p-10 flex-col justify-between">
        <div>
          <Link href="/" className="inline-flex items-center gap-2.5 font-serif font-bold text-xl text-white">
            <div className="w-8 h-8 rounded-lg bg-white text-[#18181B] flex items-center justify-center font-mono text-xs">
              Z
            </div>
            <span>Zora</span>
          </Link>
        </div>

        <div className="space-y-4 max-w-md">
          <span className="inline-block text-xs font-mono uppercase tracking-widest text-zinc-400">
            Create Your Website
          </span>
          <h1 className="font-serif text-3xl font-bold tracking-tight leading-tight text-white">
            Launch your storefront in minutes with zero coding
          </h1>
          <p className="text-sm text-zinc-300 leading-relaxed">
            Pick your business design, upload your hero banner and original products, and start taking Cash on Delivery orders via WhatsApp.
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs text-zinc-400">
          <ShieldCheck className="w-4 h-4 text-zinc-200" />
          <span>Instant subdomain • Live at yourbrand.zora.site</span>
        </div>
      </div>

      <div className="lg:col-span-7 flex flex-col justify-center px-4 sm:px-8 py-10">
        <div className="w-full max-w-md mx-auto bg-white rounded-3xl border border-zinc-200 shadow-xs p-6 sm:p-8">
          <div className="mb-6">
            <Link href="/" className="lg:hidden inline-flex items-center gap-2 font-serif font-bold text-lg mb-4">
              <div className="w-8 h-8 rounded-lg bg-[#18181B] text-white flex items-center justify-center font-mono text-xs">
                Z
              </div>
              <span>Zora</span>
            </Link>
            <h2 className="font-serif text-2xl font-bold text-[#111111]">Create your account</h2>
            <p className="text-xs sm:text-sm text-zinc-500 mt-1">
              Get your business website ready at yourbrand.zora.site
            </p>
          </div>

          {error && (
            <div className="mb-5 p-3.5 bg-red-50 border border-red-200 text-red-700 text-xs rounded-xl flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {googleConfigured && (
            <>
              <a
                href={googleHref}
                className="w-full py-3 px-4 border border-zinc-300 hover:bg-[#FAF8F5] text-[#111111] font-semibold rounded-xl text-xs sm:text-sm transition-colors flex items-center justify-center gap-2.5 bg-white"
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24">
                  <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                  <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                  <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
                  <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
                </svg>
                <span>Sign up with Google</span>
              </a>

              <div className="relative my-5">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-zinc-200" />
                </div>
                <div className="relative flex justify-center text-[10px] uppercase tracking-wider text-zinc-400">
                  <span className="bg-white px-2">or sign up with email</span>
                </div>
              </div>
            </>
          )}

          <form onSubmit={handleRegister} className="space-y-4">
            <div>
              <label htmlFor="name" className="block text-xs font-semibold text-zinc-700 mb-1">
                Your Full Name *
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-zinc-400 absolute left-3.5 top-3" />
                <input
                  id="name"
                  type="text"
                  placeholder="Ayesha Khan"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  className="w-full pl-10 pr-3.5 py-2.5 border border-zinc-300 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-[#18181B]"
                />
              </div>
            </div>

            <div>
              <label htmlFor="email" className="block text-xs font-semibold text-zinc-700 mb-1">
                Email Address *
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-zinc-400 absolute left-3.5 top-3" />
                <input
                  id="email"
                  type="email"
                  placeholder="you@business.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="w-full pl-10 pr-3.5 py-2.5 border border-zinc-300 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-[#18181B]"
                />
              </div>
            </div>

            <div>
              <label htmlFor="password" className="block text-xs font-semibold text-zinc-700 mb-1">
                Password *
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-zinc-400 absolute left-3.5 top-3" />
                <input
                  id="password"
                  type="password"
                  placeholder="Minimum 8 characters"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  minLength={8}
                  className="w-full pl-10 pr-3.5 py-2.5 border border-zinc-300 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-[#18181B]"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 px-4 bg-[#18181B] hover:bg-zinc-800 text-white font-semibold rounded-xl text-xs sm:text-sm transition-colors flex items-center justify-center gap-2 disabled:opacity-60"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Creating account...</span>
                </>
              ) : (
                <>
                  <span>Continue to Website Builder</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          <div className="text-center mt-6 pt-5 border-t border-zinc-200">
            <p className="text-xs sm:text-sm text-zinc-500">
              Already have an account?{" "}
              <Link href="/login" className="font-semibold text-[#111111] hover:underline">
                Sign in
              </Link>
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}
