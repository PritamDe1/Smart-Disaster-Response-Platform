
import { useNavigate } from "react-router-dom";

import {
  Bell,
  Search,
  Shield,
  MapPin,
  AlertTriangle,
  CheckCircle2,
  Clock3,
  Users,
  FileText,
  Activity,
  ArrowUpRight,
  ChevronRight,
  Radio,
  Languages,
  Navigation,
} from "lucide-react";

const stats = [
  {
    label: "Active Incidents",
    value: "24",
    change: "+6 today",
    icon: AlertTriangle,
    accent: "text-[#FF5C67]",
  },
  {
    label: "Verified Reports",
    value: "18",
    change: "76% verified",
    icon: CheckCircle2,
    accent: "text-[#B8F56A]",
  },
  {
    label: "Awaiting Verification",
    value: "04",
    change: "Needs review",
    icon: Clock3,
    accent: "text-[#FFB454]",
  },
  {
    label: "Response Teams",
    value: "12",
    change: "8 deployed",
    icon: Users,
    accent: "text-[#8B5CF6]",
  },
];

const incidents = [
  {
    id: "#1042",
    type: "Flood",
    location: "Sector 45",
    severity: "Critical",
    status: "In Progress",
    credibility: "91%",
  },
  {
    id: "#1043",
    type: "Fire",
    location: "City Center",
    severity: "Critical",
    status: "Unassigned",
    credibility: "96%",
  },
  {
    id: "#1044",
    type: "Road Block",
    location: "Green Park",
    severity: "Medium",
    status: "Resolved",
    credibility: "78%",
  },
];

const alerts = [
  {
    title: "Heavy Rainfall Alert",
    description: "Waterlogging reported around Sector 45.",
    time: "10:25 AM",
    type: "critical",
  },
  {
    title: "New Critical Incident",
    description: "Building collapse reported in Sector 12.",
    time: "10:10 AM",
    type: "warning",
  },
  {
    title: "Road Closed",
    description: "Main road temporarily blocked.",
    time: "10:05 AM",
    type: "info",
  },
];

