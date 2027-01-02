import { useState } from "react";
import {
  predictDisaster,
  predictDisasterText,
  submitReport,
} from "../services/aiApi";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowUpRight,
  CheckCircle2,
  MapPin,
  ShieldAlert,
  Image as ImageIcon,
  Mic,
  FileText,
  Clock3,
} from "lucide-react";

function Report() {
  const [report, setReport] = useState({
    name: "",
    location: "",
    disasterType: "",
    severity: "",
    description: "",
    incidentTime: "",
  });

  const [submitted, setSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [submissionResult, setSubmissionResult] = useState(null);

  // Image AI states
  const [selectedImage, setSelectedImage] = useState(null);
  const [imagePreview, setImagePreview] = useState("");
  const [aiError, setAiError] = useState("");
  const [aiResult, setAiResult] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  // NLP text AI states
  const [textAiResult, setTextAiResult] = useState(null);
  const [textAiError, setTextAiError] = useState("");
  const [isAnalyzingText, setIsAnalyzingText] = useState(false);

  // Form input change

  const handleChange = (e) => {
    setReport({
      ...report,
      [e.target.name]: e.target.value,
    });

    setSubmitted(false);
    setSubmitError("");
    setSubmissionResult(null);

    if (e.target.name === "description") {
      setTextAiResult(null);
      setTextAiError("");
    }
  };

  // Image selection
  const handleImageChange = (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setAiError("Please select a valid image.");
      return;
    }

    setSelectedImage(file);
    setImagePreview(URL.createObjectURL(file));
    setAiResult(null);
    setAiError("");
  };

  // Analyze image
  const handleAnalyzeImage = async () => {
    if (!selectedImage) {
      setAiError("Please select an image first.");
      return;
    }

    setIsAnalyzing(true);
    setAiError("");
    setAiResult(null);

    try {
      const result = await predictDisaster(selectedImage);
      setAiResult(result);
    } catch (error) {
      setAiError(
        error.response?.data?.detail ||
          error.message ||
          "Image analysis failed. Please try again.",
      );
    } finally {
      setIsAnalyzing(false);
    }
  };

  // Analyze description using NLP model
  const handleAnalyzeText = async () => {
    if (!report.description.trim()) {
      setTextAiError("Please describe the disaster first.");
      return;
    }

    setIsAnalyzingText(true);
    setTextAiError("");
    setTextAiResult(null);

    try {
      const result = await predictDisasterText(report.description.trim());

      setTextAiResult(result);
    } catch (error) {
      setTextAiError(
        error.response?.data?.detail ||
          error.message ||
          "Text analysis failed. Please try again.",
      );
    } finally {
      setIsAnalyzingText(false);
    }
  };

  // Submit report to the backend
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (isSubmitting) return;

    setIsSubmitting(true);
    setSubmitError("");
    setSubmitted(false);
    setSubmissionResult(null);

    try {
      const payload = {
        name: report.name.trim(),
        location: report.location.trim(),
        disaster_type: report.disasterType,
        severity: report.severity,
        description: report.description.trim(),
        incident_time: report.incidentTime
          ? new Date(report.incidentTime).toISOString()
          : null,
      };

      const result = await submitReport(payload);

      setSubmissionResult(result);
      setSubmitted(true);
    } catch (error) {
            if (error.response?.status === 401) {
        setSubmitError(
          "You are not logged in or your session has expired. Sign in again in a new tab, then retry this report."
        );

        return;
      }
      const detail = error.response?.data?.detail;

      const message =
        typeof detail === "string"
          ? detail
          : Array.isArray(detail)
            ? detail.map((item) => item.msg).join("; ")
            : error.message || "Submission could not be confirmed.";

      setSubmitError(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#070B14] text-white">
      {/* Navbar */}
      <header className="sticky top-0 z-50 border-b border-white/10 bg-[#070B14]/90 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#B8F56A]/10">
              <ShieldAlert size={22} className="text-[#B8F56A}" />
            </div>

            <div>
              <h1 className="text-sm font-semibold tracking-wide">
                SMART DISASTER RESPONSE
              </h1>
              <p className="text-[10px] uppercase tracking-[0.2em] text-white/35">
                Emergency Reporting Network
              </p>
            </div>
          </div>

          <a
            href="/dashboard"
            className="hidden items-center gap-2 rounded-xl border border-white/10 px-4 py-2 text-xs text-white/60 transition hover:border-[#B8F56A]/40 hover:text-[#B8F56A] sm:flex"
          >
            Command Center
            <ArrowUpRight size={14} />
          </a>
        </div>
      </header>

      {/* Main */}
      <main className="mx-auto max-w-6xl px-5 py-10 md:px-8">
        <a
          href="/"
          className="mb-8 inline-flex items-center gap-2 text-xs text-white/45 transition hover:text-white"
        >
          <ArrowLeft size={14} />
          Back to Home
        </a>

        {/* Heading */}
        <section className="mb-10">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-red-400/20 bg-red-400/5 px-3 py-1.5 text-[11px] text-red-300">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-red-400" />
            LIVE EMERGENCY REPORTING
          </div>

          <h2 className="max-w-3xl text-4xl font-semibold leading-tight md:text-5xl">
            Report what is
            <span className="text-[#B8F56A]"> happening.</span>
          </h2>

          <p className="mt-4 max-w-2xl text-sm leading-6 text-white/45">
            Your report can help response teams understand incidents faster,
            verify information, and coordinate emergency assistance.
          </p>
        </section>

        {/* Success message */}

        {/* Success message */}
        {submitted && submissionResult && (
          <div className="mb-8 flex items-start gap-4 rounded-2xl border border-[#B8F56A]/20 bg-[#B8F56A]/5 p-5">
            <CheckCircle2 size={22} className="mt-0.5 text-[#B8F56A]" />

            <div>
              <h3 className="text-sm font-semibold text-[#B8F56A]">
                Report saved successfully
              </h3>

              <p className="mt-2 text-xs text-white/60">
                Report ID: {submissionResult.report_id}
              </p>

              <p className="mt-2 text-xs text-white/60">
                Assessment status: {submissionResult.assessment_status}
              </p>

              {submissionResult.geocoded_location && (
                <p className="mt-2 text-xs text-white/45">
                  Estimated location: {submissionResult.geocoded_location}
                  {" — © OpenStreetMap contributors"}
                </p>
              )}

              {submissionResult.assessment_status === "failed" && (
                <p className="mt-2 text-xs text-yellow-400">
                  Your report was saved, but evidence assessment failed.
                </p>
              )}
            </div>
          </div>
        )}

        {/* Error message */}
        {submitError && (
          <div className="mb-8 rounded-2xl border border-red-400/20 bg-red-400/5 p-5">
            <p className="text-sm font-semibold text-red-400">
              Submission could not be confirmed
            </p>

            <p className="mt-2 text-xs text-white/60">{submitError}</p>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="grid gap-6 lg:grid-cols-[1.4fr_0.6fr]">
            {/* Left side */}
            <div className="space-y-6">
              {/* Incident information */}
              <section className="rounded-3xl border border-white/10 bg-white/[0.025] p-6 shadow-2xl">
                <div className="mb-6 flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#B8F56A]/10">
                    <FileText size={19} className="text-[#B8F56A}" />
                  </div>

                  <div>
                    <h3 className="text-sm font-semibold">
                      Incident information
                    </h3>
                    <p className="text-xs text-white/35">
                      Tell us what you are witnessing.
                    </p>
                  </div>
                </div>

                {/* Name */}
                <div className="mb-5">
                  <label className="mb-2 block text-xs text-white/55">
                    Reporter name
                  </label>
                  <input
                    type="text"
                    name="name"
                    value={report.name}
                    onChange={handleChange}
                    placeholder="Enter your name"
                    className="w-full rounded-xl border border-white/10 bg-black/20 px-4 py-3 text-sm outline-none transition placeholder:text-white/20 focus:border-[#B8F56A]/50"
                  />
                </div>

                {/* Location */}
                <div className="mb-5">
                  <label className="mb-2 flex items-center gap-2 text-xs text-white/55">
                    <MapPin size={13} />
                    Incident location
                  </label>
                  <input
                    type="text"
                    name="location"
                    value={report.location}
                    onChange={handleChange}
                    placeholder="Example: Sector 45, City Center"
                    required
                    className="w-full rounded-xl border border-white/10 bg-black/20 px-4 py-3 text-sm outline-none transition placeholder:text-white/20 focus:border-[#B8F56A]/50"
                  />
                </div>

                {/* Incident date and time */}
                <div className="mb-5">
                  <label className="mb-2 flex items-center gap-2 text-xs text-white/55">
                    <Clock3 size={13} />
                    Incident date and time (optional)
                  </label>
                  <input
                    type="datetime-local"
                    name="incidentTime"
                    value={report.incidentTime}
                    onChange={handleChange}
                    className="w-full rounded-xl border border-white/10 bg-black/20 px-4 py-3 text-sm text-white outline-none transition focus:border-[#B8F56A]/50"
                  />
                  <p className="mt-2 text-[10px] text-white/35">
                    Leave blank if the exact time is unknown.
                  </p>
                </div>

                {/* Incident type and severity */}
                <div className="grid gap-5 md:grid-cols-2">
                  <div>
                    <label className="mb-2 block text-xs text-white/55">
                      Incident type
                    </label>
                    <select
                      name="disasterType"
                      value={report.disasterType}
                      onChange={handleChange}
                      required
                      className="w-full rounded-xl border border-white/10 bg-[#0B101B] px-4 py-3 text-sm text-white/70 outline-none focus:border-[#B8F56A]/50"
                    >
                      <option value="">Select incident</option>
                      <option value="Flood">Flood</option>
                      <option value="Fire">Fire</option>
                      <option value="Earthquake">Earthquake</option>
                      <option value="Cyclone">Cyclone</option>
                      <option value="Landslide">Landslide</option>
                      <option value="Road Block">Road Block</option>
                      <option value="Building Collapse">
                        Building Collapse
                      </option>
                      <option value="Other">Other</option>
                    </select>
                  </div>

                  <div>
                    <label className="mb-2 block text-xs text-white/55">
                      Severity
                    </label>
                    <select
                      name="severity"
                      value={report.severity}
                      onChange={handleChange}
                      required
                      className="w-full rounded-xl border border-white/10 bg-[#0B101B] px-4 py-3 text-sm text-white/70 outline-none focus:border-[#B8F56A]/50"
                    >
                      <option value="">Select severity</option>
                      <option value="Low">Low</option>
                      <option value="Medium">Medium</option>
                      <option value="High">High</option>
                      <option value="Critical">Critical</option>
                    </select>
                  </div>
                </div>
              </section>

              {/* Description and NLP */}
              <section className="rounded-3xl border border-white/10 bg-white/[0.025] p-6">
                <div className="mb-5 flex items-center justify-between">
                  <div>
                    <h3 className="text-sm font-semibold">What happened?</h3>
                    <p className="mt-1 text-xs text-white/35">
                      Describe the situation as clearly as possible.
                    </p>
                  </div>
                  <Clock3 size={18} className="text-white/20" />
                </div>

                <textarea
                  name="description"
                  value={report.description}
                  onChange={handleChange}
                  required
                  rows={8}
                  placeholder="Describe what you saw, what is happening now, people affected, blocked roads, immediate dangers, or anything responders should know..."
                  className="w-full resize-none rounded-2xl border border-white/10 bg-black/20 px-4 py-4 text-sm leading-6 outline-none transition placeholder:text-white/20 focus:border-[#B8F56A]/50"
                />

                <div className="mt-3 text-right text-[10px] text-white/25">
                  {report.description.length} characters
                </div>

                {/* NLP analyze button */}
                <button
                  type="button"
                  onClick={handleAnalyzeText}
                  disabled={!report.description.trim() || isAnalyzingText}
                  className="mt-4 w-full rounded-xl bg-[#B8F56A] px-4 py-3 text-xs font-semibold text-black transition hover:bg-[#D4FF9A] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  {isAnalyzingText
                    ? "Analyzing text..."
                    : "Analyze text with AI"}
                </button>

                {textAiError && (
                  <p className="mt-3 text-xs text-red-400">{textAiError}</p>
                )}

                {textAiResult && (
                  <div className="mt-4 rounded-xl border border-[#B8F56A]/20 bg-[#B8F56A]/5 p-4">
                    <p className="text-xs text-white/50">NLP AI Prediction</p>

                    <h4 className="mt-2 text-lg font-semibold capitalize text-[#B8F56A]">
                      {textAiResult.prediction}
                    </h4>

                    <p className="mt-1 text-xs text-white/50">
                      Confidence:{" "}
                      {(Number(textAiResult.confidence) * 100).toFixed(2)}%
                    </p>

                    <p className="mt-3 text-[10px] leading-5 text-white/40">
                      AI predictions are decision-support information and must
                      be verified by a human responder.
                    </p>
                  </div>
                )}
              </section>

              {/* Evidence and media */}
              <section className="rounded-3xl border border-white/10 bg-white/[0.025] p-6">
                <div className="mb-5">
                  <h3 className="text-sm font-semibold">Evidence & media</h3>
                  <p className="mt-1 text-xs text-white/35">
                    Upload evidence for AI image analysis.
                  </p>
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                  {/* Image AI */}
                  <div className="overflow-hidden rounded-2xl border border-dashed border-white/15 bg-black/20 p-6">
                    <div className="flex items-center gap-3">
                      <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#8B5CF6]/10">
                        <ImageIcon size={20} className="text-[#8B5CF6}" />
                      </div>

                      <div>
                        <p className="text-xs font-medium">Add image</p>
                        <p className="mt-1 text-[10px] text-white/30">
                          AI image prediction
                        </p>
                      </div>
                    </div>

                    <div className="mt-5 space-y-4">
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleImageChange}
                        className="w-full text-xs text-white/50 file:mr-3 file:rounded-lg file:border-0 file:bg-[#B8F56A] file:px-3 file:py-2 file:text-xs file:font-semibold file:text-black"
                      />

                      {imagePreview && (
                        <img
                          src={imagePreview}
                          alt="Selected disaster evidence"
                          className="h-48 w-full rounded-xl border border-white/10 object-cover"
                        />
                      )}

                      <button
                        type="button"
                        onClick={handleAnalyzeImage}
                        disabled={!selectedImage || isAnalyzing}
                        className="w-full rounded-xl bg-[#B8F56A] px-4 py-3 text-xs font-semibold text-black transition hover:bg-[#D4FF9A] disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        {isAnalyzing ? "Analyzing image..." : "Analyze with AI"}
                      </button>

                      {aiError && (
                        <p className="text-xs text-red-400">{aiError}</p>
                      )}

                      {aiResult && (
                        <div className="rounded-xl border border-[#B8F56A]/20 bg-[#B8F56A]/5 p-4">
                          <p className="text-xs text-white/50">AI Prediction</p>

                          <h4 className="mt-2 text-lg font-semibold capitalize text-[#B8F56A]">
                            {aiResult.predicted_class}
                          </h4>

                          <p className="mt-1 text-xs text-white/50">
                            Confidence: {aiResult.confidence}%
                          </p>

                          {aiResult.all_predictions && (
                            <div className="mt-4 space-y-3">
                              <p className="text-xs font-medium text-white/70">
                                Class probabilities
                              </p>

                              {Object.entries(aiResult.all_predictions).map(
                                ([name, score]) => (
                                  <div key={name}>
                                    <div className="mb-1 flex justify-between text-[10px]">
                                      <span className="capitalize text-white/60">
                                        {name}
                                      </span>
                                      <span className="text-white/70">
                                        {score}%
                                      </span>
                                    </div>

                                    <div className="h-1.5 overflow-hidden rounded-full bg-white/10">
                                      <div
                                        className="h-full rounded-full bg-[#B8F56A]"
                                        style={{ width: `${score}%` }}
                                      />
                                    </div>
                                  </div>
                                ),
                              )}
                            </div>
                          )}

                          <p className="mt-4 text-[10px] leading-5 text-white/40">
                            AI predictions are decision-support information and
                            must be verified by a human responder.
                          </p>
                        </div>
                      )}

                      <p className="text-[10px] leading-5 text-white/30">
                        Supported classes: Fire, Flood, Landslide, Normal and
                        Smoke.
                      </p>
                    </div>
                  </div>

                  {/* Voice */}
                  <div className="overflow-hidden rounded-2xl border border-dashed border-white/15 bg-black/20 p-6">
                    <div className="flex items-center gap-3">
                      <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#38BDF8]/10">
                        <Mic size={20} className="text-[#38BDF8]" />
                      </div>

                      <div>
                        <p className="text-xs font-medium">Voice report</p>
                        <p className="mt-1 text-[10px] text-white/30">
                          Voice reporting
                        </p>
                      </div>
                    </div>

                    <div className="mt-5 rounded-xl border border-white/5 bg-white/[0.02] py-3 text-center text-[10px] text-white/25">
                      Audio reporting coming soon
                    </div>
                  </div>
                </div>
              </section>
            </div>

            {/* Right side */}
            <aside className="space-y-6">
              {/* Emergency status */}
              <div className="rounded-3xl border border-red-400/15 bg-red-400/[0.035] p-6">
                <div className="flex items-start gap-4">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-red-400/10">
                    <AlertTriangle size={20} className="text-red-400" />
                  </div>

                  <div>
                    <h3 className="text-sm font-semibold">Emergency report</h3>
                    <p className="mt-2 text-xs leading-5 text-white/40">
                      If someone is in immediate danger, contact your local
                      emergency services first.
                    </p>
                  </div>
                </div>
              </div>

              {/* Report information */}
              <div className="rounded-3xl border border-white/10 bg-white/[0.025] p-6">
                <h3 className="text-sm font-semibold">Before submitting</h3>

                <div className="mt-5 space-y-4 text-xs leading-5 text-white/45">
                  <p>
                    Provide an accurate location and clear description of the
                    incident.
                  </p>
                  <p>
                    Select the incident type and severity based on what you have
                    observed.
                  </p>
                  <p>
                    AI predictions should be reviewed by a human responder
                    before action is taken.
                  </p>
                </div>
              </div>

              {/* Submit button */}

              {/* Submit button */}
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full rounded-xl bg-[#B8F56A] px-5 py-4 text-sm font-semibold text-black transition hover:bg-[#D4FF9A] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isSubmitting
                  ? "Submitting and assessing report..."
                  : "Submit report"}
              </button>

              <p className="text-center text-[10px] leading-5 text-white/30">
                Evidence assessment may take some time after submission.
              </p>

              <p className="text-center text-[10px] leading-5 text-white/30">
                Report submission currently shows a local confirmation. Database
                storage is not connected.
              </p>
            </aside>
          </div>
        </form>
      </main>
    </div>
  );
}

export default Report;
