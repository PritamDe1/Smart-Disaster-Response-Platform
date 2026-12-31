import { useMemo, useState } from "react";
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  CircleMarker,
  useMap,
} from "react-leaflet";

import {
  MapPin,
  Search,
  Filter,
  AlertTriangle,
  Flame,
  CloudRain,
  Building2,
  Navigation,
  Clock3,
  Users,
  ShieldCheck,
  RefreshCw,
  Layers,
  X,
} from "lucide-react";

import "leaflet/dist/leaflet.css";
import L from "leaflet";

/* =========================================================
   DEFAULT MAP ICON
========================================================= */

const defaultIcon = new L.Icon({
  iconUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png",
  shadowUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});

/* =========================================================
   MOCK INCIDENT DATA
   ---------------------------------------------------------
   Later this can be replaced by backend/API data.
========================================================= */

const INITIAL_INCIDENTS = [
  {
    id: "INC-1042",
    type: "Flood",
    location: "Sector 45",
    latitude: 22.5726,
    longitude: 88.3639,
    severity: "Critical",
    status: "In Progress",
    reports: 8,
    credibility: 91,
    time: "2 min ago",
  },
  {
    id: "INC-1043",
    type: "Fire",
    location: "City Center",
    latitude: 22.585,
    longitude: 88.37,
    severity: "High",
    status: "Unassigned",
    reports: 5,
    credibility: 96,
    time: "8 min ago",
  },
  {
    id: "INC-1044",
    type: "Road Block",
    location: "Green Park",
    latitude: 22.56,
    longitude: 88.35,
    severity: "Medium",
    status: "Resolved",
    reports: 4,
    credibility: 78,
    time: "15 min ago",
  },
  {
    id: "INC-1045",
    type: "Building Collapse",
    location: "Sector 12",
    latitude: 22.595,
    longitude: 88.345,
    severity: "Critical",
    status: "In Progress",
    reports: 11,
    credibility: 94,
    time: "21 min ago",
  },
  {
    id: "INC-1046",
    type: "Storm",
    location: "River View Colony",
    latitude: 22.55,
    longitude: 88.38,
    severity: "High",
    status: "In Progress",
    reports: 6,
    credibility: 87,
    time: "32 min ago",
  },
];

/* =========================================================
   MAP CENTER CONTROLLER
========================================================= */

function MapController({ selectedIncident }) {
  const map = useMap();

  if (selectedIncident) {
    map.flyTo(
      [selectedIncident.latitude, selectedIncident.longitude],
      14,
      {
        duration: 1,
      }
    );
  }

  return null;
}

/* =========================================================
   HELPERS
========================================================= */

function severityColor(severity) {
  switch (severity) {
    case "Critical":
      return "#ff5c67";

    case "High":
      return "#ffb454";

    case "Medium":
      return "#b8f56a";

    default:
      return "#8b5cf6";
  }
}

function incidentIcon(type) {
  switch (type) {
    case "Fire":
      return <Flame size={15} />;

    case "Flood":
      return <CloudRain size={15} />;

    case "Building Collapse":
      return <Building2 size={15} />;

    default:
      return <AlertTriangle size={15} />;
  }
}

/* =========================================================
   MAIN COMPONENT
========================================================= */

