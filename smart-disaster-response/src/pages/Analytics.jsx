import {
  Activity,
  AlertTriangle,
  ArrowDownRight,
  ArrowUpRight,
  BarChart3,
  CalendarDays,
  CheckCircle2,
  ChevronDown,
  Clock3,
  Download,
  Filter,
  Flame,
  Globe2,
  MapPin,
  RefreshCw,
  ShieldCheck,
  Target,
  TrendingUp,
  Users,
} from "lucide-react";

import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from "recharts";


// ============================================================
// DEMO DATA
// Later this will come from your backend/API
// ============================================================

const incidentTrend = [
  { day: "Mon", incidents: 12, verified: 8 },
  { day: "Tue", incidents: 18, verified: 13 },
  { day: "Wed", incidents: 15, verified: 11 },
  { day: "Thu", incidents: 24, verified: 18 },
  { day: "Fri", incidents: 21, verified: 16 },
  { day: "Sat", incidents: 28, verified: 21 },
  { day: "Sun", incidents: 24, verified: 19 },
];

const incidentTypes = [
  { type: "Flood", value: 42 },
  { type: "Fire", value: 28 },
  { type: "Road", value: 21 },
  { type: "Building", value: 17 },
  { type: "Other", value: 10 },
];

const severityData = [
  { name: "Critical", value: 18 },
  { name: "High", value: 31 },
  { name: "Medium", value: 42 },
  { name: "Low", value: 27 },
];

const verificationData = [
  { name: "Verified", value: 76 },
  { name: "Unverified", value: 17 },
  { name: "Rejected", value: 7 },
];

const responseData = [
  { day: "Mon", time: 26 },
  { day: "Tue", time: 23 },
  { day: "Wed", time: 21 },
  { day: "Thu", time: 19 },
  { day: "Fri", time: 18 },
  { day: "Sat", time: 16 },
  { day: "Sun", time: 18 },
];

const regionalData = [
  { region: "City Center", incidents: 32 },
  { region: "Sector 45", incidents: 27 },
  { region: "Green Park", incidents: 21 },
  { region: "River View", incidents: 18 },
  { region: "Shivaji Nagar", incidents: 14 },
];


// ============================================================
// COLORS
// ============================================================

const chartColors = [
  "#8B5CF6",
  "#B8F56A",
  "#FFB454",
  "#FF5C67",
];


// ============================================================
// MAIN COMPONENT
// ============================================================

