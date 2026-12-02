import { HACKATHON_INFO } from "@/data/problemStatements";
import { LogoSlot } from "./LogoSlot";

export function HackathonHeader() {
  return (
    <header className="border-b border-emerald-700/35 bg-[#0F1B14]/95">
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Top Affiliations Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-5">
          <div className="flex items-center gap-2.5">
            <LogoSlot
              src="/logos/vvce.png"
              alt="VVCE Logo"
              fallbackTitle="VVCE"
              fallbackSubtitle="MYSURU"
              size="sm"
            />
            <LogoSlot
              src="/logos/civil.png"
              alt="Department of Civil Engineering Logo"
              fallbackTitle="CIVIL"
              fallbackSubtitle="DEPT"
              size="sm"
            />
            <LogoSlot
              src="/logos/ivc.png"
              alt="Innovators & Visionaries Club Logo"
              fallbackTitle="IVC"
              fallbackSubtitle="CLUB"
              size="sm"
            />
            <span className="ml-1 hidden font-mono text-xs text-slate-300 sm:inline">
              Dept. of Civil Engineering &amp; IVC • VVCE, Mysuru
            </span>
          </div>

          <div className="flex items-center gap-2.5">
            <span className="hidden font-mono text-[11px] uppercase tracking-wider text-emerald-300/80 sm:inline">
              In Collaboration With
            </span>
            <LogoSlot
              src="/logos/inunity.png"
              alt="inunity Logo"
              fallbackTitle="inunity"
              fallbackSubtitle="PARTNER"
              size="sm"
            />
          </div>
        </div>

        {/* Center Event Hero */}
        <div className="mt-7 flex flex-col items-center text-center">
          <LogoSlot
            src="/logos/sustainiq.png"
            alt="SUSTAIN-IQ 2026 Logo"
            fallbackTitle="SIQ"
            fallbackSubtitle="2026"
            size="lg"
          />

          <p className="mt-4 font-mono text-xs font-semibold uppercase tracking-[0.2em] text-emerald-300">
            {HACKATHON_INFO.subtitle}
          </p>

          <h1 className="mt-2 text-4xl font-black tracking-tight text-white sm:text-5xl lg:text-6xl">
            {HACKATHON_INFO.title}
          </h1>

          <p className="mt-2 text-sm font-bold tracking-widest text-emerald-200 sm:text-base">
            {HACKATHON_INFO.tagline}
          </p>

          {/* Compact Event Details Row */}
          <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5 text-xs font-semibold text-slate-200">
            <span className="rounded-md border border-emerald-600/40 bg-emerald-950/60 px-3 py-1.5 text-emerald-200">
              {HACKATHON_INFO.dates}
            </span>
            <span className="rounded-md border border-white/10 bg-white/5 px-3 py-1.5">
              Sports Complex, VVCE, Mysuru
            </span>
            <span className="rounded-md border border-white/10 bg-white/5 px-3 py-1.5">
              4 Domains • 41 Problem Statements
            </span>
            <span className="rounded-md border border-emerald-600/40 bg-emerald-950/60 px-3 py-1.5 text-emerald-200">
              1 PS / Team • Max 2 Teams / PS
            </span>
          </div>
        </div>
      </div>
    </header>
  );
}