function Dashboard() {
   const navigate = useNavigate();
  return (
    <div className="min-h-screen bg-[#090A0F] text-[#F5F7FA]">

      {/* ================= NAVBAR ================= */}

      <header className="sticky top-0 z-50 border-b border-white/10 bg-[#090A0F]/90 backdrop-blur-xl">

        <div className="flex h-20 items-center justify-between px-5 lg:px-7">

          {/* BRAND */}

          <div className="flex items-center gap-3">

          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#8B5CF6] shadow-[0_0_25px_rgba(139,92,246,0.25)]">
              <Shield size={21} />
          </div>

            <div>

              <p className="text-base font-bold tracking-wide">
                🚨 SMART RESPONSE
              </p>

              <p className="text-[10px] uppercase tracking-[0.2em] text-white/40">
                Disaster Intelligence
              </p>

            </div>

          </div>


          {/* SEARCH */}

          <div className="hidden w-[420px] items-center gap-3 rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3 lg:flex">
            <Search size={16} className="text-white/40" />

            <input
              type="text"
              placeholder="Search incidents, reports, locations..."
              className="w-full bg-transparent text-sm outline-none placeholder:text-white/30"
            />

            <span className="rounded-md border border-white/10 px-2 py-0.5 text-[10px] text-white/30">
              /
            </span>

          </div>


          {/* RIGHT */}

          <div className="flex items-center gap-4">

            <div className="hidden items-center gap-2 rounded-full border border-[#B8F56A]/20 bg-[#B8F56A]/5 px-3 py-1.5 sm:flex">

              <span className="h-2 w-2 animate-pulse rounded-full bg-[#B8F56A]" />

              <span className="text-[11px] font-semibold uppercase tracking-wider text-[#B8F56A]">
                System Operational
              </span>

            </div>

          <button className="relative rounded-xl p-2.5 hover:bg-white/5">
             <Bell size={20} />

              <span className="absolute right-1 top-1 h-1.5 w-1.5 rounded-full bg-[#FF5C67]" />

            </button>

            <a
              href="/profile"
              className="flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br from-[#8B5CF6] to-[#B8F56A] text-sm font-bold text-black cursor-pointer hover:scale-105 transition-transform"
            >
              PI
            </a>
          </div>

        </div>

      </header>


      {/* ================= MAIN ================= */}

      <div className="flex">

        {/* ================= SIDEBAR ================= */}

        <aside className="hidden w-60 shrink-0 border-r border-white/10 bg-[#0C0D13] lg:block">

          <div className="sticky top-16 p-4">

            <p className="mb-3 px-3 text-[10px] font-semibold uppercase tracking-[0.2em] text-white/30">
              Command Center
            </p>

            <SidebarItem
              icon={<Activity size={16} />}
              label="Dashboard"
              active
            />

           <a
              href="/dashboard/live-map"
              className="block"
            >
              <SidebarItem
                icon={<MapPin size={16} />}
                label="Live Map"
              />
            </a>

            <SidebarItem
              icon={<AlertTriangle size={16} />}
              label="Incidents"
            />

            <SidebarItem
              icon={<FileText size={16} />}
              label="Reports"
            />

            <SidebarItem
             icon={<CheckCircle2 size={16} />}
             label="Verification"
             onClick={() => navigate("/verification")}
            />

            <SidebarItem
              icon={<Navigation size={16} />}
              label="Resources"
            />

            <SidebarItem
              icon={<Users size={16} />}
              label="Teams"
            />

            <SidebarItem
              icon={<Bell size={16} />}
              label="Alerts"
              badge="5"
            />

            <SidebarItem
              icon={<Activity size={16} />}
              label="Analytics"
              onClick={() => navigate("/analytics")}
            />

            <div className="my-5 border-t border-white/10" />

            <p className="mb-3 px-3 text-[10px] font-semibold uppercase tracking-[0.2em] text-white/30">
              System
            </p>

            <SidebarItem
              icon={<Languages size={16} />}
              label="Languages"
            />

            <SidebarItem
              icon={<Shield size={16} />}
              label="Settings"
            />

          </div>

        </aside>


        {/* ================= CONTENT ================= */}

        <main className="min-w-0 flex-1 p-5 lg:p-7">

          {/* PAGE HEADER */}

          <div className="mb-7 flex flex-col justify-between gap-4 md:flex-row md:items-end">

            <div>

              <div className="mb-2 flex items-center gap-2 text-xs text-white/40">

                <span>Command Center</span>

                <ChevronRight size={12} />

                <span className="text-[#B8F56A]">
                  Dashboard
                </span>

              </div>

              <h1 className="text-3xl font-bold tracking-tight">
                Situation Overview
              </h1>

              <p className="mt-1 text-sm text-white/40">
                Monitor incidents, verification and response activity.
              </p>

            </div>

            <div className="text-right">

              <p className="text-xs text-white/30">
                FRIDAY • 21 AUGUST 2026
              </p>

              <p className="mt-1 text-sm font-medium">
                12:42 AM
              </p>

            </div>

          </div>


          {/* ================= STATS ================= */}

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">

            {stats.map((stat) => {

              const Icon = stat.icon;

              return (
                <div
                  key={stat.label}
                  className="group relative overflow-hidden rounded-2xl border border-white/10 bg-[#111219] p-5 transition duration-300 hover:-translate-y-1 hover:border-[#8B5CF6]/40"
                >

                  <div className="absolute -right-8 -top-8 h-24 w-24 rounded-full bg-[#8B5CF6]/5 blur-2xl" />

                  <div className="relative flex items-start justify-between">

                    <div>

                      <p className="text-xs uppercase tracking-wider text-white/35">
                        {stat.label}
                      </p>

                      <p className="mt-3 text-3xl font-bold">
                        {stat.value}
                      </p>

                      <p className={`mt-2 text-xs ${stat.accent}`}>
                        {stat.change}
                      </p>

                    </div>

                    <div className={`rounded-xl bg-white/5 p-2.5 ${stat.accent}`}>
                      <Icon size={18} />
                    </div>

                  </div>

                </div>
              );

            })}

          </div>


          {/* ================= MAIN GRID ================= */}

          <div className="mt-5 grid gap-5 xl:grid-cols-[1.7fr_0.8fr]">


            {/* ================= LIVE MAP ================= */}

            <section className="overflow-hidden rounded-2xl border border-white/10 bg-[#111219]">

              <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">

                <div>

                  <div className="flex items-center gap-2">

                    <Radio
                      size={15}
                      className="text-[#B8F56A]"
                    />

                    <h2 className="font-semibold">
                      Live Situation
                    </h2>

                  </div>

                  <p className="mt-1 text-xs text-white/35">
                    Active incidents across monitored regions
                  </p>

                </div>

                <button
                    type="button"
                    onClick={() => navigate("/dashboard/live-map")}
                    className="rounded-lg border border-white/10 px-3 py-2 text-xs hover:border-[#8B5CF6] transition"
                  >
                    Open Map
                  </button>

              </div>


              {/* MAP PLACEHOLDER */}

              <div className="relative h-[390px] overflow-hidden bg-[#10151A]">

                {/* map grid */}

                <div className="absolute inset-0 opacity-20">

                  <div className="absolute left-[20%] top-0 h-full w-px rotate-[20deg] bg-[#B8F56A]" />

                  <div className="absolute left-[55%] top-0 h-full w-px -rotate-[25deg] bg-[#8B5CF6]" />

                  <div className="absolute left-0 top-[30%] h-px w-full rotate-[8deg] bg-[#B8F56A]" />

                  <div className="absolute left-0 top-[65%] h-px w-full -rotate-[6deg] bg-[#8B5CF6]" />

                </div>


                {/* markers */}
{/* ================= CLICKABLE INCIDENT MARKERS ================= */}

                  <MapMarker
                    left="20%"
                    top="25%"
                    color="#FF5C67"
                    label="Critical"
                    onClick={() => navigate("/dashboard/live-map")}
                  />

                  <MapMarker
                    left="52%"
                    top="20%"
                    color="#FFB454"
                    label="High"
                    onClick={() => navigate("/dashboard/live-map")}
                  />

                  <MapMarker
                    left="72%"
                    top="40%"
                    color="#B8F56A"
                    label="Medium"
                    onClick={() => navigate("/dashboard/live-map")}
                  />

                  <MapMarker
                    left="38%"
                    top="65%"
                    color="#8B5CF6"
                    label="Pending"
                    onClick={() => navigate("/dashboard/live-map")}
                  />

                  <MapMarker
                    left="75%"
                    top="72%"
                    color="#FF5C67"
                    label="Critical"
                    onClick={() => navigate("/dashboard/live-map")}
                  />

                  <MapMarker
                    left="25%"
                    top="78%"
                    color="#FFB454"
                    label="High"
                    onClick={() => navigate("/dashboard/live-map")}
                  />

                {/* map information */}

                <div className="absolute bottom-5 left-5 rounded-xl border border-white/10 bg-[#090A0F]/90 p-4 backdrop-blur-xl">

                  <div className="flex items-center gap-2">

                    <span className="h-2 w-2 animate-pulse rounded-full bg-[#FF5C67]" />

                    <span className="text-xs font-semibold">
                      Critical Incident
                    </span>

                  </div>

                  <p className="mt-2 text-sm font-medium">
                    Flood • Sector 45
                  </p>

                  <p className="mt-1 text-xs text-white/35">
                    Credibility 91% • 8 reports
                  </p>

                </div>


                {/* map legend */}

                <div className="absolute right-5 top-5 rounded-xl border border-white/10 bg-[#090A0F]/90 p-3 backdrop-blur-xl">

                  <p className="mb-2 text-[10px] uppercase tracking-wider text-white/30">
                    Severity
                  </p>

                  <Legend color="#FF5C67" text="Critical" />
                  <Legend color="#FFB454" text="High" />
                  <Legend color="#B8F56A" text="Medium" />
                  <Legend color="#8B5CF6" text="Pending" />

                </div>

              </div>

            </section>


            {/* ================= PRIORITY QUEUE ================= */}

            <section className="rounded-2xl border border-white/10 bg-[#111219]">

              <div className="border-b border-white/10 p-5">

                <div className="flex items-center justify-between">

                  <div>

                    <h2 className="font-semibold">
                      Priority Queue
                    </h2>

                    <p className="mt-1 text-xs text-white/35">
                      Incidents requiring attention
                    </p>

                  </div>

                  <span className="rounded-full bg-[#FF5C67]/10 px-2.5 py-1 text-[10px] font-semibold text-[#FF5C67]">
                    5 CRITICAL
                  </span>

                </div>

              </div>


              <div className="divide-y divide-white/10">

                {incidents.map((incident) => (

                  <div
                    key={incident.id}
                    className="p-5 transition hover:bg-white/[0.025]"
                  >

                    <div className="flex items-start justify-between gap-3">

                      <div>

                        <div className="flex items-center gap-2">

                          <span className="font-mono text-xs text-white/35">
                            {incident.id}
                          </span>

                          <SeverityBadge severity={incident.severity} />

                        </div>

                        <h3 className="mt-2 text-sm font-semibold">
                          {incident.type}
                        </h3>

                        <div className="mt-1 flex items-center gap-1 text-xs text-white/35">

                          <MapPin size={11} />

                          {incident.location}

                        </div>

                      </div>

                      <ChevronRight
                        size={16}
                        className="text-white/20"
                      />

                    </div>


                    <div className="mt-4 flex items-center justify-between">

                      <div>

                        <p className="text-[10px] uppercase text-white/25">
                          Credibility
                        </p>

                        <p className="mt-1 text-xs font-semibold text-[#B8F56A]">
                          {incident.credibility}
                        </p>

                      </div>

                      <StatusBadge status={incident.status} />

                    </div>

                  </div>

                ))}

              </div>

            </section>

          </div>


          {/* ================= LOWER GRID ================= */}

          <div className="mt-5 grid gap-5 lg:grid-cols-3">


            {/* RECENT REPORTS */}

            <section className="rounded-2xl border border-white/10 bg-[#111219]">

              <PanelHeader
                title="Recent Reports"
                subtitle="Latest incoming information"
                action="View all"
              />

              <div className="space-y-1 p-3">

                <ReportItem
                  type="Flood"
                  location="Green Park"
                  time="10:25 AM"
                  status="Verified"
                />

                <ReportItem
                  type="Fire"
                  location="Market Street"
                  time="10:18 AM"
                  status="Pending"
                />

                <ReportItem
                  type="Road Block"
                  location="Sector 12"
                  time="10:15 AM"
                  status="Verified"
                />

                <ReportItem
                  type="Electric Hazard"
                  location="Shivaji Nagar"
                  time="10:08 AM"
                  status="Pending"
                />

              </div>

            </section>


            {/* RESPONSE PULSE */}

            <section className="rounded-2xl border border-white/10 bg-[#111219]">

              <PanelHeader
                title="Response Pulse"
                subtitle="Operational readiness"
              />

              <div className="space-y-5 p-5">

                <ProgressMetric
                  label="Verification Rate"
                  value="76%"
                  percentage={76}
                />

                <ProgressMetric
                  label="Team Availability"
                  value="82%"
                  percentage={82}
                />

                <ProgressMetric
                  label="Resource Readiness"
                  value="91%"
                  percentage={91}
                />

                <div className="grid grid-cols-2 gap-3 pt-2">

                  <MiniMetric
                    label="Avg Response"
                    value="18m"
                  />

                  <MiniMetric
                    label="Resolved Today"
                    value="07"
                  />

                </div>

              </div>

            </section>


            {/* LIVE ALERTS */}

            <section className="rounded-2xl border border-white/10 bg-[#111219]">

              <PanelHeader
                title="Live Alerts"
                subtitle="System notifications"
                action="View all"
              />

              <div className="divide-y divide-white/10">

                {alerts.map((alert) => (

                  <div
                    key={alert.title}
                    className="p-4"
                  >

                    <div className="flex gap-3">

                      <div
                        className={`mt-1 h-2 w-2 shrink-0 rounded-full ${
                          alert.type === "critical"
                            ? "bg-[#FF5C67]"
                            : alert.type === "warning"
                              ? "bg-[#FFB454]"
                              : "bg-[#8B5CF6]"
                        }`}
                      />

                      <div className="min-w-0">

                        <div className="flex justify-between gap-2">

                          <p className="text-xs font-semibold">
                            {alert.title}
                          </p>

                          <span className="shrink-0 text-[9px] text-white/25">
                            {alert.time}
                          </span>

                        </div>

                        <p className="mt-1 text-[10px] leading-4 text-white/35">
                          {alert.description}
                        </p>

                      </div>

                    </div>

                  </div>

                ))}

              </div>

            </section>

          </div>


          {/* ================= ANALYTICS STRIP ================= */}

          <section className="mt-5 rounded-2xl border border-white/10 bg-[#111219] p-5">

            <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">

              <div>

                <div className="flex items-center gap-2">

                  <Activity
                    size={16}
                    className="text-[#8B5CF6]"
                  />

                  <h2 className="font-semibold">
                    Response Intelligence
                  </h2>

                </div>

                <p className="mt-1 text-xs text-white/35">
                  Operational indicators from current disaster reports.
                </p>

              </div>

               <a
                  href="/analytics"
                  className="group flex items-center gap-2 text-xs text-[#B8F56A]"
                >
                  Open Analytics

                  <ArrowUpRight
                    size={14}
                    className="transition-transform group-hover:translate-x-1"
                  />
               </a>

            </div>


            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">

              <IntelligenceMetric
                label="Total Reports"
                value="86"
                change="+32%"
              />

              <IntelligenceMetric
                label="Verified"
                value="64"
                change="+25%"
              />

              <IntelligenceMetric
                label="False Reports"
                value="12"
                change="-10%"
              />

              <IntelligenceMetric
                label="Avg Response"
                value="28m"
                change="-8%"
              />

              <IntelligenceMetric
                label="Resolved"
                value="07"
                change="+14%"
              />

            </div>

          </section>

        </main>

      </div>

    </div>
  );
}