function Analytics() {
  return (
    <div className="min-h-screen bg-[#090A0F] text-[#F5F7FA]">

      {/* =====================================================
          SIDEBAR
      ===================================================== */}

      <aside className="fixed left-0 top-0 z-40 hidden h-screen w-64 border-r border-white/10 bg-[#0D0E14] lg:block">

        {/* Logo */}

        <div className="flex h-20 items-center gap-3 border-b border-white/10 px-6">

          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#8B5CF6] shadow-[0_0_25px_rgba(139,92,246,0.3)]">

            <ShieldCheck size={18} />

          </div>

          <div>

            <p className="text-xs font-bold tracking-wide">
              SMART RESPONSE
            </p>

            <p className="text-[8px] uppercase tracking-[0.2em] text-white/30">
              Disaster Intelligence
            </p>

          </div>

        </div>


        {/* Navigation */}

        <nav className="space-y-1 px-3 py-5">

          <SidebarItem
            icon={<BarChart3 size={17} />}
            label="Dashboard"
            href="/dashboard"
          />

          <SidebarItem
            icon={<MapPin size={17} />}
            label="Live Map"
            href="/dashboard"
          />

          <SidebarItem
            icon={<AlertTriangle size={17} />}
            label="Incidents"
            href="/dashboard"
          />

          <SidebarItem
            icon={<Activity size={17} />}
            label="Reports"
            href="/dashboard"
          />

          <SidebarItem
            icon={<ShieldCheck size={17} />}
            label="Verification"
            href="/dashboard"
          />

          <SidebarItem
            icon={<Globe2 size={17} />}
            label="Resources"
            href="/dashboard"
          />

          <SidebarItem
            icon={<Users size={17} />}
            label="Teams"
            href="/dashboard"
          />

          <SidebarItem
            icon={<AlertTriangle size={17} />}
            label="Alerts"
            href="/dashboard"
          />


          {/* ACTIVE ANALYTICS */}

          <a
            href="/analytics"
            className="mt-2 flex items-center gap-3 rounded-xl border border-[#8B5CF6]/30 bg-[#8B5CF6]/15 px-4 py-3 text-sm font-medium text-white shadow-[0_0_20px_rgba(139,92,246,0.08)]"
          >

            <BarChart3
              size={17}
              className="text-[#B8F56A]"
            />

            Analytics

          </a>

        </nav>


        {/* System status */}

        <div className="absolute bottom-5 left-4 right-4 rounded-xl border border-white/10 bg-white/[0.025] p-4">

          <div className="flex items-center gap-2">

            <span className="h-2 w-2 animate-pulse rounded-full bg-[#B8F56A]" />

            <span className="text-[10px] uppercase tracking-wider text-[#B8F56A]">
              System Operational
            </span>

          </div>

          <p className="mt-2 text-[10px] text-white/25">
            All monitoring services active
          </p>

        </div>

      </aside>


      {/* =====================================================
          MAIN CONTENT
      ===================================================== */}

      <main className="lg:ml-64">

        {/* TOP HEADER */}

        <header className="sticky top-0 z-30 border-b border-white/10 bg-[#090A0F]/85 backdrop-blur-xl">

          <div className="flex min-h-20 flex-wrap items-center justify-between gap-4 px-5 py-3 sm:px-8">

            <div>

              <div className="flex items-center gap-2">

                <BarChart3
                  size={18}
                  className="text-[#B8F56A]"
                />

                <h1 className="text-xl font-bold">
                  Analytics
                </h1>

              </div>

              <p className="mt-1 text-xs text-white/30">
                Disaster response intelligence & performance analysis
              </p>

            </div>


            <div className="flex items-center gap-2">

              <button className="flex items-center gap-2 rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2 text-xs text-white/50 transition hover:bg-white/[0.06]">

                <CalendarDays size={14} />

                Last 7 Days

                <ChevronDown size={13} />

              </button>


              <button className="flex items-center gap-2 rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2 text-xs text-white/50 transition hover:bg-white/[0.06]">

                <Filter size={14} />

                Filters

              </button>


              <button className="flex items-center gap-2 rounded-lg bg-[#8B5CF6] px-3 py-2 text-xs font-semibold text-white transition hover:bg-[#9B70F8]">

                <Download size={14} />

                Export

              </button>

            </div>

          </div>

        </header>


        {/* CONTENT */}

        <div className="space-y-5 p-5 sm:p-8">


          {/* =================================================
              KPI CARDS
          ================================================= */}

          <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">

            <MetricCard
              icon={<AlertTriangle size={18} />}
              label="Total Incidents"
              value="128"
              change="+18.4%"
              positive
              color="#FF5C67"
            />

            <MetricCard
              icon={<CheckCircle2 size={18} />}
              label="Verified Reports"
              value="96"
              change="+12.8%"
              positive
              color="#B8F56A"
            />

            <MetricCard
              icon={<Clock3 size={18} />}
              label="Avg Response Time"
              value="18 min"
              change="-14.2%"
              positive
              color="#FFB454"
            />

            <MetricCard
              icon={<Target size={18} />}
              label="Resolution Rate"
              value="82.6%"
              change="+7.5%"
              positive
              color="#8B5CF6"
            />

          </section>


          {/* =================================================
              INCIDENT TREND + TYPES
          ================================================= */}

          <section className="grid gap-5 xl:grid-cols-[1.6fr_1fr]">


            {/* INCIDENT TREND */}

            <ChartCard
              title="Incident Activity"
              subtitle="Reported vs verified incidents over time"
            >

              <ResponsiveContainer width="100%" height={300}>

                <AreaChart data={incidentTrend}>

                  <defs>

                    <linearGradient
                      id="incidentGradient"
                      x1="0"
                      y1="0"
                      x2="0"
                      y2="1"
                    >

                      <stop
                        offset="0%"
                        stopColor="#8B5CF6"
                        stopOpacity={0.35}
                      />

                      <stop
                        offset="100%"
                        stopColor="#8B5CF6"
                        stopOpacity={0}
                      />

                    </linearGradient>

                  </defs>

                  <CartesianGrid
                    stroke="#ffffff"
                    strokeOpacity={0.06}
                    vertical={false}
                  />

                  <XAxis
                    dataKey="day"
                    stroke="#ffffff"
                    strokeOpacity={0.3}
                    fontSize={10}
                    tickLine={false}
                    axisLine={false}
                  />

                  <YAxis
                    stroke="#ffffff"
                    strokeOpacity={0.3}
                    fontSize={10}
                    tickLine={false}
                    axisLine={false}
                  />

                  <Tooltip
                    contentStyle={{
                      background: "#101118",
                      border: "1px solid rgba(255,255,255,0.1)",
                      borderRadius: "12px",
                      color: "#fff",
                    }}
                  />

                  <Area
                    type="monotone"
                    dataKey="incidents"
                    stroke="#8B5CF6"
                    fill="url(#incidentGradient)"
                    strokeWidth={2}
                  />

                  <Line
                    type="monotone"
                    dataKey="verified"
                    stroke="#B8F56A"
                    strokeWidth={2}
                    dot={false}
                  />

                </AreaChart>

              </ResponsiveContainer>


              <div className="flex gap-5 text-[10px] text-white/35">

                <span className="flex items-center gap-2">

                  <span className="h-2 w-2 rounded-full bg-[#8B5CF6]" />

                  Total Incidents

                </span>

                <span className="flex items-center gap-2">

                  <span className="h-2 w-2 rounded-full bg-[#B8F56A]" />

                  Verified

                </span>

              </div>

            </ChartCard>


            {/* INCIDENT TYPES */}

            <ChartCard
              title="Incidents by Type"
              subtitle="Distribution across disaster categories"
            >

              <ResponsiveContainer width="100%" height={300}>

                <BarChart
                  data={incidentTypes}
                  layout="vertical"
                  margin={{ left: 10, right: 15 }}
                >

                  <CartesianGrid
                    stroke="#ffffff"
                    strokeOpacity={0.05}
                    horizontal={false}
                  />

                  <XAxis
                    type="number"
                    stroke="#ffffff"
                    strokeOpacity={0.25}
                    fontSize={9}
                    axisLine={false}
                    tickLine={false}
                  />

                  <YAxis
                    type="category"
                    dataKey="type"
                    stroke="#ffffff"
                    strokeOpacity={0.4}
                    fontSize={10}
                    axisLine={false}
                    tickLine={false}
                    width={55}
                  />

                  <Tooltip
                    contentStyle={{
                      background: "#101118",
                      border: "1px solid rgba(255,255,255,0.1)",
                      borderRadius: "12px",
                    }}
                  />

                  <Bar
                    dataKey="value"
                    fill="#8B5CF6"
                    radius={[0, 6, 6, 0]}
                    barSize={16}
                  />

                </BarChart>

              </ResponsiveContainer>

            </ChartCard>

          </section>


          {/* =================================================
              SEVERITY + VERIFICATION
          ================================================= */}

          <section className="grid gap-5 md:grid-cols-2">


            {/* SEVERITY */}

            <ChartCard
              title="Severity Distribution"
              subtitle="Current incident severity levels"
            >

              <div className="grid items-center gap-5 sm:grid-cols-2">

                <ResponsiveContainer width="100%" height={250}>

                  <PieChart>

                    <Pie
                      data={severityData}
                      dataKey="value"
                      nameKey="name"
                      innerRadius={65}
                      outerRadius={90}
                      paddingAngle={4}
                    >

                      {severityData.map((entry, index) => (

                        <Cell
                          key={entry.name}
                          fill={chartColors[index]}
                        />

                      ))}

                    </Pie>

                    <Tooltip
                      contentStyle={{
                        background: "#101118",
                        border: "1px solid rgba(255,255,255,0.1)",
                        borderRadius: "12px",
                      }}
                    />

                  </PieChart>

                </ResponsiveContainer>


                <div className="space-y-4">

                  {severityData.map((item, index) => (

                    <div
                      key={item.name}
                      className="flex items-center justify-between"
                    >

                      <div className="flex items-center gap-2">

                        <span
                          className="h-2.5 w-2.5 rounded-full"
                          style={{
                            backgroundColor: chartColors[index],
                          }}
                        />

                        <span className="text-xs text-white/50">
                          {item.name}
                        </span>

                      </div>

                      <span className="text-xs font-semibold">
                        {item.value}
                      </span>

                    </div>

                  ))}

                </div>

              </div>

            </ChartCard>


            {/* VERIFICATION */}

            <ChartCard
              title="Verification Health"
              subtitle="Quality of incoming disaster reports"
            >

              <div className="grid items-center gap-5 sm:grid-cols-2">

                <ResponsiveContainer width="100%" height={250}>

                  <PieChart>

                    <Pie
                      data={verificationData}
                      dataKey="value"
                      nameKey="name"
                      innerRadius={65}
                      outerRadius={90}
                      paddingAngle={4}
                    >

                      <Cell fill="#B8F56A" />
                      <Cell fill="#FFB454" />
                      <Cell fill="#FF5C67" />

                    </Pie>

                    <Tooltip
                      contentStyle={{
                        background: "#101118",
                        border: "1px solid rgba(255,255,255,0.1)",
                        borderRadius: "12px",
                      }}
                    />

                  </PieChart>

                </ResponsiveContainer>


                <div>

                  <p className="text-4xl font-bold">
                    76%
                  </p>

                  <p className="mt-1 text-xs text-white/30">
                    Overall verification rate
                  </p>


                  <div className="mt-6 space-y-3">

                    <ProgressRow
                      label="Verified"
                      value="76%"
                      width="76%"
                      color="#B8F56A"
                    />

                    <ProgressRow
                      label="Unverified"
                      value="17%"
                      width="17%"
                      color="#FFB454"
                    />

                    <ProgressRow
                      label="Rejected"
                      value="7%"
                      width="7%"
                      color="#FF5C67"
                    />

                  </div>

                </div>

              </div>

            </ChartCard>

          </section>


          {/* =================================================
              RESPONSE PERFORMANCE
          ================================================= */}

          <ChartCard
            title="Response Performance"
            subtitle="Average emergency response time in minutes"
          >

            <ResponsiveContainer width="100%" height={280}>

              <LineChart data={responseData}>

                <CartesianGrid
                  stroke="#ffffff"
                  strokeOpacity={0.06}
                  vertical={false}
                />

                <XAxis
                  dataKey="day"
                  stroke="#ffffff"
                  strokeOpacity={0.3}
                  fontSize={10}
                  tickLine={false}
                  axisLine={false}
                />

                <YAxis
                  stroke="#ffffff"
                  strokeOpacity={0.3}
                  fontSize={10}
                  tickLine={false}
                  axisLine={false}
                />

                <Tooltip
                  contentStyle={{
                    background: "#101118",
                    border: "1px solid rgba(255,255,255,0.1)",
                    borderRadius: "12px",
                  }}
                />

                <Line
                  type="monotone"
                  dataKey="time"
                  stroke="#B8F56A"
                  strokeWidth={3}
                  dot={{
                    r: 4,
                    fill: "#B8F56A",
                  }}
                />

              </LineChart>

            </ResponsiveContainer>

          </ChartCard>


          {/* =================================================
              REGIONAL + INSIGHTS
          ================================================= */}

          <section className="grid gap-5 xl:grid-cols-2">


            {/* REGIONAL ACTIVITY */}

            <ChartCard
              title="Regional Activity"
              subtitle="Incidents reported across monitored regions"
            >

              <ResponsiveContainer width="100%" height={280}>

                <BarChart data={regionalData}>

                  <CartesianGrid
                    stroke="#ffffff"
                    strokeOpacity={0.05}
                    vertical={false}
                  />

                  <XAxis
                    dataKey="region"
                    stroke="#ffffff"
                    strokeOpacity={0.3}
                    fontSize={9}
                    tickLine={false}
                    axisLine={false}
                  />

                  <YAxis
                    stroke="#ffffff"
                    strokeOpacity={0.3}
                    fontSize={9}
                    tickLine={false}
                    axisLine={false}
                  />

                  <Tooltip
                    contentStyle={{
                      background: "#101118",
                      border: "1px solid rgba(255,255,255,0.1)",
                      borderRadius: "12px",
                    }}
                  />

                  <Bar
                    dataKey="incidents"
                    fill="#A78BFA"
                    radius={[6, 6, 0, 0]}
                  />

                </BarChart>

              </ResponsiveContainer>

            </ChartCard>


            {/* SMART INSIGHTS */}

            <div className="rounded-2xl border border-white/10 bg-[#101118] p-6">

              <div className="flex items-start justify-between">

                <div>

                  <div className="flex items-center gap-2">

                    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#B8F56A]/10">

                      <Flame
                        size={17}
                        className="text-[#B8F56A]"
                      />

                    </div>

                    <div>

                      <h3 className="text-sm font-semibold">
                        Response Insights
                      </h3>

                      <p className="text-[10px] text-white/25">
                        Automated intelligence
                      </p>

                    </div>

                  </div>

                </div>

                <span className="rounded-full border border-[#B8F56A]/20 bg-[#B8F56A]/5 px-2 py-1 text-[8px] uppercase tracking-wider text-[#B8F56A]">
                  Live
                </span>

              </div>


              <div className="mt-6 space-y-4">

                <Insight
                  icon={<TrendingUp size={15} />}
                  title="Incident activity increased"
                  text="Reports are 18% higher compared with the previous period."
                  positive
                />

                <Insight
                  icon={<Clock3 size={15} />}
                  title="Response time improved"
                  text="Average response time has reduced by 14% this week."
                  positive
                />

                <Insight
                  icon={<AlertTriangle size={15} />}
                  title="Sector 45 requires attention"
                  text="The region currently has the highest concentration of critical reports."
                />

                <Insight
                  icon={<ShieldCheck size={15} />}
                  title="Verification remains strong"
                  text="76% of submitted reports have passed verification."
                  positive
                />

              </div>

            </div>

          </section>


          {/* =================================================
              BOTTOM SUMMARY
          ================================================= */}

          <section className="grid gap-4 sm:grid-cols-3">

            <SummaryCard
              icon={<MapPin size={17} />}
              title="Most Active Region"
              value="City Center"
              subtitle="32 incidents"
            />

            <SummaryCard
              icon={<Clock3 size={17} />}
              title="Fastest Response"
              value="Sector 12"
              subtitle="11 min average"
            />

            <SummaryCard
              icon={<ShieldCheck size={17} />}
              title="Highest Verification"
              value="Green Park"
              subtitle="91% verified"
            />

          </section>


          <p className="pb-5 text-center text-[9px] uppercase tracking-[0.15em] text-white/15">
            Analytics • Smart Disaster Response Platform
          </p>

        </div>

      </main>

    </div>
  );
}


