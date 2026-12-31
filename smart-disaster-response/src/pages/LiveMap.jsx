import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  ZoomControl,
} from "react-leaflet";

import {
  Search,
  SlidersHorizontal,
  MapPin,
  AlertTriangle,
  ShieldCheck,
  Users,
  Navigation,
  Radio,
} from "lucide-react";

import "leaflet/dist/leaflet.css";
import L from "leaflet";


// Fix Leaflet marker icons
delete L.Icon.Default.prototype._getIconUrl;

L.Icon.Default.mergeOptions({
  iconRetinaUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png",

  iconUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png",

  shadowUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png",
});


// Sample incident data
const incidents = [
  {
    id: "INC-1042",
    type: "Flood",
    location: "City Center",
    severity: "Critical",
    status: "In Progress",
    coordinates: [22.5726, 88.3639],
    reports: 8,
  },

  {
    id: "INC-1043",
    type: "Fire",
    location: "Sector 45",
    severity: "High",
    status: "Unassigned",
    coordinates: [22.5826, 88.3739],
    reports: 5,
  },

  {
    id: "INC-1044",
    type: "Road Block",
    location: "Green Park",
    severity: "Medium",
    status: "Resolved",
    coordinates: [22.5626, 88.3539],
    reports: 4,
  },

  {
    id: "INC-1045",
    type: "Building Collapse",
    location: "Sector 12",
    severity: "Critical",
    status: "In Progress",
    coordinates: [22.5926, 88.3839],
    reports: 11,
  },

  {
    id: "INC-1046",
    type: "Storm",
    location: "River View Colony",
    severity: "High",
    status: "In Progress",
    coordinates: [22.5526, 88.3439],
    reports: 6,
  },
];


function getSeverityClass(severity) {
  if (severity === "Critical") {
    return "bg-red-500/15 text-red-300 border-red-500/30";
  }

  if (severity === "High") {
    return "bg-orange-500/15 text-orange-300 border-orange-500/30";
  }

  if (severity === "Medium") {
    return "bg-yellow-500/15 text-yellow-300 border-yellow-500/30";
  }

  return "bg-emerald-500/15 text-emerald-300 border-emerald-500/30";
}


