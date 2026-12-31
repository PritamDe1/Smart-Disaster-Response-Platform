import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Shield,
  MapPin,
  Radio,
  Activity,
  Users,
  CheckCircle2,
  AlertTriangle,
  Globe2,
  ChevronDown,
} from "lucide-react";

import LanguageSelector from "../components/LanguageSelector";
import { translations } from "../translations/translations";
function Home() {
  const [language, setLanguage] = useState(() => {
    return localStorage.getItem("smartResponseLanguage") || "en";
  });

  const t = translations[language] || translations.en;

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);
  return (
    <div className="min-h-screen overflow-hidden bg-[#090A0F] text-[#F5F7FA]">

      {/* =====================================================
          NAVBAR
      ===================================================== */}

      <header className="relative z-50 border-b border-white/10 bg-[#090A0F]/80 backdrop-blur-xl">

        <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-6 lg:px-8">

          {/* LOGO */}

          <div className="flex items-center gap-3">

            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#8B5CF6] shadow-[0_0_30px_rgba(139,92,246,0.35)]">

              <Shield size={20} />

            </div>

            <div>

              <h1 className="text-sm font-bold tracking-wide">
                SMART RESPONSE
              </h1>

              <p className="text-[9px] uppercase tracking-[0.25em] text-white/35">
                Disaster Intelligence
              </p>

            </div>

          </div>


          {/* NAVIGATION */}

          <nav className="hidden items-center gap-8 md:flex">

            <a
              href="#platform"
              className="text-sm text-white/50 transition hover:text-white"
            >
              Platform
            </a>

            <a
              href="#capabilities"
              className="text-sm text-white/50 transition hover:text-white"
            >
              Capabilities
            </a>

            <a
              href="#about"
              className="text-sm text-white/50 transition hover:text-white"
            >
              About
            </a>

          </nav>


          {/* RIGHT */}

              <div className="flex items-center gap-3">

                <LanguageSelector
                  language={language}
                  setLanguage={setLanguage}
                />

                <div className="hidden items-center gap-2 sm:flex">

                  <span className="h-2 w-2 animate-pulse rounded-full bg-[#B8F56A]" />

                  <span className="text-[10px] uppercase tracking-wider text-[#B8F56A]">
                    System Online
                  </span>

                </div>

              </div>
        </div>

      </header>


      {/* =====================================================
          HERO SECTION
      ===================================================== */}

      <main>

        <section className="relative overflow-hidden">

          {/* BACKGROUND GLOW */}

          <div className="pointer-events-none absolute left-1/2 top-[-200px] h-[600px] w-[600px] -translate-x-1/2 rounded-full bg-[#8B5CF6]/10 blur-[140px]" />

          <div className="pointer-events-none absolute right-[-150px] top-[300px] h-[400px] w-[400px] rounded-full bg-[#B8F56A]/5 blur-[120px]" />


          <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-6 pb-20 pt-16 lg:grid-cols-[0.9fr_1.1fr] lg:px-8 lg:pb-28 lg:pt-24">


            {/* =================================================
                LEFT HERO CONTENT
            ================================================= */}

            <div>

              {/* SMALL LABEL */}

              <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-[#B8F56A]/20 bg-[#B8F56A]/5 px-4 py-2">

                <Radio
                  size={13}
                  className="text-[#B8F56A]"
                />

                <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#B8F56A]">
                  Intelligent Disaster Response Platform
                </span>

              </div>


              {/* MAIN HEADING */}

              <h2 className="max-w-3xl text-5xl font-bold leading-[1.05] tracking-tight sm:text-6xl lg:text-7xl">

                When disaster strikes,

                <span className="mt-2 block bg-gradient-to-r from-[#8B5CF6] via-[#A78BFA] to-[#B8F56A] bg-clip-text text-transparent">
                  response moves faster.
                </span>

              </h2>


              {/* DESCRIPTION */}

              <p className="mt-7 max-w-xl text-base leading-7 text-white/45 sm:text-lg">

                A unified platform for collecting disaster reports,
                verifying information, understanding incidents and
                coordinating emergency response in real time.

              </p>


              {/* BUTTONS */}

              <div className="mt-9 flex flex-col gap-3 sm:flex-row">


                {/* DASHBOARD BUTTON */}

                <a
                  href="/login"
                  className="group flex items-center justify-center gap-3 rounded-xl bg-[#8B5CF6] px-6 py-3.5 text-sm font-semibold text-white shadow-[0_0_35px_rgba(139,92,246,0.25)] transition hover:-translate-y-0.5 hover:bg-[#9B70F8]"
                >

                  View Live Response 

                  <ArrowRight
                    size={17}
                    className="transition group-hover:translate-x-1"
                  />

                </a>


                {/* REPORT BUTTON */}

                <a
                  href="#report"
                  className="flex items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-6 py-3.5 text-sm font-semibold text-white/80 transition hover:border-[#B8F56A]/30 hover:bg-white/[0.06]"
                >

                  <AlertTriangle size={16} />

                  Report an Incident

                </a>

              </div>


              {/* SMALL INFORMATION */}

              <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-3 text-xs text-white/30">

                <div className="flex items-center gap-2">

                  <CheckCircle2
                    size={14}
                    className="text-[#B8F56A]"
                  />

                  Text-based reporting

                </div>


                <div className="flex items-center gap-2">

                  <Globe2
                    size={14}
                    className="text-[#A78BFA]"
                  />

                  Multilingual support

                </div>


                <div className="flex items-center gap-2">

                  <Activity
                    size={14}
                    className="text-[#FFB454]"
                  />

                  Real-time monitoring

                </div>

              </div>

            </div>


            {/* =================================================
                RIGHT VISUAL
            ================================================= */}

            <div className="relative">

              {/* OUTER GLOW */}

              <div className="absolute inset-8 rounded-[2rem] bg-[#8B5CF6]/10 blur-3xl" />


              {/* COMMAND VISUAL */}

              <div className="relative overflow-hidden rounded-[2rem] border border-white/10 bg-[#101118]/90 p-3 shadow-2xl backdrop-blur-xl">

                {/* TOP BAR */}

                <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">

                  <div className="flex items-center gap-2">

                    <span className="h-2 w-2 animate-pulse rounded-full bg-[#B8F56A]" />

                    <span className="text-[10px] uppercase tracking-[0.18em] text-white/50">
                      Live Situation
                    </span>

                  </div>

                  <span className="text-[9px] text-white/25">
                    COMMAND VIEW
                  </span>

                </div>


                {/* MAP / VISUAL */}

                <div className="relative mt-3 h-[380px] overflow-hidden rounded-[1.5rem] bg-[#0D1117]">


                  {/* GRID */}

                  <div className="absolute inset-0 opacity-20">

                    <div className="absolute left-[15%] top-[-20%] h-[150%] w-px rotate-[28deg] bg-[#8B5CF6]" />

                    <div className="absolute left-[40%] top-[-20%] h-[150%] w-px -rotate-[35deg] bg-[#B8F56A]" />

                    <div className="absolute left-[70%] top-[-20%] h-[150%] w-px rotate-[18deg] bg-[#8B5CF6]" />

                    <div className="absolute left-[-20%] top-[30%] h-px w-[150%] rotate-[10deg] bg-[#B8F56A]" />

                    <div className="absolute left-[-20%] top-[65%] h-px w-[150%] -rotate-[7deg] bg-[#8B5CF6]" />

                  </div>


                  {/* ABSTRACT ROUTES */}

                  <div className="absolute left-[5%] top-[45%] h-[2px] w-[90%] rotate-[-8deg] bg-gradient-to-r from-transparent via-[#8B5CF6]/40 to-transparent" />

                  <div className="absolute left-[15%] top-[65%] h-[2px] w-[75%] rotate-[12deg] bg-gradient-to-r from-transparent via-[#B8F56A]/30 to-transparent" />


                  {/* INCIDENT MARKERS */}

                  <IncidentMarker
                    left="22%"
                    top="25%"
                    color="#FF5C67"
                    label="CRITICAL"
                  />

                  <IncidentMarker
                    left="54%"
                    top="18%"
                    color="#FFB454"
                    label="HIGH"
                  />

                  <IncidentMarker
                    left="72%"
                    top="42%"
                    color="#B8F56A"
                    label="MEDIUM"
                  />

                  <IncidentMarker
                    left="38%"
                    top="64%"
                    color="#8B5CF6"
                    label="VERIFY"
                  />

                  <IncidentMarker
                    left="78%"
                    top="72%"
                    color="#FF5C67"
                    label="CRITICAL"
                  />


                  {/* MAP CENTER */}

                  <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">

                    <div className="relative flex h-14 w-14 items-center justify-center rounded-full border border-[#B8F56A]/40 bg-[#B8F56A]/10">

                      <MapPin
                        size={22}
                        className="text-[#B8F56A]"
                      />

                      <span className="absolute inset-[-12px] animate-ping rounded-full border border-[#B8F56A]/20" />

                    </div>

                  </div>


                  {/* MAP LABEL */}

                  <div className="absolute left-5 top-5">

                    <p className="text-[9px] uppercase tracking-[0.2em] text-white/25">
                      Monitoring Region
                    </p>

                    <p className="mt-1 text-sm font-semibold">
                      Eastern Zone
                    </p>

                  </div>


                  {/* BOTTOM INFO */}

                  <div className="absolute bottom-5 left-5 right-5 flex items-end justify-between gap-4">

                    <div className="rounded-xl border border-white/10 bg-[#090A0F]/85 p-4 backdrop-blur-xl">

                      <div className="flex items-center gap-2">

                        <span className="h-2 w-2 animate-pulse rounded-full bg-[#FF5C67]" />

                        <span className="text-[10px] font-semibold uppercase tracking-wider text-[#FF5C67]">
                          Critical
                        </span>

                      </div>

                      <p className="mt-2 text-sm font-semibold">
                        Flood — Sector 45
                      </p>

                      <p className="mt-1 text-[10px] text-white/30">
                        8 reports • 91% credibility
                      </p>

                    </div>


                    <div className="hidden rounded-xl border border-white/10 bg-[#090A0F]/85 p-3 backdrop-blur-xl sm:block">

                      <p className="text-[9px] uppercase text-white/25">
                        Active
                      </p>

                      <p className="mt-1 text-xl font-bold">
                        24
                      </p>

                    </div>

                  </div>

                </div>


                {/* BOTTOM STATUS */}

                <div className="grid grid-cols-3 gap-2 p-2 pt-3">

                  <StatusCard
                    icon={<AlertTriangle size={14} />}
                    value="24"
                    label="Incidents"
                    color="text-[#FF5C67]"
                  />

                  <StatusCard
                    icon={<CheckCircle2 size={14} />}
                    value="18"
                    label="Verified"
                    color="text-[#B8F56A]"
                  />

                  <StatusCard
                    icon={<Users size={14} />}
                    value="12"
                    label="Teams"
                    color="text-[#A78BFA]"
                  />

                </div>

              </div>

            </div>

          </div>

        </section>


        {/* =====================================================
            PLATFORM STRIP
        ===================================================== */}

        <section
          id="platform"
          className="border-y border-white/10 bg-[#0D0E14]"
        >

          <div className="mx-auto grid max-w-7xl grid-cols-2 px-6 lg:grid-cols-4 lg:px-8">

            <Stat
              value="24"
              label="Active Incidents"
            />

            <Stat
              value="18"
              label="Verified Reports"
            />

            <Stat
              value="12"
              label="Response Teams"
            />

            <Stat
              value="76%"
              label="Verification Rate"
            />

          </div>

        </section>


        {/* =====================================================
            CAPABILITIES
        ===================================================== */}

        <section
          id="capabilities"
          className="mx-auto max-w-7xl px-6 py-24 lg:px-8"
        >

          <div className="max-w-2xl">

            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#B8F56A]">
              Built for response
            </p>

            <h3 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">
              One platform.
              <br />
              Every critical signal.
            </h3>

            <p className="mt-4 text-sm leading-6 text-white/40">
              Smart Response brings disaster reports, verification,
              incident intelligence and emergency coordination into
              one operational environment.
            </p>

          </div>


          <div className="mt-12 grid gap-4 md:grid-cols-3">

               <FeatureCard
                  icon={<Radio size={20} />}
                  title="Live Situation"
                  description="Monitor active incidents and their locations through a unified operational view."
                  link="/live-map"
                />

                <FeatureCard
                    icon={<Activity size={20} />}
                    title="Intelligent Verification"
                    description="Analyze text-based reports and prioritize information that requires attention."
                    link="/verification"
                  />


               <FeatureCard
                  icon={<Globe2 size={20} />}
                  title="Multilingual Reporting"
                  description="Allow citizens to submit disaster information in multiple languages."
                  link="/multilingual-reporting"
                />

          </div>

        </section>


        {/* =====================================================
            FINAL CTA
        ===================================================== */}

        <section
          id="report"
          className="px-6 pb-24 lg:px-8"
        >

          <div className="mx-auto max-w-7xl overflow-hidden rounded-[2rem] border border-[#8B5CF6]/20 bg-gradient-to-br from-[#15121F] to-[#0D1016] p-8 sm:p-12">

            <div className="flex flex-col justify-between gap-8 md:flex-row md:items-center">

              <div>

                <p className="text-xs uppercase tracking-[0.2em] text-[#B8F56A]">
                  Emergency reporting
                </p>

                <h3 className="mt-3 max-w-xl text-3xl font-bold">
                  Every report can help someone respond faster.
                </h3>

                <p className="mt-3 max-w-xl text-sm leading-6 text-white/40">
                  Submit structured text-based disaster information
                  and help response teams understand what is happening.
                </p>

              </div>

                <a
                  href="/report"
                  className="rounded-xl bg-[#B8F56A] px-6 py-3 text-black"
                >
                  Start a Report
                </a>

            </div>

          </div>

        </section>

      </main>


      {/* =====================================================
          FOOTER
      ===================================================== */}

      <footer
        id="about"
        className="border-t border-white/10 px-6 py-8 lg:px-8"
      >

        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-4 sm:flex-row sm:items-center">

          <div className="flex items-center gap-2">

            <Shield
              size={15}
              className="text-[#8B5CF6]"
            />

            <span className="text-xs text-white/40">
              Smart Disaster Response
            </span>

          </div>

          <p className="text-[10px] text-white/25">
            Intelligent response • Verified information • Faster action
          </p>

        </div>

      </footer>

    </div>
  );
}