// ============================================================
// SIDEBAR ITEM
// ============================================================

function SidebarItem({ icon, label, href }) {

  return (
    <a
      href={href}
      className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm text-white/40 transition hover:bg-white/[0.04] hover:text-white"
    >

      {icon}

      {label}

    </a>
  );
}


// ============================================================
// METRIC CARD
// ============================================================

function MetricCard({
  icon,
  label,
  value,
  change,
  positive,
  color,
}) {

  return (
    <div className="group rounded-2xl border border-white/10 bg-[#101118] p-5 transition hover:-translate-y-0.5 hover:border-white/15">

      <div className="flex items-start justify-between">

        <div
          className="flex h-10 w-10 items-center justify-center rounded-xl"
          style={{
            color,
            backgroundColor: `${color}12`,
          }}
        >

          {icon}

        </div>

        <span
          className={`flex items-center gap-1 text-[10px] ${
            positive
              ? "text-[#B8F56A]"
              : "text-[#FF5C67]"
          }`}
        >

          {positive ? (
            <ArrowUpRight size={12} />
          ) : (
            <ArrowDownRight size={12} />
          )}

          {change}

        </span>

      </div>

      <p className="mt-5 text-[10px] uppercase tracking-wider text-white/25">
        {label}
      </p>

      <p className="mt-1 text-2xl font-bold">
        {value}
      </p>

    </div>
  );
}


