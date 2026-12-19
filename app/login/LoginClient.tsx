"use client";

import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { AlertCircle, ShieldCheck, ArrowRight } from "lucide-react";

const ERROR_MESSAGES: Record<string, string> = {
  GoogleNotConfigured:
    "Google OAuth credentials are not configured on the server yet. Add GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET to your environment variables.",
  GoogleCancelled: "Google sign-in was cancelled.",
  InvalidOAuthState: "Security verification failed during Google sign-in. Please try again.",
  GoogleTokenFailed: "Could not complete Google token exchange.",
  GoogleEmailNotVerified: "Your Google email must be verified to sign in.",
  GoogleCallbackError: "An error occurred during Google sign-in. Please try again.",
  GoogleAuthFailed: "Google authentication failed.",
};

export default function LoginClient({ googleConfigured }: { googleConfigured: boolean }) {
  const searchParams = useSearchParams();
  const urlError = searchParams.get("error");
  const error = urlError ? ERROR_MESSAGES[urlError] || "Authentication failed." : null;

  return (
    <main className="min-h-screen bg-[#FAF8F5] grid grid-cols-1 lg:grid-cols-12 text-[#111111]">
      {/* Left Brand Panel */}
      <div className="hidden lg:flex lg:col-span-5 bg-[#18181B] text-[#FAF8F5] p-10 flex-col justify-between">
        <div>
          <Link href="/" className="inline-flex items-center gap-2.5 font-serif font-bold text-xl text-white">
            <div className="w-8 h-8 rounded-lg bg-white text-[#18181B] flex items-center justify-center font-mono text-xs">
              Z
            </div>
            <span>Zeylo</span>
          </Link>
        </div>

        <div className="space-y-4 max-w-md">
          <span className="inline-block text-xs font-mono uppercase tracking-widest text-zinc-400">
            One-Tap Access
          </span>
          <h1 className="font-serif text-3xl font-bold tracking-tight leading-tight text-white">
            Sign in to your Zeylo business storefront
          </h1>
          <p className="text-sm text-zinc-300 leading-relaxed">
            Manage orders, update your hero showcase and product catalog, and customize your storefront design at yourbrand.zelyo.site.
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs text-zinc-400">
          <ShieldCheck className="w-4 h-4 text-zinc-200" />
          <span>Google Verified Auth • Stays signed in for 30 days</span>
        </div>
      </div>

      {/* Right Auth Card (Google Only) */}
      <div className="lg:col-span-7 flex flex-col justify-center px-4 sm:px-8 py-10">
        <div className="w-full max-w-md mx-auto bg-white rounded-3xl border border-zinc-200 shadow-xs p-6 sm:p-8 space-y-6">
          <div>
            <Link href="/" className="lg:hidden inline-flex items-center gap-2 font-serif font-bold text-lg mb-4">
              <div className="w-8 h-8 rounded-lg bg-[#18181B] text-white flex items-center justify-center font-mono text-xs">
                Z
              </div>
              <span>Zeylo</span>
            </Link>
            <h2 className="font-serif text-2xl font-bold text-[#111111]">Sign in to Zeylo</h2>
            <p className="text-xs sm:text-sm text-zinc-500 mt-1">
              Use your Google account to access your dashboard or launch a new storefront
            </p>
          </div>

          {error && (
            <div className="p-3.5 bg-red-50 border border-red-200 text-red-700 text-xs rounded-xl flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {!googleConfigured && (
            <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs space-y-1">
              <p className="font-semibold">Google OAuth setup required</p>
              <p className="text-amber-800">
                Set <code className="font-mono">GOOGLE_CLIENT_ID</code> and{" "}
                <code className="font-mono">GOOGLE_CLIENT_SECRET</code> in your environment variables, and allow{" "}
                <code className="font-mono">/api/auth/google/callback</code> in Google Cloud Console.
              </p>
            </div>
          )}

          <a
            href="/api/auth/google"
            className="w-full py-3.5 px-4 bg-[#18181B] hover:bg-zinc-800 text-white font-semibold rounded-xl text-xs sm:text-sm transition-colors flex items-center justify-center gap-3 shadow-xs"
          >
            <span className="w-6 h-6 rounded-full bg-white flex items-center justify-center shrink-0">
              <svg className="w-3.5 h-3.5" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
              </svg>
            </span>
            <span>Continue with Google</span>
            <ArrowRight className="w-4 h-4" />
          </a>

          <div className="pt-4 border-t border-zinc-200 text-center space-y-2">
            <p className="text-xs text-zinc-500">
              Don&apos;t have a storefront yet? Signing in with Google automatically creates your Zeylo account.
            </p>
            <Link href="/" className="inline-block text-xs font-semibold text-[#111111] hover:underline">
              ← Back to zelyo.site
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
