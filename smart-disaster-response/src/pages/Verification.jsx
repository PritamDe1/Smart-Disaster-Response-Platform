import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  ShieldCheck, FileText, CheckCircle2, Clock3, AlertTriangle,
  RefreshCw, Search, MapPin, ChevronRight, ArrowLeft, Users,
  Globe2, Activity, ExternalLink,
} from "lucide-react";
import {
  listReports,
  getReportAssessment,
  reassessReport,
} from "../services/aiApi";

const panel = "rounded-2xl border border-white/10 bg-[#101118]";
const button = "inline-flex items-center justify-center gap-2 rounded-xl border border-white/10 px-4 py-2.5 text-sm font-medium transition hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-40";

const labels = {
  partially_supported: "Partially supported",
  strongly_supported: "Strongly supported",
  insufficient_evidence: "Insufficient evidence",
  requires_contradiction_review: "Contradiction review required",
  completed: "Completed",
  pending: "Pending",
  failed: "Failed",
  skipped: "Skipped",
  not_assessed: "Not assessed",
  no_articles: "No matching articles",
  candidate_support: "Potential supporting evidence",
  context_only: "Context only",
  background_only: "Background only",
  not_relevant: "Not relevant",
  supporting_weather_evidence: "Supporting weather evidence",
  insufficient_weather_evidence: "Insufficient weather evidence",
  insufficient_weather_data: "Insufficient weather data",
};

function readable(value) {
  if (value === null || value === undefined || value === "") return "Not available";
  return labels[value] || String(value).replace(/_/g, " ").replace(/^./, (c) => c.toUpperCase());
}

function numeric(value) {
  return typeof value === "number" && Number.isFinite(value);
}

function numberText(value, decimals = 2) {
  return numeric(value) ? Number(value.toFixed(decimals)).toString() : "—";
}

function dateText(value) {
  if (!value) return "Not provided";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "Not available" : date.toLocaleString();
}

function array(value) {
  return Array.isArray(value) ? value : [];
}

function parseAssessment(value) {
  if (!value) return null;
  if (typeof value === "object") return value;
  try {
    return JSON.parse(value);
  } catch {
    return null;
  }
}

function safeURL(value) {
  try {
    const url = new URL(value);
    return ["https:", "http:"].includes(url.protocol) ? url.href : null;
  } catch {
    return null;
  }
}

function badgeColor(value) {
  if (["partially_supported", "strongly_supported", "completed", "candidate_support", "supporting_weather_evidence"].includes(value)) {
    return "border-[#B8F56A]/20 bg-[#B8F56A]/10 text-[#B8F56A]";
  }
  if (["requires_contradiction_review", "failed"].includes(value)) {
    return "border-[#FF5C67]/20 bg-[#FF5C67]/10 text-[#FF5C67]";
  }
  return "border-[#FFB454]/20 bg-[#FFB454]/10 text-[#FFB454]";
}

function Badge({ value }) {
  return <span className={`inline-flex rounded-lg border px-2 py-1 text-xs font-medium ${badgeColor(value)}`}>{readable(value)}</span>;
}

function Metric({ icon: Icon, label, value, detail, color }) {
  return (
    <div className={`${panel} p-5`}>
      <div className={`mb-3 flex items-center gap-2 text-sm ${color}`}><Icon size={17} />{label}</div>
      <p className="text-3xl font-semibold tabular-nums">{value}</p>
      <p className="mt-2 text-xs text-white/45">{detail}</p>
    </div>
  );
}

function ScoreBar({ value, max = 100 }) {
  const width = numeric(value) && numeric(max) && max > 0
    ? Math.min(100, Math.max(0, value / max * 100))
    : 0;
  return (
    <div className="h-2 overflow-hidden rounded-full bg-white/10">
      <div className="h-full rounded-full bg-[#8B5CF6]" style={{ width: `${width}%` }} />
    </div>
  );
}