// ============================================================
// CHART CARD
// ============================================================

function ChartCard({ title, subtitle, children }) {

  return (
    <div className="rounded-2xl border border-white/10 bg-[#101118] p-5">

      <div className="mb-5">

        <h2 className="text-sm font-semibold">
          {title}
        </h2>

        <p className="mt-1 text-[10px] text-white/25">
          {subtitle}
        </p>

      </div>

      {children}

    </div>
  );
}


// ============================================================
// PROGRESS ROW
// ============================================================

function ProgressRow({
  label,
  value,
  width,
  color,
}) {

  return (
    <div>

      <div className="mb-1 flex justify-between">

        <span className="text-[10px] text-white/35">
          {label}
        </span>

        <span className="text-[10px] font-semibold">
          {value}
        </span>

      </div>

      <div className="h-1.5 overflow-hidden rounded-full bg-white/5">

        <div
          className="h-full rounded-full"
          style={{
            width,
            backgroundColor: color,
          }}
        />

      </div>

    </div>
  );
}


// ============================================================
// INSIGHT
// ============================================================

function Insight({
  icon,
  title,
  text,
  positive,
}) {

  return (
    <div className="flex gap-3 rounded-xl border border-white/5 bg-white/[0.02] p-3">

      <div
        className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
          positive
            ? "bg-[#B8F56A]/10 text-[#B8F56A]"
            : "bg-[#FFB454]/10 text-[#FFB454]"
        }`}
      >

        {icon}

      </div>

      <div>

        <p className="text-xs font-medium">
          {title}
        </p>

        <p className="mt-1 text-[10px] leading-5 text-white/30">
          {text}
        </p>

      </div>

    </div>
  );
}


// ============================================================
// SUMMARY CARD
// ============================================================

function SummaryCard({
  icon,
  title,
  value,
  subtitle,
}) {

  return (
    <div className="flex items-center gap-4 rounded-2xl border border-white/10 bg-[#101118] p-5">

      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#8B5CF6]/10 text-[#A78BFA]">

        {icon}

      </div>

      <div>

        <p className="text-[9px] uppercase tracking-wider text-white/25">
          {title}
        </p>

        <p className="mt-1 text-sm font-semibold">
          {value}
        </p>

        <p className="mt-1 text-[10px] text-white/25">
          {subtitle}
        </p>

      </div>

    </div>
  );
}


export default Analytics;