/* =========================================================
   SIDEBAR ITEM
========================================================= */

function SidebarItem({
  icon,
  label,
  active,
  badge,
  onClick,
}) {

  return (
    <button
      onClick={onClick}
      className={`mb-1 flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition ${
        active
          ? "bg-[#8B5CF6]/15 text-white shadow-[inset_3px_0_0_#8B5CF6]"
          : "text-white/45 hover:bg-white/5 hover:text-white"
      }`}
    >

      {icon}

      <span className="flex-1 text-left">
        {label}
      </span>

      {badge && (
        <span className="rounded-full bg-[#FF5C67]/15 px-2 py-0.5 text-[9px] text-[#FF5C67]">
          {badge}
        </span>
      )}

    </button>
  );
}


/* =========================================================
   MAP MARKER
========================================================= */

function MapMarker({ left, top, color, label, onClick }) {

  return (
    <button
      type="button"
      onClick={onClick}
      title={`${label} incident — Open Live Map`}
      className="absolute z-20 cursor-pointer rounded-full focus:outline-none focus:ring-2 focus:ring-white/50"
      style={{ left, top }}
    >

      <div
        className="relative flex h-7 w-7 items-center justify-center rounded-full border-2 border-[#10151A] shadow-lg transition-transform duration-200 hover:scale-125"
        style={{ backgroundColor: color }}
      >

        {/* Center dot */}
        <span className="h-2 w-2 rounded-full bg-white" />

        {/* Pulsing ring */}
        <span
          className="absolute inset-0 animate-ping rounded-full opacity-30"
          style={{ backgroundColor: color }}
        />

      </div>

    </button>
  );
}