function Section({ icon: Icon, title, children }) {
  return (
    <section className="rounded-xl border border-white/10 bg-black/10 p-4">
      <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold"><Icon size={17} className="text-[#A78BFA]" />{title}</h3>
      {children}
    </section>
  );
}

function EvidenceDetails({ result, report }) {
  const parsed = parseAssessment(result.assessment_details);
  const evidence = parsed?.evidence_assessment || {};
  const score = parsed?.confidence_assessment || evidence.confidence_assessment || {};
  const summary = evidence.overall_assessment || {};
  const news = evidence.news_evidence || {};
  const weather = evidence.weather_evidence || {};
  const community = evidence.community_evidence || {};
  const weatherData = weather.weather_data || {};
  const weatherMatch = weather.matching_result || {};
  const articles = array(news.matching_result?.article_matches);
  const matches = array(community.matches);
  const contributions = array(score.community_contributions);
  const contradictionDetails = array(summary.contradiction_summary?.details);
  const categories = Object.entries(score.category_scores || {});
  const overall = summary.final_assessment || report?.overall_assessment;

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-[#8B5CF6]/25 bg-[#8B5CF6]/5 p-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-xs text-white/55">Corroboration confidence</p>
            <p className="mt-1 text-4xl font-bold tabular-nums">{numberText(result.confidence_score)} <span className="text-sm font-normal text-white/45">/ 100 points</span></p>
          </div>
          <Badge value={overall || result.assessment_status} />
        </div>
        <div className="mt-4"><ScoreBar value={result.confidence_score} /></div>
        <p className="mt-3 text-xs leading-relaxed text-white/55">Evidence-strength score, not a probability that the report is true. A low score does not establish a false report.</p>
        {summary.explanation && <p className="mt-3 text-sm leading-relaxed text-white/80">{summary.explanation}</p>}
        <p className="mt-3 text-xs text-white/45">Last assessed: {dateText(parsed?.updated_at)}</p>
      </div>

      {result.assessment_status !== "completed" && (
        <p className="rounded-xl border border-[#FFB454]/20 bg-[#FFB454]/5 p-3 text-sm text-[#FFB454]">
          Assessment status: {readable(result.assessment_status)}. Displayed details, if any, may be incomplete or from an earlier assessment.
        </p>
      )}
      {!parsed && <p className="text-sm text-white/50">Detailed evidence is not available for this saved assessment.</p>}

      {categories.length > 0 && (
        <Section icon={Activity} title="Confidence breakdown">
          <div className="space-y-3">
            {categories.map(([key, value]) => (
              <div key={key}>
                <div className="mb-1.5 flex justify-between gap-2 text-xs">
                  <span>{readable(key)}</span>
                  <span className="tabular-nums text-white/65">{numberText(value)} / {numberText(score.category_caps?.[key])}</span>
                </div>
                <ScoreBar value={value} max={score.category_caps?.[key]} />
              </div>
            ))}
          </div>
          {array(score.explanation).length > 0 && (
            <ul className="mt-4 list-disc space-y-1 pl-4 text-xs leading-relaxed text-white/60">
              {array(score.explanation).map((line, i) => <li key={i}>{String(line)}</li>)}
            </ul>
          )}
        </Section>
      )}

      <Section icon={Globe2} title="News evidence">
        <div className="mb-3 flex flex-wrap items-center gap-2">
          <Badge value={news.analysis_status || news.status} />
          <span className="text-xs text-white/50">{numberText(news.articles_analyzed, 0)} analyzed</span>
        </div>
        {news.query && <p className="mb-3 break-words text-xs text-white/45">Query: {news.query}</p>}
        {news.analysis_status === "no_articles" && <p className="text-sm text-white/55">No matching articles were retrieved. This is not evidence against the report.</p>}
        {["failed", "partial"].includes(news.analysis_status) || news.status === "failed" ? (
          <p className="mb-2 text-xs text-[#FFB454]">News collection or analysis was incomplete.</p>
        ) : null}
        {articles.length > 0 ? (
          <div className="space-y-3">
            {articles.map((article, index) => {
              const url = safeURL(article.url || article.source_url || article.article?.url);
              return (
                <article key={index} className="rounded-lg border border-white/10 p-3">
                  <p className="text-xs text-white/45">{article.evidence_source || article.source || article.article?.source || "Source not recorded"}</p>
                  <p className="mt-1 break-words text-sm font-medium">{article.title || article.article?.title || "Article title unavailable"}</p>
                  <div className="mt-2 flex flex-wrap gap-2"><Badge value={article.assessment} /><span className="self-center text-xs text-white/45">{readable(article.evidence_type)}</span></div>
                  {array(article.reasons).length > 0 && <ul className="mt-2 list-disc space-y-1 pl-4 text-xs leading-relaxed text-white/60">{array(article.reasons).map((reason, i) => <li key={i}>{String(reason)}</li>)}</ul>}
                  {url && <a className="mt-3 inline-flex items-center gap-1 text-xs text-[#A78BFA] hover:underline" href={url} target="_blank" rel="noopener noreferrer">Read source <ExternalLink size={12} /></a>}
                </article>
              );
            })}
          </div>
        ) : news.analysis_status !== "no_articles" && <p className="text-sm text-white/50">No article-matching details available.</p>}
      </Section>

      <Section icon={Activity} title="Weather evidence">
        <div className="mb-3 flex flex-wrap gap-2"><Badge value={weather.status} />{weatherMatch.overall_assessment && <Badge value={weatherMatch.overall_assessment} />}</div>
        {weather.weather_data && (
          <>
            <dl className="grid grid-cols-2 gap-3 text-xs">
              <div><dt className="text-white/45">Source</dt><dd className="mt-1">{weatherData.source || "Not recorded"}</dd></div>
              <div><dt className="text-white/45">Conditions</dt><dd className="mt-1">{weatherData.weather_description || "Not recorded"}</dd></div>
              <div><dt className="text-white/45">Rainfall (1 hour)</dt><dd className="mt-1">{numeric(weatherData.rainfall_mm?.last_1_hour) ? `${numberText(weatherData.rainfall_mm.last_1_hour)} mm` : "Unavailable"}</dd></div>
              <div><dt className="text-white/45">Incident time difference</dt><dd className="mt-1">{numeric(weatherMatch.relevance_check?.time_difference_hours) ? `${numberText(weatherMatch.relevance_check.time_difference_hours)} h` : "Unavailable"}</dd></div>
              <div className="col-span-2"><dt className="text-white/45">Observation time</dt><dd className="mt-1">{dateText(weatherData.observation_time_utc)}</dd></div>
            </dl>
            {array(weatherMatch.condition_check?.missing_data).map((item, i) => <p key={i} className="mt-2 text-xs text-[#FFB454]">{String(item)}</p>)}
            {array(weatherMatch.relevance_check?.reasons).map((item, i) => <p key={i} className="mt-2 text-xs text-white/60">{String(item)}</p>)}
          </>
        )}
        {weather.reason && <p className="text-xs text-white/55">{String(weather.reason)}</p>}
        <p className="mt-3 text-xs text-white/45">Weather observations provide supporting context only and cannot independently confirm an incident.</p>
      </Section>

      <Section icon={Users} title="Community evidence">
        <div className="mb-3 flex flex-wrap items-center gap-2">
          <Badge value={community.status || summary.community_summary?.status} />
          {numeric(score.category_scores?.community) && <span className="text-xs text-[#B8F56A]">{numberText(score.category_scores.community)} points</span>}
        </div>
        {numeric(summary.community_summary?.matched_accounts) && <p className="mb-3 text-sm">{summary.community_summary.matched_accounts} additional matching account(s)</p>}
        {matches.map((match, i) => {
          const contribution = contributions.find((item) => String(item.report_id) === String(match.report_id));
          return (
            <div key={i} className="mb-2 rounded-lg border border-white/10 p-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-sm font-medium">Report #{match.report_id}</span>
                {contribution && <span className="text-xs text-[#B8F56A]">+{numberText(contribution.contribution)} points</span>}
              </div>
              <div className="mt-2 text-xs text-white/55">
                Distance: {numberText(match.distance_km)} km · Time gap: {numberText(match.time_difference_hours)} h
              </div>
              <div className="mt-1 text-xs text-white/55">
                Semantic similarity: {numberText(match.semantic_similarity, 4)} · Independence factor: {numberText(match.independence_factor)}
              </div>
              <div className="mt-2"><Badge value={match.assessment} /></div>
            </div>
          );
        })}
        {matches.length === 0 && <p className="text-sm text-white/50">{community.status === "completed" ? "No matching citizen reports found." : "No community-matching details available."}</p>}
        <p className="mt-3 text-xs leading-relaxed text-white/50">Distinct registered accounts do not guarantee independent witnesses.</p>
      </Section>

      {(score.requires_review || summary.contradiction_summary?.potential_contradictions_found || contradictionDetails.length > 0) && (
        <Section icon={AlertTriangle} title="Potential contradictions">
          <p className="mb-2 text-sm text-[#FFB454]">Human review is required; possible contradictions do not prove a report false.</p>
          {contradictionDetails.map((item, i) => <div className="mt-2 rounded-lg border border-white/10 p-3 text-xs" key={i}>{item.evidence_source || "Source not recorded"}: {item.reason || readable(item.status)}</div>)}
        </Section>
      )}

      {summary.important_note && <p className="text-xs leading-relaxed text-white/45">{summary.important_note}</p>}
    </div>
  );
}

export default function Verification() {
  const [reports, setReports] = useState([]);
  const [loaded, setLoaded] = useState(false);
  const [loading, setLoading] = useState(true);
  const [listError, setListError] = useState("");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [selectedId, setSelectedId] = useState(null);
  const [details, setDetails] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState("");
  const [reassessing, setReassessing] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const [listVersion, setListVersion] = useState(0);
  const [detailVersion, setDetailVersion] = useState(0);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setListError("");
    listReports()
      .then((data) => {
        if (!Array.isArray(data?.reports)) throw new Error("Invalid report list");
        if (active) {
          setReports(data.reports);
          setLoaded(true);
        }
      })
      .catch(() => { if (active) setListError("Could not load the report list. Check the backend and try refreshing."); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [listVersion]);

  useEffect(() => {
    if (selectedId === null) return;
    let active = true;
    setDetailLoading(true);
    setDetailError("");
    getReportAssessment(selectedId)
      .then((data) => {
        if (!data || String(data.report_id) !== String(selectedId)) throw new Error("Invalid assessment");
        if (active) setDetails(data);
      })
      .catch((error) => {
        if (active) setDetailError(error.response?.status === 404
          ? "No saved assessment was found for this report."
          : "Could not load the assessment. Try refreshing its details.");
      })
      .finally(() => { if (active) setDetailLoading(false); });
    return () => { active = false; };
  }, [selectedId, detailVersion]);

  const selectedReport = reports.find((report) => String(report.report_id) === String(selectedId));
  const visibleDetails = details && String(details.report_id) === String(selectedId) ? details : null;
  const stats = useMemo(() => ({
    total: reports.length,
    completed: reports.filter((r) => r.assessment_status === "completed").length,
    supported: reports.filter((r) => r.assessment_status === "completed" && ["partially_supported", "strongly_supported"].includes(r.overall_assessment)).length,
    review: reports.filter((r) => r.requires_review || r.overall_assessment === "requires_contradiction_review").length,
  }), [reports]);

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase().replace(/^#/, "");
    return reports.filter((report) => {
      const matchesSearch = [report.report_id, report.disaster_type, report.location, report.severity].some((value) => String(value ?? "").toLowerCase().includes(query));
      const matchesFilter = filter === "all"
        || (filter === "review" && (report.requires_review || report.overall_assessment === "requires_contradiction_review"))
        || (filter === "pending" && report.assessment_status !== "completed")
        || (filter !== "review" && filter !== "pending" && report.overall_assessment === filter);
      return matchesSearch && matchesFilter;
    });
  }, [reports, search, filter]);

  function selectReport(id) {
    if (reassessing) return;
    setFeedback(null);
    if (String(id) === String(selectedId)) {
      setDetailVersion((value) => value + 1);
    } else {
      setDetails(null);
      setDetailError("");
      setDetailLoading(true);
      setSelectedId(id);
    }
  }

  async function handleReassess() {
    if (selectedId === null || reassessing || detailLoading) return;
    setReassessing(true);
    setFeedback(null);
    try {
      await reassessReport(selectedId);
      setFeedback({ success: true, message: "Reassessment completed. Reloading saved results." });
      setListVersion((value) => value + 1);
      setDetailVersion((value) => value + 1);
    } catch (error) {
      const status = error.response?.status;
      setFeedback({
        success: false,
        message: status === 503
          ? "Evidence collection was incomplete. The previous assessment was retained by the backend."
          : "Unable to confirm reassessment. Refresh the saved details before retrying; the request may have reached the server.",
      });
    } finally {
      setReassessing(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#090A0F] text-[#F5F7FA]">
      <header className="sticky top-0 z-40 border-b border-white/10 bg-[#090A0F]/90 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-5 py-4 lg:px-8">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#8B5CF6]"><ShieldCheck size={20} /></div>
            <div><h1 className="text-sm font-bold tracking-wide">INTELLIGENT VERIFICATION</h1><p className="text-xs text-white/40">Disaster Intelligence Layer</p></div>
          </div>
          <Link to="/dashboard" className={button}><ArrowLeft size={15} /> Dashboard</Link>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-5 py-8 lg:px-8">
        <section className="rounded-[2rem] border border-white/10 bg-gradient-to-br from-[#15121F] via-[#101118] to-[#0D1117] p-7 lg:p-10">
          <div className="flex flex-wrap items-end justify-between gap-5">
            <div>
              <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-[#B8F56A]">AI-assisted corroboration</p>
              <h2 className="text-3xl font-bold leading-tight sm:text-4xl">Turn uncertain reports into <span className="block bg-gradient-to-r from-[#8B5CF6] to-[#B8F56A] bg-clip-text text-transparent">actionable information.</span></h2>
              <p className="mt-4 max-w-2xl text-sm leading-relaxed text-white/55">Review submitted reports using news, weather and community evidence. Corroboration supports human review; it does not automatically confirm or reject a disaster.</p>
            </div>
            <button type="button" className={button} disabled={loading || reassessing} onClick={() => setListVersion((v) => v + 1)}><RefreshCw size={16} className={loading ? "animate-spin" : ""} /> {loading ? "Loading reports" : "Refresh reports"}</button>
          </div>
        </section>
        {listError && <p role="alert" className="mt-4 rounded-xl border border-[#FF5C67]/25 bg-[#FF5C67]/5 p-4 text-sm text-[#FF5C67]">{listError}{loaded ? " Showing the last loaded list." : ""}</p>}
        <section className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Metric icon={FileText} label="Total reports" value={loaded ? stats.total : "—"} detail="Records in the loaded list" color="text-[#A78BFA]" />
          <Metric icon={CheckCircle2} label="Assessment completed" value={loaded ? stats.completed : "—"} detail="Evidence assessment finished" color="text-[#B8F56A]" />
          <Metric icon={ShieldCheck} label="Supported reports" value={loaded ? stats.supported : "—"} detail="Partial or strong evidence support" color="text-[#B8F56A]" />
          <Metric icon={AlertTriangle} label="Contradiction review" value={loaded ? stats.review : "—"} detail="Potential contradictions flagged" color="text-[#FFB454]" />
        </section>

        <div className="mt-6 grid items-start gap-5 lg:grid-cols-[1fr_1.1fr]">
          <section className={`${panel} p-5`}>
            <h2 className="text-lg font-bold">Report queue</h2>
            <div className="mt-4 flex flex-col gap-2 sm:flex-row">
              <label className="flex min-w-0 flex-1 items-center gap-2 rounded-xl border border-white/10 bg-[#090A0F] px-3 py-2.5 text-sm text-white/50">
                <Search size={16} /><input aria-label="Search reports" className="min-w-0 flex-1 bg-transparent text-white outline-none" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search ID, disaster or location" />
              </label>
              <select aria-label="Filter reports" className="rounded-xl border border-white/10 bg-[#090A0F] px-3 py-2.5 text-sm text-white" value={filter} onChange={(e) => setFilter(e.target.value)}>
                <option value="all">All reports</option>
                <option value="partially_supported">Partially supported</option>
                <option value="strongly_supported">Strongly supported</option>
                <option value="insufficient_evidence">Insufficient evidence</option>
                <option value="review">Contradiction review</option>
                <option value="pending">Incomplete assessment</option>
              </select>
            </div>
            <p className="my-4 text-xs text-white/45">{loaded ? `${filtered.length} of ${reports.length} reports` : "Loading report queue…"}</p>
            {loaded && filtered.length === 0 && <p className="rounded-xl border border-white/10 p-4 text-sm text-white/50">No reports match this filter.</p>}
            <div className="space-y-3">
              {filtered.map((report) => {
                const selected = String(selectedId) === String(report.report_id);
                return (
                  <button key={report.report_id} type="button" aria-pressed={selected} disabled={reassessing} onClick={() => selectReport(report.report_id)} className={`block w-full rounded-xl border p-4 text-left transition disabled:cursor-not-allowed disabled:opacity-60 ${selected ? "border-[#8B5CF6] bg-[#8B5CF6]/10" : "border-white/10 bg-[#0D0E15] hover:border-white/25"}`}>
                    <div className="flex items-start justify-between gap-3">
                      <div><p className="text-xs text-white/45">Report #{report.report_id}</p><h3 className="mt-1 font-semibold">{readable(report.disaster_type)}</h3></div>
                      <ChevronRight size={18} className="mt-2 shrink-0 text-white/40" />
                    </div>
                    <p className="mt-2 flex items-start gap-1.5 text-xs leading-relaxed text-white/60"><MapPin size={14} className="shrink-0" />{report.location || "Location not provided"}</p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      <Badge value={report.overall_assessment || report.assessment_status} />
                      {report.severity && <span className="self-center text-xs text-white/45">Severity: {readable(report.severity)}</span>}
                    </div>
                    <div className="mt-3 flex justify-between gap-2 text-xs text-white/55"><span>Confidence points</span><span className="tabular-nums text-white">{numberText(report.confidence_score)} / 100</span></div>
                    <div className="mt-2"><ScoreBar value={report.confidence_score} /></div>
                    <p className="mt-2 text-xs text-white/40">{report.reporter_type || "Reporter status unavailable"} · {readable(report.assessment_status)}</p>
                  </button>
                );
              })}
            </div>
          </section>

          <section className={`${panel} p-5`}>
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-lg font-bold">{selectedId === null ? "Assessment details" : `Report #${selectedId}`}</h2>
              {selectedId !== null && <button className={button} type="button" onClick={() => setDetailVersion((v) => v + 1)} disabled={detailLoading || reassessing}><RefreshCw size={15} className={detailLoading ? "animate-spin" : ""} /> Refresh details</button>}
            </div>
            {selectedId === null ? (
              <div className="rounded-xl border border-dashed border-white/15 py-12 text-center text-sm text-white/50"><FileText size={30} className="mx-auto mb-3 text-[#A78BFA]" />Select a report from the queue to review its evidence.</div>
            ) : (
              <>
                <div className="mb-4 space-y-1 text-sm text-white/65">
                  {selectedReport && <><p>{readable(selectedReport.disaster_type)} · {selectedReport.location}</p><p className="text-xs">Incident time: {dateText(selectedReport.incident_time)}</p></>}
                  <button type="button" onClick={handleReassess} disabled={reassessing || detailLoading} className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#B8F56A] px-4 py-3 text-sm font-bold text-[#101118] transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50">
                    <RefreshCw size={16} className={reassessing ? "animate-spin" : ""} />{reassessing ? "Collecting and reassessing evidence…" : "Reassess report"}
                  </button>
                  {reassessing && <p role="status" className="pt-1 text-xs">News analysis can take several minutes. Keep the backend and Kaggle notebook running.</p>}
                </div>
                {feedback && <p role="status" className={`mb-3 rounded-xl border p-3 text-xs leading-relaxed ${feedback.success ? "border-[#B8F56A]/25 text-[#B8F56A]" : "border-[#FFB454]/25 text-[#FFB454]"}`}>{feedback.message}</p>}
                {detailLoading && <p role="status" className="mb-3 text-sm text-white/50">Loading saved assessment…</p>}
                {detailError && <p role="alert" className="mb-3 rounded-xl border border-[#FFB454]/20 p-3 text-sm text-[#FFB454]">{detailError}{visibleDetails ? " Showing previously loaded details." : ""}</p>}
                {visibleDetails && <EvidenceDetails result={visibleDetails} report={selectedReport} />}
              </>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}