function LiveMap() {
  return (
    <div className="min-h-screen bg-[#070A0F] text-white">

      {/* HEADER */}

      <header className="border-b border-white/10 bg-[#0A0E14]/95 backdrop-blur-xl">

        <div className="mx-auto flex max-w-[1600px] items-center justify-between px-6 py-4">

          <div>
            <div className="flex items-center gap-3">

              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#B8F56A]/10 border border-[#B8F56A]/20">
                <Radio size={20} className="text-[#B8F56A]" />
              </div>

              <div>
                <h1 className="text-lg font-semibold">
                  Live Situation
                </h1>

                <p className="text-xs text-white/40">
                  Real-time disaster intelligence
                </p>
              </div>

            </div>
          </div>


          <div className="hidden items-center gap-3 md:flex">

            <div className="flex items-center gap-2 rounded-full border border-emerald-400/20 bg-emerald-400/5 px-4 py-2 text-xs text-emerald-300">

              <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" />

              System Operational

            </div>

            <div className="text-xs text-white/40">
              Live monitoring
            </div>

          </div>

        </div>

      </header>


      {/* MAIN */}

      <main className="mx-auto max-w-[1600px] px-6 py-6">


        {/* PAGE INTRO */}

        <div className="mb-6">

          <div className="mb-2 text-xs font-semibold tracking-[0.25em] text-[#B8F56A]">
            OPERATIONAL VIEW
          </div>

          <h2 className="text-3xl font-semibold tracking-tight">
            Live Disaster Situation
          </h2>

          <p className="mt-2 max-w-2xl text-sm leading-6 text-white/45">
            Monitor active incidents, emergency resources and response
            activity through a unified geographic view.
          </p>

        </div>


        {/* SUMMARY CARDS */}

        <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">

          <div className="rounded-2xl border border-white/10 bg-white/[0.035] p-5">

            <div className="flex items-center justify-between">

              <div className="text-xs text-white/40">
                Active Incidents
              </div>

              <AlertTriangle
                size={18}
                className="text-red-400"
              />

            </div>

            <div className="mt-3 text-3xl font-semibold">
              24
            </div>

            <div className="mt-1 text-xs text-red-300">
              +6 since yesterday
            </div>

          </div>


          <div className="rounded-2xl border border-white/10 bg-white/[0.035] p-5">

            <div className="flex items-center justify-between">

              <div className="text-xs text-white/40">
                Critical
              </div>

              <AlertTriangle
                size={18}
                className="text-orange-400"
              />

            </div>

            <div className="mt-3 text-3xl font-semibold">
              5
            </div>

            <div className="mt-1 text-xs text-orange-300">
              Requires immediate response
            </div>

          </div>


          <div className="rounded-2xl border border-white/10 bg-white/[0.035] p-5">

            <div className="flex items-center justify-between">

              <div className="text-xs text-white/40">
                Verified Reports
              </div>

              <ShieldCheck
                size={18}
                className="text-emerald-400"
              />

            </div>

            <div className="mt-3 text-3xl font-semibold">
              18
            </div>

            <div className="mt-1 text-xs text-emerald-300">
              75% verified
            </div>

          </div>


          <div className="rounded-2xl border border-white/10 bg-white/[0.035] p-5">

            <div className="flex items-center justify-between">

              <div className="text-xs text-white/40">
                Response Teams
              </div>

              <Users
                size={18}
                className="text-[#B8F56A]"
              />

            </div>

            <div className="mt-3 text-3xl font-semibold">
              12
            </div>

            <div className="mt-1 text-xs text-[#B8F56A]">
              Currently deployed
            </div>

          </div>

        </div>


        {/* MAP TOOLBAR */}

        <div className="mb-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">

          <div className="flex flex-1 items-center gap-3">

            <div className="relative max-w-md flex-1">

              <Search
                size={17}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-white/30"
              />

              <input
                type="text"
                placeholder="Search location or incident..."
                className="w-full rounded-xl border border-white/10 bg-white/[0.04] py-3 pl-11 pr-4 text-sm text-white outline-none placeholder:text-white/25 focus:border-[#B8F56A]/40"
              />

            </div>


            <button className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3 text-sm text-white/70 transition hover:bg-white/[0.08]">

              <SlidersHorizontal size={16} />

              Filters

            </button>

          </div>


          <div className="flex items-center gap-2 text-xs text-white/40">

            <Navigation size={14} />

            Kolkata Region

          </div>

        </div>


        {/* MAP + INCIDENT PANEL */}

        <div className="grid gap-5 xl:grid-cols-[1fr_350px]">


          {/* MAP */}

          <div className="relative h-[620px] overflow-hidden rounded-2xl border border-white/10 bg-[#0B1017]">

            <MapContainer
              center={[22.5726, 88.3639]}
              zoom={12}
              zoomControl={false}
              className="h-full w-full"
            >

              <TileLayer
                attribution='&copy; OpenStreetMap contributors'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />


              <ZoomControl position="bottomright" />


              {incidents.map((incident) => (

                <Marker
                  key={incident.id}
                  position={incident.coordinates}
                >

                  <Popup>

                    <div className="min-w-[180px]">

                      <strong>
                        {incident.type}
                      </strong>

                      <br />

                      {incident.location}

                      <br />

                      Severity: {incident.severity}

                      <br />

                      Status: {incident.status}

                    </div>

                  </Popup>

                </Marker>

              ))}

            </MapContainer>


            {/* MAP LEGEND */}

            <div className="absolute bottom-5 left-5 z-[1000] rounded-xl border border-white/10 bg-[#0A0E14]/90 p-4 backdrop-blur-xl">

              <div className="mb-3 text-xs font-semibold text-white/70">
                INCIDENT SEVERITY
              </div>

              <div className="space-y-2 text-xs">

                <div className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-red-500" />
                  Critical
                </div>

                <div className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-orange-500" />
                  High
                </div>

                <div className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-yellow-400" />
                  Medium
                </div>

                <div className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
                  Low
                </div>

              </div>

            </div>


            {/* LIVE INDICATOR */}

            <div className="absolute right-5 top-5 z-[1000] flex items-center gap-2 rounded-full border border-emerald-400/20 bg-[#07100B]/90 px-4 py-2 text-xs text-emerald-300 backdrop-blur-xl">

              <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" />

              LIVE

            </div>

          </div>


          {/* INCIDENT LIST */}

          <aside className="rounded-2xl border border-white/10 bg-white/[0.025] p-5">

            <div className="mb-5 flex items-center justify-between">

              <div>

                <h3 className="font-semibold">
                  Active Incidents
                </h3>

                <p className="mt-1 text-xs text-white/35">
                  Latest reported situations
                </p>

              </div>

              <span className="rounded-full bg-white/5 px-3 py-1 text-xs text-white/50">
                {incidents.length}
              </span>

            </div>


            <div className="space-y-3">

              {incidents.map((incident) => (

                <div
                  key={incident.id}
                  className="rounded-xl border border-white/10 bg-white/[0.025] p-4 transition hover:border-[#B8F56A]/20 hover:bg-white/[0.04]"
                >

                  <div className="flex items-start justify-between gap-3">

                    <div>

                      <div className="text-sm font-medium">
                        {incident.type}
                      </div>

                      <div className="mt-1 flex items-center gap-1 text-xs text-white/35">

                        <MapPin size={12} />

                        {incident.location}

                      </div>

                    </div>


                    <span
                      className={`rounded-full border px-2 py-1 text-[10px] ${getSeverityClass(
                        incident.severity
                      )}`}
                    >
                      {incident.severity}
                    </span>

                  </div>


                  <div className="mt-4 flex items-center justify-between text-xs">

                    <span className="text-white/35">
                      {incident.id}
                    </span>

                    <span className="text-white/50">
                      {incident.reports} reports
                    </span>

                  </div>


                  <div className="mt-3 border-t border-white/5 pt-3 text-xs">

                    <span className="text-white/35">
                      Status:
                    </span>

                    <span className="ml-2 text-[#B8F56A]">
                      {incident.status}
                    </span>

                  </div>

                </div>

              ))}

            </div>

          </aside>

        </div>


        {/* BOTTOM INFORMATION */}

        <div className="mt-5 grid gap-5 md:grid-cols-3">

          <div className="rounded-2xl border border-white/10 bg-white/[0.025] p-5">

            <div className="text-xs text-white/35">
              LAST MAP UPDATE
            </div>

            <div className="mt-2 text-lg font-medium">
              2 minutes ago
            </div>

            <div className="mt-1 text-xs text-emerald-300">
              Data synchronized
            </div>

          </div>


          <div className="rounded-2xl border border-white/10 bg-white/[0.025] p-5">

            <div className="text-xs text-white/35">
              REPORTS RECEIVED
            </div>

            <div className="mt-2 text-lg font-medium">
              86
            </div>

            <div className="mt-1 text-xs text-[#B8F56A]">
              +12 today
            </div>

          </div>


          <div className="rounded-2xl border border-white/10 bg-white/[0.025] p-5">

            <div className="text-xs text-white/35">
              RESPONSE COVERAGE
            </div>

            <div className="mt-2 text-lg font-medium">
              92%
            </div>

            <div className="mt-1 text-xs text-emerald-300">
              Operational areas covered
            </div>

          </div>

        </div>

      </main>

    </div>
  );
}


export default LiveMap;