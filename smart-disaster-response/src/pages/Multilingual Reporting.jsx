import { useMemo, useState } from "react";
import {
  Languages,
  Globe2,
  MapPin,
  Send,
  Mic,
  ImagePlus,
  FileText,
  CheckCircle2,
  ArrowRight,
  Sparkles,
  ShieldCheck,
  Clock3,
  AlertTriangle,
  Volume2,
  Copy,
  RefreshCw,
} from "lucide-react";

function MultilingualReporting() {
  const [language, setLanguage] = useState("English");
  const [incidentType, setIncidentType] = useState("Flood");
  const [location, setLocation] = useState("");
  const [reportText, setReportText] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [translatedText, setTranslatedText] = useState("");
  const [isTranslating, setIsTranslating] = useState(false);

  const languages = useMemo(
    () => [
      {
        name: "English",
        native: "English",
        code: "EN",
      },
      {
        name: "Hindi",
        native: "हिन्दी",
        code: "HI",
      },
      {
        name: "Bengali",
        native: "বাংলা",
        code: "BN",
      },
      {
        name: "Tamil",
        native: "தமிழ்",
        code: "TA",
      },
      {
        name: "Telugu",
        native: "తెలుగు",
        code: "TE",
      },
      {
        name: "Marathi",
        native: "मराठी",
        code: "MR",
      },
    ],
    []
  );

  const incidentTypes = [
    "Flood",
    "Fire",
    "Road Block",
    "Building Collapse",
    "Landslide",
    "Cyclone",
    "Other",
  ];

  const handleTranslatePreview = () => {
    if (!reportText.trim()) return;

    setIsTranslating(true);
    setTranslatedText("");

    setTimeout(() => {
      setTranslatedText(
        `Normalized report: ${reportText.trim()}`
      );

      setIsTranslating(false);
    }, 900);
  };

  const handleSubmit = () => {
    if (!reportText.trim() || !location.trim()) return;

    setSubmitted(true);
  };

  const handleNewReport = () => {
    setSubmitted(false);
    setReportText("");
    setLocation("");
    setTranslatedText("");
  };

  return (
    <div className="min-h-screen bg-[#090A0F] text-[#F5F7FA]">

      {/* HEADER */}

      <header className="sticky top-0 z-40 border-b border-white/10 bg-[#090A0F]/85 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4 lg:px-8">

          <div className="flex items-center gap-3">

            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#8B5CF6] shadow-[0_0_30px_rgba(139,92,246,0.3)]">
              <Languages size={20} />
            </div>

            <div>
              <h1 className="text-sm font-bold tracking-wide">
                MULTILINGUAL REPORTING
              </h1>

              <p className="text-[9px] uppercase tracking-[0.22em] text-white/35">
                Citizen Disaster Reporting
              </p>
            </div>

          </div>

          <div className="hidden items-center gap-2 sm:flex">

            <span className="h-2 w-2 animate-pulse rounded-full bg-[#B8F56A]" />

            <span className="text-[10px] uppercase tracking-wider text-[#B8F56A]">
              Reporting Network Active
            </span>

          </div>

        </div>
      </header>

      <main className="mx-auto max-w-7xl px-6 py-8 lg:px-8">

        {/* HERO */}

        <section className="relative overflow-hidden rounded-[2rem] border border-white/10 bg-gradient-to-br from-[#15121F] via-[#101118] to-[#0D1117] p-7 lg:p-10">

          <div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-[#8B5CF6]/10 blur-3xl" />

          <div className="relative grid gap-10 lg:grid-cols-[1.2fr_0.8fr]">

            <div>

              <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#B8F56A]/20 bg-[#B8F56A]/5 px-3 py-2">

                <Globe2
                  size={13}
                  className="text-[#B8F56A]"
                />

                <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#B8F56A]">
                  Speak in your language
                </span>

              </div>

              <h2 className="max-w-3xl text-4xl font-bold leading-tight sm:text-5xl">

                Every language.
                <span className="block bg-gradient-to-r from-[#8B5CF6] via-[#A78BFA] to-[#B8F56A] bg-clip-text text-transparent">
                  One emergency signal.
                </span>

              </h2>

              <p className="mt-5 max-w-2xl text-sm leading-7 text-white/40">
                Submit disaster information in the language you are most
                comfortable with. The platform prepares your report for
                verification and response teams.
              </p>

            </div>

            {/* LANGUAGE VISUAL */}

            <div className="flex items-center justify-center">

              <div className="relative h-48 w-48">

                <div className="absolute inset-0 rounded-full border border-[#8B5CF6]/20" />

                <div className="absolute inset-5 rounded-full border border-[#B8F56A]/20" />

                <div className="absolute inset-10 flex items-center justify-center rounded-full bg-[#8B5CF6]/10">

                  <Languages
                    size={38}
                    className="text-[#A78BFA]"
                  />

                </div>

                <span className="absolute left-0 top-10 rounded-full border border-white/10 bg-[#101118] px-2 py-1 text-[9px] text-white/40">
                  हिन्दी
                </span>

                <span className="absolute right-0 top-20 rounded-full border border-white/10 bg-[#101118] px-2 py-1 text-[9px] text-white/40">
                  বাংলা
                </span>

                <span className="absolute bottom-5 left-10 rounded-full border border-white/10 bg-[#101118] px-2 py-1 text-[9px] text-white/40">
                  தமிழ்
                </span>

              </div>

            </div>

          </div>

        </section>

        {/* MAIN CONTENT */}

        <section className="mt-6 grid gap-6 lg:grid-cols-[1.35fr_0.65fr]">

          {/* REPORT FORM */}

          <div className="rounded-2xl border border-white/10 bg-[#101118]">

            <div className="border-b border-white/10 p-6">

              <div className="flex items-start justify-between gap-4">

                <div>

                  <p className="text-[10px] uppercase tracking-[0.18em] text-[#B8F56A]">
                    New Emergency Report
                  </p>

                  <h3 className="mt-1 text-xl font-semibold">
                    Tell us what is happening
                  </h3>

                  <p className="mt-2 max-w-xl text-xs leading-6 text-white/30">
                    Provide the information you know. You can write naturally
                    in your preferred language.
                  </p>

                </div>

                <div className="hidden rounded-xl bg-[#8B5CF6]/10 p-3 text-[#A78BFA] sm:block">
                  <FileText size={20} />
                </div>

              </div>

            </div>

            <div className="space-y-6 p-6">

              {/* LANGUAGE */}

              <div>

                <label className="mb-3 block text-[10px] uppercase tracking-[0.15em] text-white/30">
                  Choose your language
                </label>

                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">

                  {languages.map((item) => (

                    <button
                      key={item.name}
                      onClick={() => setLanguage(item.name)}
                      className={`rounded-xl border p-3 text-left transition ${
                        language === item.name
                          ? "border-[#8B5CF6]/60 bg-[#8B5CF6]/10"
                          : "border-white/10 bg-white/[0.02] hover:border-white/20"
                      }`}
                    >

                      <div className="flex items-center justify-between">

                        <span className="text-xs font-medium">
                          {item.native}
                        </span>

                        {language === item.name && (
                          <CheckCircle2
                            size={14}
                            className="text-[#B8F56A]"
                          />
                        )}

                      </div>

                      <p className="mt-1 text-[9px] text-white/25">
                        {item.name} · {item.code}
                      </p>

                    </button>

                  ))}

                </div>

              </div>

              {/* INCIDENT TYPE */}

              <div>

                <label className="mb-2 block text-[10px] uppercase tracking-[0.15em] text-white/30">
                  Incident type
                </label>

                <select
                  value={incidentType}
                  onChange={(e) =>
                    setIncidentType(e.target.value)
                  }
                  className="w-full rounded-xl border border-white/10 bg-black/20 px-4 py-3 text-xs text-white/70 outline-none focus:border-[#8B5CF6]/50"
                >

                  {incidentTypes.map((type) => (
                    <option
                      key={type}
                      value={type}
                      className="bg-[#101118]"
                    >
                      {type}
                    </option>
                  ))}

                </select>

              </div>

              {/* LOCATION */}

              <div>

                <label className="mb-2 block text-[10px] uppercase tracking-[0.15em] text-white/30">
                  Incident location
                </label>

                <div className="relative">

                  <MapPin
                    size={15}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-white/25"
                  />

                  <input
                    value={location}
                    onChange={(e) =>
                      setLocation(e.target.value)
                    }
                    placeholder="Enter area, street, landmark or locality"
                    className="w-full rounded-xl border border-white/10 bg-black/20 py-3 pl-11 pr-4 text-xs text-white outline-none placeholder:text-white/20 focus:border-[#8B5CF6]/50"
                  />

                </div>

              </div>

              {/* TEXT REPORT */}

              <div>

                <div className="mb-2 flex items-center justify-between">

                  <label className="text-[10px] uppercase tracking-[0.15em] text-white/30">
                    Describe the situation
                  </label>

                  <span className="text-[9px] text-white/20">
                    Text report
                  </span>

                </div>

                <textarea
                  value={reportText}
                  onChange={(e) =>
                    setReportText(e.target.value)
                  }
                  placeholder={
                    language === "Hindi"
                      ? "यहाँ घटना के बारे में लिखें..."
                      : language === "Bengali"
                      ? "ঘটনা সম্পর্কে এখানে লিখুন..."
                      : "Describe what you are seeing, what happened and who may be affected..."
                  }
                  className="h-40 w-full resize-none rounded-xl border border-white/10 bg-black/20 p-4 text-xs leading-6 text-white outline-none placeholder:text-white/20 focus:border-[#8B5CF6]/50"
                />

                <div className="mt-2 flex justify-between text-[9px] text-white/20">

                  <span>
                    Write naturally. No special format required.
                  </span>

                  <span>
                    {reportText.length} characters
                  </span>

                </div>

              </div>

              {/* ATTACHMENTS */}

              <div>

                <label className="mb-2 block text-[10px] uppercase tracking-[0.15em] text-white/30">
                  Supporting evidence
                </label>

                <div className="grid gap-2 sm:grid-cols-3">

                  <AttachmentButton
                    icon={<ImagePlus size={16} />}
                    title="Add Image"
                    subtitle="Coming soon"
                  />

                  <AttachmentButton
                    icon={<Mic size={16} />}
                    title="Add Audio"
                    subtitle="Coming soon"
                  />

                  <AttachmentButton
                    icon={<MapPin size={16} />}
                    title="Use Location"
                    subtitle="Coming soon"
                  />

                </div>

              </div>

              {/* TRANSLATION PREVIEW */}

              <div className="rounded-2xl border border-[#8B5CF6]/20 bg-[#8B5CF6]/5 p-4">

                <div className="flex items-start gap-3">

                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#8B5CF6]/10 text-[#A78BFA]">
                    <Sparkles size={16} />
                  </div>

                  <div className="flex-1">

                    <p className="text-xs font-semibold">
                      Response-ready preview
                    </p>

                    <p className="mt-1 text-[9px] leading-5 text-white/30">
                      The future backend can translate and normalize this
                      report before sending it to verification.
                    </p>

                    <button
                      onClick={handleTranslatePreview}
                      disabled={!reportText.trim() || isTranslating}
                      className="mt-3 flex items-center gap-2 rounded-lg border border-[#8B5CF6]/30 bg-[#8B5CF6]/10 px-3 py-2 text-[10px] text-[#A78BFA] transition hover:bg-[#8B5CF6]/20 disabled:opacity-40"
                    >

                      {isTranslating ? (
                        <>
                          <RefreshCw
                            size={13}
                            className="animate-spin"
                          />
                          Preparing...
                        </>
                      ) : (
                        <>
                          <Languages size={13} />
                          Prepare Preview
                        </>
                      )}

                    </button>

                  </div>

                </div>

                {translatedText && (

                  <div className="mt-4 rounded-xl border border-white/10 bg-black/20 p-3">

                    <div className="flex items-center justify-between">

                      <span className="text-[9px] uppercase tracking-wider text-white/25">
                        Normalized preview
                      </span>

                      <Copy
                        size={12}
                        className="text-white/20"
                      />

                    </div>

                    <p className="mt-2 text-xs leading-6 text-white/50">
                      {translatedText}
                    </p>

                  </div>

                )}

              </div>

              {/* SUBMIT */}

              <button
                onClick={handleSubmit}
                disabled={!reportText.trim() || !location.trim()}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#B8F56A] px-5 py-4 text-xs font-bold text-black transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-40"
              >

                <Send size={15} />

                Submit Emergency Report

                <ArrowRight size={15} />

              </button>

            </div>

          </div>

          {/* RIGHT SIDE */}

          <div className="space-y-6">

            {/* LANGUAGE STATUS */}

            <div className="rounded-2xl border border-white/10 bg-[#101118] p-5">

              <div className="flex items-center gap-3">

                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#8B5CF6]/10 text-[#A78BFA]">
                  <Globe2 size={19} />
                </div>

                <div>

                  <h3 className="text-sm font-semibold">
                    Language Support
                  </h3>

                  <p className="text-[9px] text-white/30">
                    Available reporting languages
                  </p>

                </div>

              </div>

              <div className="mt-5 space-y-2">

                {languages.map((item) => (

                  <div
                    key={item.name}
                    className="flex items-center justify-between rounded-lg border border-white/5 bg-white/[0.02] p-3"
                  >

                    <div className="flex items-center gap-2">

                      <span className="text-xs">
                        {item.native}
                      </span>

                      <span className="text-[9px] text-white/25">
                        {item.name}
                      </span>

                    </div>

                    <span className="flex items-center gap-1 text-[9px] text-[#B8F56A]">

                      <span className="h-1.5 w-1.5 rounded-full bg-[#B8F56A]" />

                      Ready

                    </span>

                  </div>

                ))}

              </div>

            </div>

            {/* HOW IT WORKS */}

            <div className="rounded-2xl border border-[#B8F56A]/15 bg-gradient-to-br from-[#111713] to-[#101118] p-5">

              <p className="text-[10px] uppercase tracking-[0.18em] text-[#B8F56A]">
                How it works
              </p>

              <h3 className="mt-1 text-lg font-semibold">
                From voice to response
              </h3>

              <div className="mt-5 space-y-4">

                <ProcessStep
                  number="01"
                  title="Citizen reports"
                  description="Submit information in a preferred language."
                />

                <ProcessStep
                  number="02"
                  title="Language processing"
                  description="Backend can normalize and translate the report."
                />

                <ProcessStep
                  number="03"
                  title="Verification"
                  description="The report enters the intelligent verification queue."
                />

                <ProcessStep
                  number="04"
                  title="Response"
                  description="Verified information reaches the response workflow."
                />

              </div>

            </div>

            {/* TRUST CARD */}

            <div className="rounded-2xl border border-white/10 bg-[#101118] p-5">

              <div className="flex items-center gap-3">

                <ShieldCheck
                  size={19}
                  className="text-[#B8F56A]"
                />

                <div>

                  <p className="text-xs font-semibold">
                    Structured reporting
                  </p>

                  <p className="mt-1 text-[9px] text-white/30">
                    Designed for faster verification
                  </p>

                </div>

              </div>

              <div className="mt-4 grid grid-cols-2 gap-2">

                <MiniStat
                  icon={<Clock3 size={13} />}
                  value="< 2 min"
                  label="Target review"
                />

                <MiniStat
                  icon={<AlertTriangle size={13} />}
                  value="Priority"
                  label="Critical signals"
                />

              </div>

            </div>

          </div>

        </section>

        {/* SUCCESS */}

        {submitted && (

          <section className="mt-6 overflow-hidden rounded-2xl border border-[#B8F56A]/20 bg-[#B8F56A]/5">

            <div className="flex flex-col gap-5 p-6 sm:flex-row sm:items-center sm:justify-between">

              <div className="flex items-start gap-4">

                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#B8F56A]/10 text-[#B8F56A]">
                  <CheckCircle2 size={22} />
                </div>

                <div>

                  <p className="text-sm font-semibold">
                    Report prepared successfully
                  </p>

                  <p className="mt-1 max-w-xl text-xs leading-6 text-white/35">
                    Your report has been added to the response workflow.
                    Backend integration will later connect this submission
                    to verification and incident management.
                  </p>

                </div>

              </div>

              <button
                onClick={handleNewReport}
                className="flex items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 text-xs text-white/60 hover:text-white"
              >
                <RefreshCw size={13} />
                New Report
              </button>

            </div>

          </section>

        )}

      </main>

    </div>
  );
}


/* =========================================================
   ATTACHMENT BUTTON
========================================================= */

function AttachmentButton({
  icon,
  title,
  subtitle,
}) {
  return (
    <button
      type="button"
      className="flex items-center gap-3 rounded-xl border border-dashed border-white/10 bg-white/[0.02] p-3 text-left transition hover:border-[#8B5CF6]/30 hover:bg-[#8B5CF6]/5"
    >

      <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/5 text-white/40">
        {icon}
      </div>

      <div>

        <p className="text-[10px] font-medium text-white/60">
          {title}
        </p>

        <p className="mt-1 text-[8px] text-white/20">
          {subtitle}
        </p>

      </div>

    </button>
  );
}


/* =========================================================
   PROCESS STEP
========================================================= */

function ProcessStep({
  number,
  title,
  description,
}) {
  return (
    <div className="flex gap-3">

      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/[0.03] font-mono text-[9px] text-[#A78BFA]">
        {number}
      </div>

      <div>

        <p className="text-xs font-medium">
          {title}
        </p>

        <p className="mt-1 text-[9px] leading-5 text-white/30">
          {description}
        </p>

      </div>

    </div>
  );
}


/* =========================================================
   MINI STAT
========================================================= */

function MiniStat({
  icon,
  value,
  label,
}) {
  return (
    <div className="rounded-xl border border-white/5 bg-white/[0.02] p-3">

      <div className="flex items-center gap-2 text-white/30">
        {icon}

        <span className="text-[9px]">
          {label}
        </span>
      </div>

      <p className="mt-2 text-sm font-semibold">
        {value}
      </p>

    </div>
  );
}


export default MultilingualReporting;