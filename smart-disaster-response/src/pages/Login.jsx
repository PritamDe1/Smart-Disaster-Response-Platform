import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { loginUser, registerUser } from "../services/aiApi";
import {
  ShieldCheck,
  ArrowRight,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  UserRound,
} from "lucide-react";

function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const destination = location.state?.from === "/report" ? "/report" : "/profile";

  const [showPassword, setShowPassword] = useState(false);
  const [isRegistering, setIsRegistering] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  function changeMode(registering) {
    setIsRegistering(registering);
    setPassword("");
    setShowPassword(false);
    setError("");
    setNotice("");
  }

  async function handleLogin(e) {
    e.preventDefault();
    if (busy) return;

    setBusy(true);
    setError("");
    setNotice("");

    try {
      if (isRegistering) {
        await registerUser({ name: name.trim(), email, password });
        changeMode(false);
        setNotice("Registration successful. Sign in with your new account.");
      } else {
        await loginUser({ email, password });
        setPassword("");
        navigate(destination, { replace: true });
      }
    } catch (err) {
      const detail = err.response?.data?.detail;
      setError(
        typeof detail === "string"
          ? detail
          : Array.isArray(detail)
            ? detail.map((item) => item.msg).join(" ")
            : "Unable to connect. Make sure the backend is running."
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#070910] text-white flex items-center justify-center px-6 py-10 relative overflow-hidden">

      {/* Background glow */}
      <div className="absolute -top-40 -left-40 w-96 h-96 bg-[#8B5CF6]/10 rounded-full blur-3xl" />
      <div className="absolute -bottom-40 -right-40 w-96 h-96 bg-[#B8F56A]/10 rounded-full blur-3xl" />

      <div className="w-full max-w-6xl grid lg:grid-cols-2 gap-10 items-center relative z-10">

        {/* LEFT SIDE */}
        <div className="hidden lg:block">

          <div className="flex items-center gap-3 mb-10">
            <div className="w-11 h-11 rounded-xl bg-[#B8F56A] flex items-center justify-center">
              <ShieldCheck className="text-black" size={24} />
            </div>

            <div>
              <p className="text-sm font-semibold tracking-wide">
                SMART DISASTER
              </p>
              <p className="text-[10px] tracking-[0.25em] text-white/40 uppercase">
                Response Network
              </p>
            </div>
          </div>

          <p className="text-xs uppercase tracking-[0.3em] text-[#B8F56A] mb-4">
            Secure Operations
          </p>

          <h1 className="text-5xl xl:text-6xl font-semibold leading-[1.05] max-w-xl">
            Every signal
            <br />
            <span className="text-white/40">
              matters when
            </span>
            <br />
            seconds count.
          </h1>

          <p className="mt-7 text-sm leading-7 text-white/45 max-w-lg">
            Register as a citizen to report incidents and contribute information
            that can help assess local emergencies.
          </p>

        </div>


        {/* LOGIN CARD */}
        <div className="w-full max-w-md mx-auto lg:ml-auto">

          <div className="border border-white/10 bg-[#0D1018]/90 backdrop-blur-xl rounded-3xl p-7 sm:p-9 shadow-2xl">

            {/* Mobile logo */}
            <div className="lg:hidden flex items-center gap-3 mb-8">

              <div className="w-10 h-10 rounded-xl bg-[#B8F56A] flex items-center justify-center">
                <ShieldCheck className="text-black" size={22} />
              </div>

              <div>
                <p className="text-sm font-semibold">
                  SMART DISASTER
                </p>

                <p className="text-[9px] tracking-[0.25em] text-white/40">
                  RESPONSE NETWORK
                </p>
              </div>

            </div>


            <div className="mb-8">

              <p className="text-xs uppercase tracking-[0.25em] text-[#B8F56A]">
                Secure Access
              </p>

              <h2 className="text-3xl font-semibold mt-3">
                {isRegistering ? "Create your account." : "Welcome back."}
              </h2>

              <p className="text-sm text-white/40 mt-2">
                {isRegistering
                  ? "Register to submit citizen incident reports."
                  : "Sign in to continue to the response network."}
              </p>

            </div>


            <div className="mb-6 grid grid-cols-2 gap-2">
              <button
                type="button"
                disabled={busy}
                onClick={() => changeMode(false)}
                className={`rounded-xl border px-3 py-3 text-xs transition ${!isRegistering
                  ? "border-[#B8F56A]/60 bg-[#B8F56A]/10 text-[#B8F56A]"
                  : "border-white/10 text-white/50"}`}
              >
                Sign in
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={() => changeMode(true)}
                className={`rounded-xl border px-3 py-3 text-xs transition ${isRegistering
                  ? "border-[#B8F56A]/60 bg-[#B8F56A]/10 text-[#B8F56A]"
                  : "border-white/10 text-white/50"}`}
              >
                Register
              </button>
            </div>

            {error && (
              <p role="alert" className="mb-4 rounded-xl bg-red-500/10 p-3 text-sm text-red-300">
                {error}
              </p>
            )}
            {notice && (
              <p role="status" className="mb-4 rounded-xl bg-[#B8F56A]/10 p-3 text-sm text-[#B8F56A]">
                {notice}
              </p>
            )}

            {/* FORM */}
            <form onSubmit={handleLogin} className="space-y-5">

              {isRegistering && (
                <div>
                  <label htmlFor="auth-name" className="text-xs text-white/50 mb-2 block">
                    FULL NAME
                  </label>
                  <div className="relative">
                    <UserRound size={17} className="absolute left-4 top-1/2 -translate-y-1/2 text-white/25" />
                    <input
                      id="auth-name"
                      type="text"
                      required
                      minLength={2}
                      maxLength={100}
                      autoComplete="name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      disabled={busy}
                      placeholder="Your name"
                      className="w-full bg-white/[0.03] border border-white/10 rounded-xl py-3.5 pl-11 pr-4 text-sm outline-none placeholder:text-white/20 focus:border-[#B8F56A]/50 focus:ring-1 focus:ring-[#B8F56A]/20 transition"
                    />
                  </div>
                </div>
              )}

              {/* EMAIL */}
              <div>

                <label htmlFor="auth-email" className="text-xs text-white/50 mb-2 block">
                  EMAIL ADDRESS
                </label>

                <div className="relative">

                  <Mail
                    size={17}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-white/25"
                  />

                  <input
                    id="auth-email"
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    disabled={busy}
                    required
                    placeholder="you@example.com"
                    className="w-full bg-white/[0.03] border border-white/10 rounded-xl py-3.5 pl-11 pr-4 text-sm outline-none placeholder:text-white/20 focus:border-[#B8F56A]/50 focus:ring-1 focus:ring-[#B8F56A]/20 transition"
                  />

                </div>

              </div>


              {/* PASSWORD */}
              <div>

                <label htmlFor="auth-password" className="text-xs text-white/50 mb-2 block">
                  PASSWORD
                </label>

                <div className="relative">

                  <LockKeyhole
                    size={17}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-white/25"
                  />

                  <input
                    id="auth-password"
                    type={showPassword ? "text" : "password"}
                    autoComplete={isRegistering ? "new-password" : "current-password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    minLength={isRegistering ? 12 : 1}
                    maxLength={128}
                    disabled={busy}
                    required
                    placeholder="Enter your password"
                    className="w-full bg-white/[0.03] border border-white/10 rounded-xl py-3.5 pl-11 pr-12 text-sm outline-none placeholder:text-white/20 focus:border-[#B8F56A]/50 focus:ring-1 focus:ring-[#B8F56A]/20 transition"
                  />

                  <button
                    type="button"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-white/30 hover:text-white transition"
                  >
                    {showPassword ? (
                      <EyeOff size={17} />
                    ) : (
                      <Eye size={17} />
                    )}
                  </button>

                </div>

              </div>


              {isRegistering && (
                <p className="text-xs text-white/45">Choose a password of at least 12 characters.</p>
              )}

              {/* LOGIN BUTTON */}
              <button
                type="submit"
                disabled={busy}
                className="disabled:opacity-50 disabled:cursor-not-allowed w-full bg-[#B8F56A] text-black rounded-xl py-3.5 font-semibold text-sm flex items-center justify-center gap-2 hover:bg-[#c8ff86] transition group"
              >
                {busy ? "Please wait..." : isRegistering ? "Create account" : "Sign in"}

                <ArrowRight
                  size={17}
                  className="group-hover:translate-x-1 transition-transform"
                />
              </button>

            </form>


            <p className="mt-6 text-center text-xs text-white/40">
              Citizen accounts are available in this version.
            </p>

          </div>

          <button
            onClick={() => navigate("/")}
            className="block mx-auto mt-5 text-xs text-white/30 hover:text-[#B8F56A] transition"
          >
            ← Return to Smart Disaster Response
          </button>

        </div>

      </div>

    </div>
  );
}

export default Login;
