
import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { getReports } from "../services/aiApi";
import {
  ArrowLeft,
  Search,
  FileText,
  MapPin,
  RefreshCw,
} from "lucide-react";

function ReportsManagement() {
    const [searchParams] = useSearchParams();
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState(
  searchParams.get("status") || "All"
);

const imageFilter = searchParams.get("filter") === "images";
  const fetchReports = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getReports();
      setReports(data.reports || []);
    } catch (err) {
      setError(
        err.response?.data?.detail ||
        err.message ||
        "Unable to load reports."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReports();
  }, []);

  const filteredReports = reports.filter((report) => {
    const searchText = search.toLowerCase();

    const matchesSearch =
      String(report.reporter_name || "").toLowerCase().includes(searchText) ||
      String(report.location || "").toLowerCase().includes(searchText) ||
      String(report.disaster_type || "").toLowerCase().includes(searchText);

    const matchesStatus =
      statusFilter === "All" ||
      report.verification_status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  return (
    <div className="min-h-screen bg-[#090A0F] p-6 text-white md:p-10">

      <Link
        to="/dashboard"
        className="mb-8 inline-flex items-center gap-2 text-sm text-white/50 hover:text-[#B8F56A]"
      >
        <ArrowLeft size={16} />
        Back to Dashboard
      </Link>

      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold">
            Reports Management
          </h1>
          <p className="mt-2 text-sm text-white/40">
            Review and manage citizen-submitted disaster reports.
          </p>
        </div>

        <button
          onClick={fetchReports}
          className="flex items-center gap-2 rounded-xl border border-white/10 px-4 py-3 text-sm hover:border-[#B8F56A]/50"
        >
          <RefreshCw size={15} />
          Refresh
        </button>
      </div>

      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        {[
          { label: "Total Reports", value: reports.length },
          {
            label: "Pending",
            value: reports.filter(r => r.verification_status === "Pending").length
          },
          {
            label: "Verified",
            value: reports.filter(r => r.verification_status === "Verified").length
          }
        ].map((item) => (
          <div
            key={item.label}
            className="rounded-2xl border border-white/10 bg-white/[0.03] p-5"
          >
            <p className="text-xs text-white/40">{item.label}</p>
            <h2 className="mt-2 text-3xl font-semibold">{item.value}</h2>
          </div>
        ))}
      </div>

      <div className="mb-6 flex flex-col gap-3 sm:flex-row">
        <div className="flex flex-1 items-center gap-3 rounded-xl border border-white/10 bg-white/[0.03] px-4">
          <Search size={17} className="text-white/30" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search reporter, location or disaster..."
            className="w-full bg-transparent py-3 text-sm outline-none"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-xl border border-white/10 bg-[#11131C] px-4 py-3 text-sm"
        >
          <option value="All">All statuses</option>
          <option value="Pending">Pending</option>
          <option value="Verified">Verified</option>
          <option value="Rejected">Rejected</option>
          <option value="In Progress">In Progress</option>
        </select>
      </div>

      {loading ? (
        <p className="py-10 text-center text-sm text-white/40">
          Loading reports...
        </p>
      ) : error ? (
        <div className="rounded-xl border border-red-400/20 p-6 text-center text-sm text-red-400">
          {error}
        </div>
      ) : filteredReports.length === 0 ? (
        <div className="rounded-2xl border border-white/10 p-10 text-center">
          <FileText className="mx-auto mb-3 text-white/30" size={30} />
          <p className="text-sm text-white/50">No reports found.</p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-white/10">
          <table className="w-full min-w-[750px] text-left text-sm">
            <thead className="bg-white/[0.04] text-xs text-white/40">
              <tr>
                <th className="p-4">Report ID</th>
                <th className="p-4">Disaster</th>
                <th className="p-4">Location</th>
                <th className="p-4">Severity</th>
                <th className="p-4">Status</th>
                <th className="p-4">Date</th>
              </tr>
            </thead>

            <tbody>
              {filteredReports.map((report) => (
                <tr key={report.id} className="border-t border-white/5 hover:bg-white/[0.03]">
                  <td className="p-4 text-white/50">#{report.id}</td>
                  <td className="p-4 font-medium">{report.disaster_type}</td>
                  <td className="p-4 text-white/60">
                    <span className="flex items-center gap-2">
                      <MapPin size={13} />
                      {report.location}
                    </span>
                  </td>
                  <td className="p-4">{report.severity}</td>
                  <td className="p-4">
                    <span className="rounded-full bg-[#FFB454]/10 px-3 py-1 text-xs text-[#FFB454]">
                      {report.verification_status}
                    </span>
                  </td>
                  <td className="p-4 text-xs text-white/40">
                    {report.created_at}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <p className="mt-5 text-xs text-white/30">
        Showing {filteredReports.length} of {reports.length} reports.
      </p>
    </div>
  );
}

export default ReportsManagement;
