"use client";

import { useState } from "react";
import Link from "next/link";
import { Monitor, Smartphone, ArrowRight, Layout, Columns, Grid } from "lucide-react";
import { WEBSITE_TEMPLATES } from "./storefront/template-catalog";
import TemplateLayoutPreview from "./storefront/TemplateLayoutPreview";

const DEMO_BRANDS: Record<string, { name: string; subdomain: string; city: string }> = {
  nail_studio: { name: "Lilypad Nails Studio", subdomain: "lilypad.zelyo.site", city: "Islamabad" },
  stitch_atelier: { name: "Noor Stitch Atelier", subdomain: "noorstitch.zelyo.site", city: "Lahore" },
  clothing_cream: { name: "Khaas Linen Studio", subdomain: "khaas.zelyo.site", city: "Karachi" },
  restaurant: { name: "Saffron Grill & Cafe", subdomain: "saffrongrill.zelyo.site", city: "Lahore" },
  home_cooking: { name: "Ammi's Home Kitchen", subdomain: "ammiskitchen.zelyo.site", city: "Islamabad" },
};

export default function LandingTemplateShowcase({ isLoggedIn }: { isLoggedIn: boolean }) {
  const [selectedId, setSelectedId] = useState(WEBSITE_TEMPLATES[0].id);
  const [viewportMode, setViewportMode] = useState<"desktop" | "mobile">("desktop");

  const active = WEBSITE_TEMPLATES.find((t) => t.id === selectedId) || WEBSITE_TEMPLATES[0];
  const brandMeta = DEMO_BRANDS[active.id] || DEMO_BRANDS.clothing_cream;

  return (
    <section id="templates" className="py-16 sm:py-24 bg-white border-y border-zinc-200">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-10 sm:mb-12">
          <span className="text-xs font-mono uppercase tracking-widest text-zinc-500 font-semibold">
            Storefront Designs
          </span>
          <h2 className="font-serif text-3xl sm:text-4xl font-bold tracking-tight text-[#111111] mt-2">
            Every business category gets its own palette, navbar, and layout
          </h2>
          <p className="text-sm sm:text-base text-zinc-600 mt-3 leading-relaxed">
            Pick from tailored designs for nail studios, homemade stitching, cream clothing labels, light-yellow & light-red restaurants, and home-cooked food kitchens.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* 5 Template Selector Cards */}
          <div className="lg:col-span-5 space-y-2.5">
            {WEBSITE_TEMPLATES.map((tpl) => {
              const isSelected = tpl.id === selectedId;
              return (
                <button
                  key={tpl.id}
                  type="button"
                  onClick={() => setSelectedId(tpl.id)}
                  className={`w-full text-left p-4 rounded-2xl border transition-all ${
                    isSelected
                      ? "bg-[#18181B] border-[#18181B] text-white shadow-sm"
                      : "bg-[#FAF8F5] border-zinc-200 text-[#111111] hover:border-zinc-400 hover:bg-white"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-serif font-bold text-base">{tpl.name}</span>
                    <div className="flex items-center gap-1 shrink-0">
                      {tpl.swatches.map((hex) => (
                        <span
                          key={hex}
                          className="w-3.5 h-3.5 rounded-full border border-black/20"
                          style={{ backgroundColor: hex }}
                        />
                      ))}
                    </div>
                  </div>
                  <p className={`text-xs font-medium mt-1 ${isSelected ? "text-zinc-300" : "text-zinc-600"}`}>
                    {tpl.businessTypes}
                  </p>
                </button>
              );
            })}
          </div>

          {/* Interactive Preview Panel */}
          <div className="lg:col-span-7 bg-[#FAF8F5] rounded-3xl border border-zinc-200 p-4 sm:p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2 bg-white border border-zinc-200 px-3 py-1.5 rounded-xl text-xs font-mono text-zinc-700">
                <span className="w-2 h-2 rounded-full bg-emerald-500" />
                <span>{brandMeta.subdomain}</span>
              </div>

              <div className="inline-flex items-center gap-1 p-1 bg-white border border-zinc-200 rounded-xl">
                <button
                  type="button"
                  onClick={() => setViewportMode("desktop")}
                  className={`px-3 py-1 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 transition-colors ${
                    viewportMode === "desktop" ? "bg-[#18181B] text-white" : "text-zinc-600"
                  }`}
                >
                  <Monitor className="w-3.5 h-3.5" />
                  <span>Desktop</span>
                </button>
                <button
                  type="button"
                  onClick={() => setViewportMode("mobile")}
                  className={`px-3 py-1 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 transition-colors ${
                    viewportMode === "mobile" ? "bg-[#18181B] text-white" : "text-zinc-600"
                  }`}
                >
                  <Smartphone className="w-3.5 h-3.5" />
                  <span>Mobile</span>
                </button>
              </div>
            </div>

            <div className="flex justify-center">
              <div className={`transition-all duration-300 ${viewportMode === "mobile" ? "w-full max-w-[320px]" : "w-full"}`}>
                <TemplateLayoutPreview
                  templateId={active.id}
                  storeName={brandMeta.name}
                  tagline={active.defaultTagline}
                  heroCtaText={active.defaultCta}
                  heroBadge={active.defaultBadge}
                  accentColor={active.defaultColor}
                  city={brandMeta.city}
                />
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-zinc-200 p-4 grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div className="space-y-1">
                <span className="text-[10px] font-mono uppercase text-zinc-400 flex items-center gap-1">
                  <Layout className="w-3 h-3" /> Navbar
                </span>
                <p className="font-medium text-zinc-800">{active.navbarStyle}</p>
              </div>
              <div className="space-y-1">
                <span className="text-[10px] font-mono uppercase text-zinc-400 flex items-center gap-1">
                  <Columns className="w-3 h-3" /> Hero Section
                </span>
                <p className="font-medium text-zinc-800">{active.heroStyle}</p>
              </div>
              <div className="space-y-1">
                <span className="text-[10px] font-mono uppercase text-zinc-400 flex items-center gap-1">
                  <Grid className="w-3 h-3" /> Showcase
                </span>
                <p className="font-medium text-zinc-800">{active.showcaseStyle}</p>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
              <p className="text-xs text-zinc-600 max-w-md">{active.description}</p>
              <Link
                href={isLoggedIn ? `/onboarding?template=${active.id}` : `/register?template=${active.id}`}
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#18181B] hover:bg-zinc-800 text-white text-xs font-semibold shrink-0 transition-colors"
              >
                <span>Use This Design</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
