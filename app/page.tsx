import Link from "next/link";
import { getAuthenticatedUser } from "@/lib/session";
import LandingTemplateShowcase from "@/components/LandingTemplateShowcase";
import {
  ArrowRight,
  MessageCircle,
  Globe,
  ShieldCheck,
  Smartphone,
  LayoutDashboard,
  Layers,
} from "lucide-react";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const user = await getAuthenticatedUser();
  const isLoggedIn = Boolean(user);
  const hasStore = Boolean(user?.tenantId && user?.tenant);

  return (
    <main className="min-h-screen bg-[#FAF8F5] text-[#111111] flex flex-col">
      {/* Cream & Charcoal Sticky Navbar */}
      <header className="sticky top-0 z-40 bg-[#FAF8F5]/95 backdrop-blur-md border-b border-zinc-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-2.5 font-serif font-bold text-xl text-[#111111]">
            <div className="w-8 h-8 rounded-lg bg-[#18181B] text-white flex items-center justify-center font-mono text-xs">
              Z
            </div>
            <span>Zeylo</span>
          </Link>

          <nav className="hidden md:flex items-center gap-8 text-xs font-semibold uppercase tracking-wider text-zinc-600">
            <a href="#templates" className="hover:text-[#111111] transition-colors">
              Website Designs
            </a>
            <a href="#how-it-works" className="hover:text-[#111111] transition-colors">
              How It Works
            </a>
            <a href="#features" className="hover:text-[#111111] transition-colors">
              Platform
            </a>
          </nav>

          <div className="flex items-center gap-2.5">
            {isLoggedIn ? (
              <Link
                href={hasStore ? "/dashboard" : "/onboarding"}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#18181B] hover:bg-zinc-800 text-white text-xs font-semibold transition-colors"
              >
                <LayoutDashboard className="w-3.5 h-3.5" />
                <span>{hasStore ? "Open Dashboard" : "Continue Setup"}</span>
              </Link>
            ) : (
              <>
                <Link
                  href="/login"
                  className="px-3.5 py-2 rounded-xl text-xs font-semibold text-zinc-700 hover:bg-zinc-200/60 transition-colors"
                >
                  Sign In
                </Link>
                <Link
                  href="/register"
                  className="px-4 py-2 rounded-xl bg-[#18181B] hover:bg-zinc-800 text-white text-xs font-semibold transition-colors"
                >
                  Start Free
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Monochrome Cream & Charcoal Hero */}
      <section className="bg-[#FAF8F5]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20 lg:py-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white border border-zinc-300 text-xs font-mono text-zinc-700">
                <span>brandname.zelyo.site</span>
                <span className="text-zinc-300">•</span>
                <span>WhatsApp + Cash on Delivery</span>
              </div>

              <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-[#111111] leading-[1.08]">
                Build your business website without writing a line of code
              </h1>

              <p className="text-sm sm:text-lg text-zinc-600 leading-relaxed max-w-xl">
                Choose a website design crafted for nail studios, homemade stitching, cream clothing brands, restaurants, or home-cooked food kitchens. Upload your hero photo and take orders on WhatsApp.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                {isLoggedIn ? (
                  <Link
                    href={hasStore ? "/dashboard" : "/onboarding"}
                    className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-[#18181B] hover:bg-zinc-800 text-white text-sm font-semibold transition-colors shadow-xs"
                  >
                    <span>
                      {hasStore ? `Go to ${user?.tenant?.storeName}` : "Finish Launching Website"}
                    </span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                ) : (
                  <>
                    <Link
                      href="/register"
                      className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-[#18181B] hover:bg-zinc-800 text-white text-sm font-semibold transition-colors shadow-xs"
                    >
                      <span>Create Free Website</span>
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                    <a
                      href="#templates"
                      className="inline-flex items-center gap-2 px-5 py-3.5 rounded-xl bg-white hover:bg-zinc-100 border border-zinc-300 text-[#111111] text-sm font-semibold transition-colors"
                    >
                      <span>Browse 5 Designs</span>
                    </a>
                  </>
                )}
              </div>
            </div>

            {/* Clean Architectural Summary Card */}
            <div className="lg:col-span-5">
              <div className="bg-white border border-zinc-200 rounded-3xl p-5 sm:p-6 shadow-xs space-y-4">
                <div className="flex items-center justify-between border-b border-zinc-200 pb-3">
                  <span className="font-serif font-bold text-sm text-[#111111]">
                    Storefront Platform
                  </span>
                  <span className="text-[11px] font-mono text-zinc-500 bg-[#FAF8F5] border border-zinc-200 px-2.5 py-0.5 rounded-md">
                    .zelyo.site
                  </span>
                </div>

                <div className="space-y-3">
                  <div className="p-4 rounded-2xl bg-[#FAF8F5] border border-zinc-200 space-y-1">
                    <span className="text-[10px] font-mono uppercase tracking-wider text-zinc-500">
                      01 / 5 Industry Website Themes
                    </span>
                    <p className="text-sm font-semibold text-[#111111]">
                      Baby-pink nail studio, blush stitching, cream apparel, yellow/red dining & homemade kitchen
                    </p>
                  </div>

                  <div className="p-4 rounded-2xl bg-[#FAF8F5] border border-zinc-200 space-y-1">
                    <span className="text-[10px] font-mono uppercase tracking-wider text-zinc-500">
                      02 / Direct WhatsApp Ordering
                    </span>
                    <p className="text-sm font-semibold text-[#111111]">
                      Custom sizing, meal plans & cart summaries routed straight to your WhatsApp + COD dashboard
                    </p>
                  </div>

                  <div className="p-4 rounded-2xl bg-[#FAF8F5] border border-zinc-200 space-y-1">
                    <span className="text-[10px] font-mono uppercase tracking-wider text-zinc-500">
                      03 / 100% Original Products
                    </span>
                    <p className="text-sm font-semibold text-[#111111]">
                      Upload your own hero banner and real catalog items with zero fake stock
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5 Website Designs Showcase */}
      <LandingTemplateShowcase isLoggedIn={isLoggedIn} />

      {/* Workflow */}
      <section id="how-it-works" className="py-16 sm:py-24 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        <div className="max-w-xl mb-10">
          <span className="text-xs font-mono uppercase tracking-widest text-zinc-500 font-semibold">
            Workflow
          </span>
          <h2 className="font-serif text-3xl sm:text-4xl font-bold tracking-tight text-[#111111] mt-2">
            Go live in 3 straightforward steps
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white rounded-2xl border border-zinc-200 p-6 space-y-2.5">
            <span className="text-xs font-mono font-bold text-zinc-500">STEP 01</span>
            <h3 className="font-serif text-lg font-bold text-[#111111]">Enter Business Info</h3>
            <p className="text-sm text-zinc-600 leading-relaxed">
              Sign in with Google, pick your business name &amp; website design, and reserve <span className="font-mono text-[#111111]">yourbrand.zelyo.site</span>.
            </p>
          </div>

          <div className="bg-white rounded-2xl border border-zinc-200 p-6 space-y-2.5">
            <span className="text-xs font-mono font-bold text-zinc-500">STEP 02</span>
            <h3 className="font-serif text-lg font-bold text-[#111111]">Select Website Design</h3>
            <p className="text-sm text-zinc-600 leading-relaxed">
              Choose the design and color theme built for your niche, upload your hero banner photo, and customize your copy.
            </p>
          </div>

          <div className="bg-white rounded-2xl border border-zinc-200 p-6 space-y-2.5">
            <span className="text-xs font-mono font-bold text-zinc-500">STEP 03</span>
            <h3 className="font-serif text-lg font-bold text-[#111111]">Publish Original Catalog</h3>
            <p className="text-sm text-zinc-600 leading-relaxed">
              Add your real products or menu items and receive Cash on Delivery orders straight on WhatsApp.
            </p>
          </div>
        </div>
      </section>

      {/* Platform Features */}
      <section id="features" className="pb-20 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          <div className="bg-white rounded-2xl border border-zinc-200 p-5 space-y-2">
            <Globe className="w-5 h-5 text-[#18181B]" />
            <h3 className="font-bold text-sm text-[#111111]">Instant Subdomain</h3>
            <p className="text-xs text-zinc-600 leading-relaxed">
              Drop your clean link straight into Instagram, Facebook, or WhatsApp bios.
            </p>
          </div>

          <div className="bg-white rounded-2xl border border-zinc-200 p-5 space-y-2">
            <Smartphone className="w-5 h-5 text-[#18181B]" />
            <h3 className="font-bold text-sm text-[#111111]">Responsive Every Device</h3>
            <p className="text-xs text-zinc-600 leading-relaxed">
              Tested across mobile phones, tablets, and desktop screens with crisp image framing.
            </p>
          </div>

          <div className="bg-white rounded-2xl border border-zinc-200 p-5 space-y-2">
            <MessageCircle className="w-5 h-5 text-[#25D366]" />
            <h3 className="font-bold text-sm text-[#111111]">WhatsApp Native</h3>
            <p className="text-xs text-zinc-600 leading-relaxed">
              Structured cart orders, sizing requests, and tiffin inquiries straight to WhatsApp.
            </p>
          </div>

          <div className="bg-white rounded-2xl border border-zinc-200 p-5 space-y-2">
            <ShieldCheck className="w-5 h-5 text-[#18181B]" />
            <h3 className="font-bold text-sm text-[#111111]">Zero Commission</h3>
            <p className="text-xs text-zinc-600 leading-relaxed">
              Keep 100% of your Cash on Delivery revenue with built-in order management.
            </p>
          </div>
        </div>
      </section>

      <footer className="mt-auto border-t border-zinc-200 bg-white py-8 px-4">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-zinc-500">
          <div className="flex items-center gap-2 font-serif font-bold text-sm text-[#111111]">
            <Layers className="w-4 h-4 text-[#18181B]" />
            <span>Zeylo</span>
          </div>
          <p>© {new Date().getFullYear()} Zeylo — Pakistani Small Business Storefronts</p>
        </div>
      </footer>
    </main>
  );
}