/* =========================================================
   LEGEND
========================================================= */

function Legend({ color, text }) {

  return (
    <div className="mb-2 flex items-center gap-2">

      <span
        className="h-2 w-2 rounded-full"
        style={{ backgroundColor: color }}
      />

      <span className="text-[10px] text-white/55">
        {text}
      </span>

    </div>
  );
}


/* =========================================================
   SEVERITY BADGE
========================================================= */

function SeverityBadge({ severity }) {

  const styles = {
    Critical: "bg-[#FF5C67]/10 text-[#FF5C67]",
    High: "bg-[#FFB454]/10 text-[#FFB454]",
    Medium: "bg-[#B8F56A]/10 text-[#B8F56A]",
  };

  return (
    <span
      className={`rounded-full px-2 py-1 text-[9px] font-semibold ${
        styles[severity] || "bg-white/5 text-white/50"
      }`}
    >
      {severity}
    </span>
  );
}


/* =========================================================
   STATUS BADGE
========================================================= */

function StatusBadge({ status }) {

  const styles = {
    "In Progress": "bg-[#8B5CF6]/10 text-[#A78BFA]",
    Unassigned: "bg-[#FFB454]/10 text-[#FFB454]",
    Resolved: "bg-[#B8F56A]/10 text-[#B8F56A]",
  };

  return (
    <span
      className={`rounded-full px-2 py-1 text-[9px] font-semibold ${
        styles[status] || "bg-white/5 text-white/50"
      }`}
    >
      {status}
    </span>
  );
}