function DisasterMap() {
  const [incidents, setIncidents] = useState(INITIAL_INCIDENTS);

  const [search, setSearch] = useState("");

  const [severityFilter, setSeverityFilter] = useState("All");

  const [selectedIncident, setSelectedIncident] = useState(null);

  const [isRefreshing, setIsRefreshing] = useState(false);

  /* =======================================================
     FILTER INCIDENTS

     Backend data can later be inserted into `incidents`.
  ======================================================= */

  const filteredIncidents = useMemo(() => {
    return incidents.filter((incident) => {
      const matchesSearch =
        incident.type.toLowerCase().includes(search.toLowerCase()) ||
        incident.location.toLowerCase().includes(search.toLowerCase()) ||
        incident.id.toLowerCase().includes(search.toLowerCase());

      const matchesSeverity =
        severityFilter === "All" ||
        incident.severity === severityFilter;

      return matchesSearch && matchesSeverity;
    });
  }, [incidents, search, severityFilter]);

  /* =======================================================
     REFRESH

     Later this can call your backend API.
  ======================================================= */

  const refreshIncidents = async () => {
    setIsRefreshing(true);

    /*
      LATER:

      const response = await axios.get(
        "http://localhost:5000/api/incidents"
      );

      setIncidents(response.data);
    */

    setTimeout(() => {
      setIsRefreshing(false);
    }, 800);
  };

  return (
    <div className="min-h-screen bg-[#08090d] text-white">

      {/* =================================================
          TOP HEADER
      ================================================= */}

      <header className="sticky top-0 z-[1000] border-b border-white/10 bg-[#090a0f]/95 backdrop-blur-xl">

        <div className="flex h-[82px] items-center justify-between px-6 lg:px-8">

          {/* BRAND */}

          <div className="flex items-center gap-3">

            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#8b5cf6] shadow-[0_0_25px_rgba(139,92,246,0.25)]">
              <MapPin size={22} />
            </div>

            <div>
              <div className="text-base font-bold tracking-wide">
                SMART RESPONSE
              </div>

              <div className="text-[10px] uppercase tracking-[0.2em] text-white/40">
                Disaster Intelligence
              </div>
            </div>

          </div>

          {/* PAGE TITLE */}

          <div className="hidden lg:block text-center">

            <div className="text-lg font-bold">
              Live Disaster Map
            </div>

            <div className="text-xs text-white/40">
              Real-time operational intelligence
            </div>

          </div>

          {/* STATUS */}

          <div className="flex items-center gap-4">

            <div className="hidden sm:flex items-center gap-2 rounded-full border border-[#b8f56a]/20 bg-[#b8f56a]/5 px-4 py-2">

              <span className="h-2 w-2 rounded-full bg-[#b8f56a]" />

              <span className="text-xs font-semibold text-[#b8f56a]">
                SYSTEM OPERATIONAL
              </span>

            </div>

          </div>

        </div>

      </header>

      {/* =================================================
          MAIN CONTENT
      ================================================= */}

      <main className="p-5 lg:p-7">

        {/* PAGE HEADER */}

        <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">

          <div>

            <div className="mb-2 flex items-center gap-2 text-xs text-white/40">

              <span>Command Center</span>

              <span>›</span>

              <span className="text-[#b8f56a]">
                Live Map
              </span>

            </div>

            <h1 className="text-3xl font-bold tracking-tight">
              Live Disaster Situation
            </h1>

            <p className="mt-1 text-sm text-white/40">
              Monitor active incidents, emergency resources and response
              activity through a unified geographic view.
            </p>

          </div>

          <button
            onClick={refreshIncidents}
            className="flex w-fit items-center gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-4 py-2.5 text-sm font-medium transition hover:bg-white/[0.07]"
          >

            <RefreshCw
              size={16}
              className={isRefreshing ? "animate-spin" : ""}
            />

            Refresh Data

          </button>

        </div>

        {/* =================================================
            STAT CARDS
        ================================================= */}

        <div className="mb-5 grid grid-cols-2 gap-4 lg:grid-cols-4">

          <div className="rounded-2xl border border-white/10 bg-[#101116] p-5">

            <div className="flex items-center justify-between">

              <span className="text-xs uppercase tracking-wider text-white/40">
                Active Incidents
              </span>

              <AlertTriangle
                size={18}
                className="text-[#ff5c67]"
              />

            </div>

            <div className="mt-3 text-3xl font-bold">
              {incidents.filter(
                (i) => i.status !== "Resolved"
              ).length}
            </div>

            <div className="mt-1 text-xs text-[#ff5c67]">
              Requires attention
            </div>

          </div>


          <div className="rounded-2xl border border-white/10 bg-[#101116] p-5">

            <div className="flex items-center justify-between">

              <span className="text-xs uppercase tracking-wider text-white/40">
                Critical
              </span>

              <AlertTriangle
                size={18}
                className="text-[#ff5c67]"
              />

            </div>

            <div className="mt-3 text-3xl font-bold">
              {incidents.filter(
                (i) => i.severity === "Critical"
              ).length}
            </div>

            <div className="mt-1 text-xs text-[#ff5c67]">
              Immediate response
            </div>

          </div>


          <div className="rounded-2xl border border-white/10 bg-[#101116] p-5">

            <div className="flex items-center justify-between">

              <span className="text-xs uppercase tracking-wider text-white/40">
                Verified Reports
              </span>

              <ShieldCheck
                size={18}
                className="text-[#b8f56a]"
              />

            </div>

            <div className="mt-3 text-3xl font-bold">
              18
            </div>

            <div className="mt-1 text-xs text-[#b8f56a]">
              76% verified
            </div>

          </div>


          <div className="rounded-2xl border border-white/10 bg-[#101116] p-5">

            <div className="flex items-center justify-between">

              <span className="text-xs uppercase tracking-wider text-white/40">
                Response Teams
              </span>

              <Users
                size={18}
                className="text-[#8b5cf6]"
              />

            </div>

            <div className="mt-3 text-3xl font-bold">
              12
            </div>

            <div className="mt-1 text-xs text-[#8b5cf6]">
              8 currently deployed
            </div>

          </div>

        </div>

        {/* =================================================
            SEARCH + FILTERS
        ================================================= */}

        <div className="mb-5 flex flex-col gap-3 lg:flex-row">

          {/* SEARCH */}

          <div className="relative flex-1">

            <Search
              size={17}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-white/30"
            />

            <label
              htmlFor="incident-search"
              className="sr-only"
            >
              Search incidents
            </label>

            <input
              id="incident-search"
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search incident, location or ID..."
              className="w-full rounded-xl border border-white/10 bg-[#101116] py-3 pl-11 pr-4 text-sm text-white outline-none placeholder:text-white/25 focus:border-[#8b5cf6]"
            />

          </div>

          {/* FILTER */}

          <div className="flex items-center gap-2">

            <Filter size={17} className="text-white/40" />

            <label
              htmlFor="severity-filter"
              className="sr-only"
            >
              Filter by severity
            </label>

            <select
              id="severity-filter"
              value={severityFilter}
              onChange={(e) =>
                setSeverityFilter(e.target.value)
              }
              className="rounded-xl border border-white/10 bg-[#101116] px-4 py-3 text-sm text-white outline-none focus:border-[#8b5cf6]"
            >

              <option value="All">
                All Severity
              </option>

              <option value="Critical">
                Critical
              </option>

              <option value="High">
                High
              </option>

              <option value="Medium">
                Medium
              </option>

            </select>

          </div>

        </div>

        {/* =================================================
            MAP + INCIDENT PANEL
        ================================================= */}

        <div className="grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,1fr)_360px]">

          {/* MAP */}

          <section className="overflow-hidden rounded-2xl border border-white/10 bg-[#101116]">

            <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">

              <div>

                <div className="flex items-center gap-2">

                  <span className="h-2 w-2 animate-pulse rounded-full bg-[#b8f56a]" />

                  <h2 className="font-semibold">
                    Operational Map
                  </h2>

                </div>

                <p className="mt-1 text-xs text-white/35">
                  Live incident locations
                </p>

              </div>

              <div className="flex items-center gap-2 text-xs text-white/40">

                <Layers size={15} />

                Live Monitoring

              </div>

            </div>

            <div className="relative h-[620px]">

              <MapContainer
                center={[22.5726, 88.3639]}
                zoom={12}
                scrollWheelZoom={true}
                className="h-full w-full"
              >

                <TileLayer
                  attribution='&copy; OpenStreetMap contributors'
                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />

                <MapController
                  selectedIncident={selectedIncident}
                />

                {filteredIncidents.map((incident) => (

                  <CircleMarker
                    key={incident.id}
                    center={[
                      incident.latitude,
                      incident.longitude,
                    ]}
                    radius={
                      incident.severity === "Critical"
                        ? 12
                        : 9
                    }
                    pathOptions={{
                      color: severityColor(
                        incident.severity
                      ),
                      fillColor: severityColor(
                        incident.severity
                      ),
                      fillOpacity: 0.8,
                      weight: 3,
                    }}
                    eventHandlers={{
                      click: () =>
                        setSelectedIncident(incident),
                    }}
                  >

                    <Popup>

                      <div className="min-w-[180px]">

                        <strong>
                          {incident.type}
                        </strong>

                        <br />

                        {incident.location}

                        <br />

                        <small>
                          Severity: {incident.severity}
                        </small>

                        <br />

                        <small>
                          Status: {incident.status}
                        </small>

                      </div>

                    </Popup>

                  </CircleMarker>

                ))}

              </MapContainer>

              {/* LIVE BADGE */}

              <div className="absolute right-4 top-4 z-[500] flex items-center gap-2 rounded-full border border-[#b8f56a]/30 bg-[#090a0f]/90 px-4 py-2 text-xs font-semibold text-[#b8f56a] backdrop-blur">

                <span className="h-2 w-2 animate-pulse rounded-full bg-[#b8f56a]" />

                LIVE

              </div>

              {/* LEGEND */}

              <div className="absolute bottom-5 left-5 z-[500] rounded-xl border border-white/10 bg-[#090a0f]/95 p-4 backdrop-blur">

                <div className="mb-3 text-xs font-semibold uppercase tracking-wider text-white/60">
                  Incident Severity
                </div>

                <div className="space-y-2 text-xs">

                  <Legend
                    color="#ff5c67"
                    label="Critical"
                  />

                  <Legend
                    color="#ffb454"
                    label="High"
                  />

                  <Legend
                    color="#b8f56a"
                    label="Medium"
                  />

                  <Legend
                    color="#8b5cf6"
                    label="Pending"
                  />

                </div>

              </div>

            </div>

          </section>

          {/* =================================================
              INCIDENT LIST
          ================================================= */}

          <section className="overflow-hidden rounded-2xl border border-white/10 bg-[#101116]">

            <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">

              <div>

                <h2 className="font-semibold">
                  Active Incidents
                </h2>

                <p className="mt-1 text-xs text-white/35">
                  Latest reported situations
                </p>

              </div>

              <span className="rounded-full bg-[#ff5c67]/10 px-3 py-1 text-xs font-semibold text-[#ff5c67]">
                {filteredIncidents.length}
              </span>

            </div>

            <div className="max-h-[620px] overflow-y-auto">

              {filteredIncidents.length === 0 ? (

                <div className="p-8 text-center text-sm text-white/40">
                  No incidents found.
                </div>

              ) : (

                filteredIncidents.map((incident) => (

                  <button
                    key={incident.id}
                    onClick={() =>
                      setSelectedIncident(incident)
                    }
                    className="w-full border-b border-white/5 p-5 text-left transition hover:bg-white/[0.03]"
                  >

                    <div className="flex items-start justify-between gap-3">

                      <div className="flex items-center gap-2">

                        <div
                          className="flex h-8 w-8 items-center justify-center rounded-lg"
                          style={{
                            color: severityColor(
                              incident.severity
                            ),
                            backgroundColor: `${severityColor(
                              incident.severity
                            )}15`,
                          }}
                        >
                          {incidentIcon(incident.type)}
                        </div>

                        <div>

                          <div className="font-semibold">
                            {incident.type}
                          </div>

                          <div className="mt-1 flex items-center gap-1 text-xs text-white/35">
                            <MapPin size={12} />
                            {incident.location}
                          </div>

                        </div>

                      </div>

                      <span
                        className="rounded-full px-2 py-1 text-[10px] font-semibold"
                        style={{
                          color: severityColor(
                            incident.severity
                          ),
                          backgroundColor: `${severityColor(
                            incident.severity
                          )}15`,
                        }}
                      >
                        {incident.severity}
                      </span>

                    </div>

                    <div className="mt-4 grid grid-cols-2 gap-3 text-xs">

                      <div>

                        <div className="text-white/30">
                          INCIDENT ID
                        </div>

                        <div className="mt-1 text-white/70">
                          {incident.id}
                        </div>

                      </div>

                      <div>

                        <div className="text-white/30">
                          REPORTS
                        </div>

                        <div className="mt-1 text-white/70">
                          {incident.reports}
                        </div>

                      </div>

                      <div>

                        <div className="text-white/30">
                          CREDIBILITY
                        </div>

                        <div className="mt-1 text-[#b8f56a]">
                          {incident.credibility}%
                        </div>

                      </div>

                      <div>

                        <div className="text-white/30">
                          UPDATED
                        </div>

                        <div className="mt-1 flex items-center gap-1 text-white/60">
                          <Clock3 size={11} />
                          {incident.time}
                        </div>

                      </div>

                    </div>

                    <div className="mt-4 flex items-center justify-between">

                      <span className="text-xs text-white/35">
                        Status
                      </span>

                      <span className="text-xs font-semibold text-[#b8f56a]">
                        {incident.status}
                      </span>

                    </div>

                  </button>

                ))

              )}

            </div>

          </section>

        </div>

        {/* =================================================
            SELECTED INCIDENT DETAILS
        ================================================= */}

        {selectedIncident && (

          <div className="fixed bottom-6 left-1/2 z-[2000] w-[calc(100%-32px)] max-w-lg -translate-x-1/2 rounded-2xl border border-white/10 bg-[#101116]/95 p-5 shadow-2xl backdrop-blur-xl">

            <div className="flex items-start justify-between">

              <div>

                <div className="flex items-center gap-2">

                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{
                      backgroundColor: severityColor(
                        selectedIncident.severity
                      ),
                    }}
                  />

                  <span className="text-xs uppercase tracking-wider text-white/40">
                    Selected Incident
                  </span>

                </div>

                <h3 className="mt-2 text-lg font-bold">
                  {selectedIncident.type}
                </h3>

                <p className="mt-1 text-sm text-white/40">
                  {selectedIncident.location}
                </p>

              </div>

              <button
                onClick={() => setSelectedIncident(null)}
                className="rounded-lg p-2 text-white/40 transition hover:bg-white/5 hover:text-white"
                aria-label="Close incident details"
              >
                <X size={18} />
              </button>

            </div>

            <div className="mt-4 grid grid-cols-3 gap-3">

              <div className="rounded-xl border border-white/5 bg-white/[0.02] p-3">

                <div className="text-[10px] text-white/30">
                  SEVERITY
                </div>

                <div
                  className="mt-1 text-sm font-semibold"
                  style={{
                    color: severityColor(
                      selectedIncident.severity
                    ),
                  }}
                >
                  {selectedIncident.severity}
                </div>

              </div>

              <div className="rounded-xl border border-white/5 bg-white/[0.02] p-3">

                <div className="text-[10px] text-white/30">
                  REPORTS
                </div>

                <div className="mt-1 text-sm font-semibold">
                  {selectedIncident.reports}
                </div>

              </div>

              <div className="rounded-xl border border-white/5 bg-white/[0.02] p-3">

                <div className="text-[10px] text-white/30">
                  STATUS
                </div>

                <div className="mt-1 text-sm font-semibold text-[#b8f56a]">
                  {selectedIncident.status}
                </div>

              </div>

            </div>

          </div>

        )}

      </main>

    </div>
  );
}

/* =========================================================
   LEGEND COMPONENT
========================================================= */

function Legend({ color, label }) {
  return (
    <div className="flex items-center gap-2">

      <span
        className="h-2.5 w-2.5 rounded-full"
        style={{ backgroundColor: color }}
      />

      <span className="text-white/60">
        {label}
      </span>

    </div>
  );
}

export default DisasterMap;