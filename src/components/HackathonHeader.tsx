import { HACKATHON_INFO } from "@/data/problemStatements";
import { LogoSlot } from "./LogoSlot";

export function HackathonHeader() {
  return (
    <header className="relative overflow-hidden border-b-4 border-[#66BB6A] bg-gradient-to-br from-[#0F2F21] via-[#143D2B] to-[#1B4D3E] text-white shadow-md">
      {/* Subtle Minecraft-inspired block grid accents */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-10"
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(255,255,255,0.2) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.2) 1px, transparent 1px)",
          backgroundSize: "32px 32px",
        }}
      />

      <div className="relative mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        {/* Top Organizer & Partner Logo Strip */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/15 pb-5">
          <div className="flex items-center gap-3">
            <LogoSlot
              src="/logos/vvce.png"
              alt="Vidyavardhaka College of Engineering Logo"
              fallbackTitle="VVCE"
              fallbackSubtitle="LOGO"
            />
            <LogoSlot
              src="/logos/civil.png"
              alt="Department of Civil Engineering Logo"
              fallbackTitle="CIVIL"
              fallbackSubtitle="DEPT"
            />
            <div className="hidden sm:block">
              <p className="text-xs font-semibold uppercase tracking-wider text-emerald-200">
                Vidyavardhaka College of Engineering, Mysuru
              </p>
              <p className="text-xs text-emerald-100/85">
                Department of Civil Engineering &amp; Innovators &amp; Visionaries Club (IVC)
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden text-right sm:block">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-emerald-200">
                Founding Collaborator &amp; Mentoring Partner
              </p>
              <p className="text-xs font-medium text-white">inunity • IVC</p>
            </div>
            <LogoSlot
              src="/logos/ivc.png"
              alt="Innovators and Visionaries Club Logo"
              fallbackTitle="IVC"
              fallbackSubtitle="CLUB"
            />
            <LogoSlot
              src="/logos/inunity.png"
              alt="inunity Partner Logo"
              fallbackTitle="inunity"
              fallbackSubtitle="PARTNER"
            />
          </div>
        </div>

        {/* Main Event Title & Details */}
        <div className="mt-6 flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-start gap-4">
            <LogoSlot
              src="/logos/sustainiq.png"
              alt="SUSTAIN-IQ 2026 Emblem"
              fallbackTitle="SIQ"
              fallbackSubtitle="2026"
              size="lg"
            />
            <div>
              <div className="inline-flex items-center gap-2 rounded-sm border border-[#66BB6A]/50 bg-[#66BB6A]/15 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-widest text-[#A7F3D0]">
                <span className="inline-block h-2 w-2 bg-[#66BB6A]" />
                {HACKATHON_INFO.subtitle}
              </div>

              <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-white sm:text-4xl lg:text-5xl">
                {HACKATHON_INFO.title}
              </h1>

              <p className="mt-1 text-sm font-bold tracking-wide text-[#95D5B2] sm:text-base">
                {HACKATHON_INFO.tagline}{" "}
                <span className="font-normal text-emerald-100/85">
                  — Official Problem Statement Selection Portal
                </span>
              </p>
            </div>
          </div>

          {/* Date & Venue Card */}
          <div className="grid grid-cols-1 gap-2.5 rounded-lg border border-white/15 bg-black/20 p-3.5 text-xs sm:grid-cols-2 lg:min-w-[390px]">
            <div>
              <p className="font-semibold uppercase tracking-wider text-emerald-300">
                Hackathon Dates
              </p>
              <p className="mt-0.5 text-sm font-bold text-white">
                {HACKATHON_INFO.dates}
              </p>
            </div>
            <div>
              <p className="font-semibold uppercase tracking-wider text-emerald-300">
                Venue
              </p>
              <p className="mt-0.5 font-medium text-emerald-50">
                Sports Complex, VVCE, Mysuru
              </p>
            </div>
            <div className="sm:col-span-2 border-t border-white/10 pt-2">
              <p className="text-emerald-100/90">
                <span className="font-semibold text-emerald-300">Organizers:</span>{" "}
                {HACKATHON_INFO.organizers} •{" "}
                <span className="font-semibold text-emerald-300">Partner:</span> inunity
              </p>
            </div>
          </div>
        </div>

        {/* Key Hackathon & Allocation Badges */}
        <div className="mt-6 flex flex-wrap items-center gap-2">
          {[
            HACKATHON_INFO.stats.duration,
            HACKATHON_INFO.stats.domains,
            HACKATHON_INFO.stats.challenges,
            HACKATHON_INFO.stats.slotsPerPs,
            HACKATHON_INFO.stats.allocationRule,
            "One Team • One Official Problem",
          ].map((badge) => (
            <span
              key={badge}
              className="inline-flex items-center gap-1.5 rounded-sm border border-emerald-400/30 bg-white/10 px-2.5 py-1 text-xs font-semibold text-emerald-50"
            >
              <span className="h-1.5 w-1.5 bg-[#66BB6A]" />
              {badge}
            </span>
          ))}
        </div>
      </div>
    </header>
  );
}