/* =========================================================
   PANEL HEADER
========================================================= */

function PanelHeader({ title, subtitle, action }) {

  return (
    <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">

      <div>

        <h2 className="text-sm font-semibold">
          {title}
        </h2>

        <p className="mt-1 text-[10px] text-white/30">
          {subtitle}
        </p>

      </div>

      {action && (
        <button className="text-[10px] text-[#B8F56A]">
          {action}
        </button>
      )}

    </div>
  );
}


/* =========================================================
   REPORT ITEM
========================================================= */

function ReportItem({ type, location, time, status }) {

  return (
    <div className="flex items-center gap-3 rounded-xl p-3 hover:bg-white/[0.03]">

      <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#8B5CF6]/10 text-[#A78BFA]">

        <FileText size={15} />

      </div>

      <div className="min-w-0 flex-1">

        <p className="text-xs font-semibold">
          {type}
        </p>

        <p className="mt-1 text-[10px] text-white/30">
          {location} • {time}
        </p>

      </div>

      <StatusBadge status={status === "Verified" ? "Resolved" : "Unassigned"} />

    </div>
  );
}


/* =========================================================
   PROGRESS
========================================================= */

function ProgressMetric({ label, value, percentage }) {

  return (
    <div>

      <div className="flex justify-between text-xs">

        <span className="text-white/45">
          {label}
        </span>

        <span className="font-semibold">
          {value}
        </span>

      </div>

      <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/5">

        <div
          className="h-full rounded-full bg-gradient-to-r from-[#8B5CF6] to-[#B8F56A]"
          style={{ width: `${percentage}%` }}
        />

      </div>

    </div>
  );
}


/* =========================================================
   MINI METRIC
========================================================= */

function MiniMetric({ label, value }) {

  return (
    <div className="rounded-xl border border-white/10 bg-white/[0.02] p-3">

      <p className="text-[9px] uppercase text-white/25">
        {label}
      </p>

      <p className="mt-1 text-lg font-bold">
        {value}
      </p>

    </div>
  );
}


/* =========================================================
   INTELLIGENCE METRIC
========================================================= */

function IntelligenceMetric({ label, value, change }) {

  return (
    <div className="rounded-xl border border-white/10 bg-white/[0.02] p-4">

      <p className="text-[9px] uppercase tracking-wider text-white/25">
        {label}
      </p>

      <div className="mt-2 flex items-end justify-between">

        <p className="text-xl font-bold">
          {value}
        </p>

        <span className="text-[9px] text-[#B8F56A]">
          {change}
        </span>

      </div>

    </div>
  );
}


export default Dashboard;