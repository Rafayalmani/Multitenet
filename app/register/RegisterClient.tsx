"use client";

import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { ShieldCheck, ArrowRight, AlertCircle, Lock } from "lucide-react";

const STEPS = [
  { title: "Sign in with Google", text: "No password to remember." },
  { title: "Add your brand", text: "Pick a design, then upload your banner and products." },
  { title: "Share your link", text: "Customers order with Cash on Delivery through WhatsApp." },
];

function Brand({ light = false }: { light?: boolean }) {
  return (
    <Link
      href="/"
      className={`inline-flex items-center gap-2.5 font-serif font-bold text-xl ${
        light ? "text-white" : "text-[#111111]"
      }`}
    >
     
      <span><svg viewBox="0 0 64 64" className="w-9 h-9" aria-hidden="true">
  <rect width="64" height="64" rx="16" fill={light ? "#FAF8F5" : "#18181B"} />
  <path d="M19 21H44L19 43H40" fill="none" stroke={light ? "#18181B" : "#FAF8F5"} strokeWidth="5.5" strokeLinecap="round" strokeLinejoin="round" />
  <circle cx="47" cy="43" r="3.5" fill={light ? "#18181B" : "#FAF8F5"} />
</svg></span>
    </Link>
  );
}

function AddressBar({ light = false }: { light?: boolean }) {
  return (
    <div
      className={`flex items-center gap-2 rounded-full border px-4 py-2.5 font-mono text-xs sm:text-sm w-full max-w-sm ${
        light
          ? "border-zinc-700 bg-zinc-900 text-zinc-100"
          : "border-zinc-200 bg-white text-[#111111]"
      }`}
    >
      <Lock className={`w-3.5 h-3.5 shrink-0 ${light ? "text-zinc-400" : "text-zinc-500"}`} />
      <span className="truncate">
        <span className="font-semibold">yourbrand</span>.zelyo.site
      </span>
    </div>
  );
}

function StepList({ light = false }: { light?: boolean }) {
  return (
    <ol className="space-y-4">
      {STEPS.map((step, i) => (
        <li key={step.title} className="flex gap-3.5">
          <span
            className={`mt-0.5 w-7 h-7 shrink-0 rounded-full flex items-center justify-center font-mono text-xs font-semibold ${
              light ? "bg-white text-[#18181B]" : "bg-[#18181B] text-white"
            }`}
          >
            {i + 1}
          </span>
          <div>
            <p className={`text-sm font-semibold ${light ? "text-white" : "text-[#111111]"}`}>
              {step.title}
            </p>
            <p className={`text-sm leading-relaxed ${light ? "text-zinc-400" : "text-zinc-500"}`}>
              {step.text}
            </p>
          </div>
        </li>
      ))}
    </ol>
  );
}

export default function RegisterClient({ googleConfigured }: { googleConfigured: boolean }) {
  const searchParams = useSearchParams();
  const preferredTemplate = searchParams.get("template") || "clothing_cream";

  const googleHref = preferredTemplate
    ? `/api/auth/google?template=${encodeURIComponent(preferredTemplate)}`
    : "/api/auth/google";

  return (
    <main className="min-h-[100dvh] bg-[#FAF8F5] grid grid-cols-1 lg:grid-cols-12 text-[#111111]">
      {/* Desktop side panel */}
      <aside className="hidden lg:flex lg:col-span-5 bg-[#18181B] text-[#FAF8F5] p-12 flex-col justify-between">
        <Brand light />

        <div className="space-y-8 max-w-md">
          <h1 className="font-serif text-4xl font-bold tracking-tight leading-tight text-white">
            Launch your storefront in minutes, with zero coding
          </h1>
          <AddressBar light />
          <StepList light />
        </div>

        <div className="flex items-center gap-2 text-xs text-zinc-400">
          <ShieldCheck className="w-4 h-4 text-zinc-200" />
          <span>Your site goes live instantly on your own subdomain.</span>
        </div>
      </aside>

      {/* Form column */}
      <section className="lg:col-span-7 flex flex-col min-h-[100dvh] lg:min-h-0 px-5 sm:px-8 pt-6 pb-8 lg:justify-center">
        <div className="lg:hidden flex items-center justify-between">
          <Brand />
          <Link href="/login" className="text-sm font-semibold text-[#111111] underline underline-offset-4">
            Sign in
          </Link>
        </div>

        <div className="w-full max-w-md mx-auto flex-1 flex flex-col justify-center gap-6 py-8 lg:py-0">
          <div className="space-y-3">
            <h2 className="font-serif text-3xl sm:text-4xl font-bold leading-tight text-[#111111]">
              Create your Zeylo website
            </h2>
            <p className="text-base text-zinc-600 leading-relaxed">
              Sign up with Google and claim your own web address.
            </p>
          </div>

          <AddressBar />

          {!googleConfigured && (
            <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-sm flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-amber-700" />
              <div>
                <p className="font-semibold">Google OAuth setup required</p>
                <p className="text-amber-800 mt-0.5">
                  Add <code className="font-mono">GOOGLE_CLIENT_ID</code> and{" "}
                  <code className="font-mono">GOOGLE_CLIENT_SECRET</code> to your environment variables.
                </p>
              </div>
            </div>
          )}

          <a
            href={googleHref}
            className="w-full min-h-[52px] py-3.5 px-5 bg-[#18181B] hover:bg-zinc-800 text-white font-semibold rounded-xl text-base transition-colors flex items-center justify-center gap-3 shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#18181B]"
          >
            <span className="w-7 h-7 rounded-full bg-white flex items-center justify-center shrink-0">
              <svg className="w-4 h-4" viewBox="0 0 24 24" aria-hidden="true">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
              </svg>
            </span>
            <span>Sign up with Google</span>
            <ArrowRight className="w-4 h-4" />
          </a>

          <p className="hidden lg:block text-center text-sm text-zinc-500">
            Already have a store?{" "}
            <Link href="/login" className="font-semibold text-[#111111] hover:underline">
              Sign in with Google
            </Link>
          </p>

          {/* Mobile: what happens next (the side panel is hidden on phones) */}
          <div className="lg:hidden border-t border-zinc-200 pt-6 space-y-4">
            <h3 className="font-serif text-lg font-bold text-[#111111]">How it works</h3>
            <StepList />
          </div>
        </div>

        <p className="lg:hidden text-center text-xs text-zinc-500 flex items-center justify-center gap-1.5">
          <ShieldCheck className="w-3.5 h-3.5" />
          We only read your name and email from Google.
        </p>
      </section>
    </main>
  );
}