/* =========================================================
   INCIDENT MARKER
========================================================= */

function IncidentMarker({ left, top, color, label }) {

  return (
    <div
      className="absolute"
      style={{ left, top }}
    >

      <div className="relative">

        <div
          className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-[#0D1117] shadow-lg"
          style={{
            backgroundColor: color,
            boxShadow: `0 0 25px ${color}55`,
          }}
        >

          <span className="h-2 w-2 rounded-full bg-white" />

        </div>

        <div
          className="absolute inset-[-8px] animate-ping rounded-full opacity-20"
          style={{ backgroundColor: color }}
        />

        <span className="absolute left-10 top-1 whitespace-nowrap rounded-md bg-[#090A0F]/80 px-2 py-1 text-[8px] text-white/50 backdrop-blur">
          {label}
        </span>

      </div>

    </div>
  );
}


/* =========================================================
   STATUS CARD
========================================================= */

function StatusCard({ icon, value, label, color }) {

  return (
    <div className="rounded-xl border border-white/10 bg-white/[0.02] p-3">

      <div className={`flex items-center gap-2 ${color}`}>

        {icon}

        <span className="text-lg font-bold">
          {value}
        </span>

      </div>

      <p className="mt-1 text-[9px] uppercase tracking-wider text-white/25">
        {label}
      </p>

    </div>
  );
}


/* =========================================================
   STAT
========================================================= */

function Stat({ value, label }) {

  return (
    <div className="border-r border-white/10 px-5 py-7 first:pl-0 last:border-r-0">

      <p className="text-2xl font-bold sm:text-3xl">
        {value}
      </p>

      <p className="mt-1 text-[9px] uppercase tracking-[0.15em] text-white/30">
        {label}
      </p>

    </div>
  );
}


/* =========================================================
   FEATURE CARD
========================================================= */

function FeatureCard({ icon, title, description, link }) {

  return (
    <div className="group rounded-2xl border border-white/10 bg-[#111219] p-6 transition duration-300 hover:-translate-y-1 hover:border-[#8B5CF6]/30">

      <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#8B5CF6]/10 text-[#A78BFA] transition group-hover:bg-[#8B5CF6]/20">

        {icon}

      </div>

      <h4 className="mt-6 text-lg font-semibold">
        {title}
      </h4>

      <p className="mt-2 text-sm leading-6 text-white/35">
        {description}
      </p>

         <Link
            to={link}
            className="mt-5 flex items-center gap-2 text-[10px] font-semibold uppercase tracking-wider text-[#B8F56A] transition group-hover:translate-x-1"
          >
            Explore
            <ArrowRight size={13} />
        </Link>
    </div>
  );
}


export default Home;