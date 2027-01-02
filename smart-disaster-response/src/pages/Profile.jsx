import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  User,
  ShieldCheck,
  Mail,
  LockKeyhole,
  LogOut,
  ChevronRight,
  FileCheck2,
  ArrowRight,
} from "lucide-react";
import { getCurrentUser, logoutUser } from "../services/aiApi";

function Profile() {
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);

  const [loggingOut, setLoggingOut] = useState(false);
  const [logoutError, setLogoutError] = useState("");

  useEffect(() => {
    let active = true;

    getCurrentUser()
      .then((user) => {
        if (active) {
          setProfile(user);
        }
      })
      .catch((err) => {
        if (!active) return;

        if (err.response?.status === 401) {
          navigate("/login", {
            replace: true,
            state: { from: "/profile" },
          });
        } else {
          setError("Could not load your profile. Please check the backend.");
        }
      });

    return () => {
      active = false;
    };
  }, [navigate, attempt]);

  async function handleLogout() {
    if (loggingOut) return;

    setLoggingOut(true);
    setLogoutError("");

    try {
      await logoutUser();

      navigate("/login", {
        replace: true,
      });
    } catch {
      setLogoutError("Logout could not be completed. Please try again.");
    } finally {
      setLoggingOut(false);
    }
  }

  if (!profile) {
    return (
      <div className="min-h-screen bg-[#070A14] text-white flex items-center justify-center p-6">
        <div className="max-w-md text-center">
          <p
            role={error ? "alert" : "status"}
            className="text-sm text-white/70"
          >
            {error || "Loading your profile..."}
          </p>
          {error && (
            <button
              type="button"
              onClick={() => {
                setError("");
                setAttempt((value) => value + 1);
              }}
              className="mt-4 rounded-xl bg-[#B8F56A] px-5 py-3 text-sm font-semibold text-black"
            >
              Try again
            </button>
          )}
        </div>
      </div>
    );
  }

  const initials = profile.name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0]?.toUpperCase())
    .join("");

  return (
    <div className="min-h-screen bg-[#070A14] text-white px-4 sm:px-6 lg:px-8 py-6">
      <main className="max-w-[1400px] mx-auto">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
          <div>
            <div className="flex items-center gap-2 text-xs text-white/35 mb-2">
              <Link to="/" className="hover:text-[#B8F56A]">
                Smart Disaster Response
              </Link>
              <ChevronRight size={13} />
              <span className="text-[#B8F56A]">Profile</span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight">
              Profile &amp; Identity
            </h1>
            <p className="mt-2 text-sm text-white/40">
              Manage your citizen account.
            </p>
          </div>

          <div className="flex items-center gap-2 px-3 py-2 rounded-xl border border-[#B8F56A]/20 bg-[#B8F56A]/5">
            <span className="w-2 h-2 rounded-full bg-[#B8F56A]" />
            <span className="text-xs text-[#B8F56A]">SIGNED IN</span>
          </div>
        </div>

        <section className="relative overflow-hidden rounded-2xl border border-white/10 bg-[#0D1019] p-6 sm:p-8 mb-6">
          <div className="absolute -top-32 -right-32 w-72 h-72 bg-purple-600/10 blur-3xl rounded-full" />
          <div className="absolute -bottom-32 -left-32 w-72 h-72 bg-[#B8F56A]/5 blur-3xl rounded-full" />
          <div className="relative flex flex-col md:flex-row md:items-center gap-6">
            <div className="w-24 h-24 shrink-0 rounded-2xl bg-gradient-to-br from-purple-500 to-purple-800 flex items-center justify-center text-3xl font-bold border border-white/10">
              {initials || <User size={32} />}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex flex-wrap items-center gap-3">
                <h2 className="text-2xl font-semibold break-words">
                  {profile.name}
                </h2>
                <span className="px-2.5 py-1 rounded-lg bg-purple-500/10 border border-purple-400/20 text-purple-300 text-[11px] font-medium">
                  CITIZEN
                </span>
              </div>
              <p className="mt-3 flex items-center gap-2 text-sm text-white/60 break-all">
                <Mail size={15} className="shrink-0" />
                {profile.email}
              </p>
            </div>
            <div className="md:text-right">
              <p className="text-[10px] uppercase tracking-[0.18em] text-white/25">
                User ID
              </p>
              <p className="mt-1 text-sm font-mono text-white/70">
                {profile.id}
              </p>
            </div>
          </div>
        </section>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          <div className="lg:col-span-2 space-y-5">
            <section className="rounded-2xl border border-white/10 bg-[#0D1019] p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-base font-medium">Account information</h3>
                <User size={18} className="text-purple-400" />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <InfoBox
                  icon={<User size={16} />}
                  label="Full name"
                  value={profile.name}
                />
                <InfoBox
                  icon={<Mail size={16} />}
                  label="Email address"
                  value={profile.email}
                />
              </div>
            </section>

            <section className="rounded-2xl border border-white/10 bg-[#0D1019] p-6">
              <h3 className="flex items-center gap-2 text-base font-medium">
                <FileCheck2 size={18} className="text-[#B8F56A]" />
                Incident reporting
              </h3>
              <p className="mt-2 text-sm text-white/50">
                Reports you submit while signed in will be linked to your
                account.
              </p>
              <Link
                to="/report"
                className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#B8F56A] px-5 py-3 text-sm font-semibold text-black hover:bg-[#c8ff86]"
              >
                Report an incident
                <ArrowRight size={16} />
              </Link>
            </section>
          </div>

          <div className="space-y-5">
            <section className="rounded-2xl border border-white/10 bg-[#0D1019] p-6">
              <h3 className="flex items-center gap-2 text-sm font-medium">
                <ShieldCheck size={18} className="text-purple-400" />
                Account access
              </h3>
              <p className="mt-3 text-sm text-white/55">
                Citizen report submission
              </p>
            </section>

            <section className="rounded-2xl border border-white/10 bg-[#0D1019] p-6">
              <h3 className="flex items-center gap-2 text-sm font-medium">
                <LockKeyhole size={17} className="text-[#B8F56A]" />
                Session
              </h3>

              <p className="mt-3 text-xs text-white/45 leading-5">
                Your session remains active across page refreshes until it
                expires or you sign out.
              </p>

              {logoutError && (
                <p role="alert" className="mt-3 text-xs text-red-400">
                  {logoutError}
                </p>
              )}

              <button
                type="button"
                onClick={handleLogout}
                disabled={loggingOut}
                className="w-full mt-5 flex items-center justify-center gap-2 rounded-xl border border-red-500/15 bg-red-500/[0.05] py-2.5 text-xs text-red-300 hover:bg-red-500/10 transition"
              >
                <LogOut size={14} />
                {loggingOut ? "Signing out..." : "Sign out"}
              </button>
            </section>
          </div>
        </div>
      </main>
    </div>
  );
}

function InfoBox({ icon, label, value }) {
  return (
    <div className="rounded-xl border border-white/[0.07] bg-white/[0.02] p-4">
      <div className="flex items-center gap-2 text-white/30 mb-2">
        {icon}
        <span className="text-[10px] uppercase tracking-wider">{label}</span>
      </div>
      <p className="text-sm text-white/75 break-words">{value}</p>
    </div>
  );
}

export default Profile;
