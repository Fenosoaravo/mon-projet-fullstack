// client/src/pages/AdminPortal.jsx
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import {
  ShieldCheck,
  LockKeyhole,
  Mail,
  KeyRound,
  Eye,
  EyeOff,
  Smartphone,
  ArrowRight,
  AlertCircle
} from "lucide-react";

export default function AdminPortal() {
  const navigate = useNavigate();

  const [step, setStep] = useState("login");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [otp, setOtp] = useState("");
  const [challengeToken, setChallengeToken] = useState("");

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");

    if (!email.trim() || !password) {
      setError("Veuillez remplir tous les champs.");
      return;
    }

    setLoading(true);

    try {
      const response = await axios.post(
        "http://localhost:5000/api/fluentia/admin-auth/login",
        {
          email: email.trim().toLowerCase(),
          password
        }
      );

      if (
        response.data.success &&
        response.data.requiresOTP &&
        response.data.challengeToken
      ) {
        setChallengeToken(response.data.challengeToken);
        setStep("otp");
      } else {
        setError("Réponse de sécurité invalide.");
      }

    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Impossible de vérifier vos identifiants."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleOTP = async (e) => {
    e.preventDefault();
    setError("");

    if (!/^\d{6}$/.test(otp)) {
      setError("Entrez un code FreeOTP valide à 6 chiffres.");
      return;
    }

    if (!challengeToken) {
      setError("Session expirée. Veuillez vous reconnecter.");
      setStep("login");
      return;
    }

    setLoading(true);

    try {
      const response = await axios.post(
        "http://localhost:5000/api/fluentia/admin-auth/verify-otp",
        {
          challengeToken,
          otp
        }
      );

      const { token } = response.data;

      if (!response.data.success || !token) {
        throw new Error("Token administrateur absent.");
      }

      // Générer le lien sécurisé Admin après validation FreeOTP
      const routeResponse = await axios.post(
        "http://localhost:5000/api/fluentia/admin-auth/create-route-token",
        {},
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      const { routeToken } = routeResponse.data;

      if (!routeResponse.data.success || !routeToken) {
        throw new Error("Impossible de générer le lien sécurisé Admin.");
      }

      // Enregistrer le JWT Admin
      sessionStorage.setItem("fluentiaAdminToken", token);

      // Nettoyer les informations temporaires
      setChallengeToken("");
      setOtp("");
      setPassword("");

      // Redirection vers le lien Admin sécurisé
      navigate(`/fluentia/admin/a/${routeToken}`, {
        replace: true
      });

    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.message ||
        "Code de vérification incorrect."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#050817] text-white flex items-center justify-center px-5 py-12 relative overflow-hidden">

      <div className="absolute w-96 h-96 bg-violet-600/20 blur-[120px] rounded-full -top-32 -left-20" />
      <div className="absolute w-96 h-96 bg-cyan-500/10 blur-[120px] rounded-full -bottom-32 -right-20" />

      <div className="relative z-10 w-full max-w-md">

        <div className="rounded-3xl border border-white/10 bg-white/[0.06] backdrop-blur-2xl p-7 shadow-2xl">

          <div className="text-center mb-9">
            <div className="w-16 h-16 mx-auto rounded-2xl bg-gradient-to-br from-violet-500 to-cyan-400 flex items-center justify-center shadow-xl shadow-violet-500/20 mb-5">
              <ShieldCheck size={34} />
            </div>

            <h1 className="text-3xl font-bold tracking-tight">
              Fluentia <span className="text-cyan-400">Admin</span>
            </h1>

            <p className="text-slate-400 text-sm mt-2">
              Secure Administrator Portal
            </p>
          </div>

          <div className="border-t border-white/10 mt-7 pt-5 text-center"/>

          <div className="mb-7">
            <p className="text-xs uppercase tracking-[0.2em] text-cyan-400 font-semibold mb-2">
              {step === "login" ? "Administrator access" : "Two-factor authentication"}
            </p>

            <h2 className="text-2xl font-semibold">
              {step === "login"
                ? "Welcome back"
                : "Verify your identity"}
            </h2>

            <p className="text-slate-400 text-sm mt-2">
              {step === "login"
                ? "Connectez-vous avec vos identifiants administrateur."
                : "Saisissez le code temporaire généré par FreeOTP."}
            </p>
          </div>

          {error && (
            <div className="mb-5 flex gap-3 items-start rounded-xl border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-300">
              <AlertCircle size={18} className="shrink-0 mt-0.5" />
              {error}
            </div>
          )}

          {step === "login" ? (
            <form onSubmit={handleLogin} className="space-y-5">

              <div>
                <label className="text-sm text-slate-300 mb-2 block">
                  Administrator email
                </label>

                <div className="relative">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={19} />

                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="admin@fluentia.com"
                    autoComplete="username"
                    className="w-full bg-[#0b1228] border border-white/10 rounded-xl py-3.5 pl-12 pr-4 outline-none focus:border-cyan-400 transition"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="text-sm text-slate-300 mb-2 block">
                  Password
                </label>

                <div className="relative">
                  <LockKeyhole className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={19} />

                  <input
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    autoComplete="current-password"
                    className="w-full bg-[#0b1228] border border-white/10 rounded-xl py-3.5 pl-12 pr-12 outline-none focus:border-cyan-400 transition"
                    required
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500"
                  >
                    {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-xl py-3.5 font-semibold bg-gradient-to-r from-violet-600 to-cyan-500 hover:opacity-90 transition disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {loading ? "Verification..." : "Continue"}
                {!loading && <ArrowRight size={19} />}
              </button>

            </form>
          ) : (
            <form onSubmit={handleOTP} className="space-y-5">

              <div className="rounded-xl bg-cyan-500/10 border border-cyan-400/20 p-4 flex gap-3">
                <Smartphone className="text-cyan-400 shrink-0" size={24} />
                <p className="text-sm text-slate-300">
                  Ouvrez FreeOTP sur votre téléphone et récupérez votre code Fluentia.
                </p>
              </div>

              <div>
                <label className="text-sm text-slate-300 mb-2 block">
                  Authentication code
                </label>

                <div className="relative">
                  <KeyRound className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={19} />

                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    value={otp}
                    onChange={(e) =>
                      setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))
                    }
                    placeholder="000000"
                    autoComplete="one-time-code"
                    className="w-full bg-[#0b1228] border border-white/10 rounded-xl py-4 pl-12 pr-4 text-center tracking-[0.5em] text-xl outline-none focus:border-cyan-400"
                    required
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-xl py-3.5 font-semibold bg-gradient-to-r from-violet-600 to-cyan-500 hover:opacity-90 transition disabled:opacity-50"
              >
                {loading ? "Verification..." : "Verify and access dashboard"}
              </button>

              <button
                type="button"
                onClick={() => {
                  setStep("login");
                  setOtp("");
                  setError("");
                }}
                className="w-full text-sm text-slate-400 hover:text-white"
              >
                Back to login
              </button>

            </form>
          )}

          <div className="border-t border-white/10 mt-7 pt-5 text-center">
            <p className="text-xs text-slate-500">
              <LockKeyhole size={13} className="inline mr-1" />
              Protected administrator environment
            </p>
          </div>

        </div>

        <p className="text-center text-xs text-slate-600 mt-6">
          © {new Date().getFullYear()} Fluentia. All rights reserved.
        </p>

      </div>
    </main>
  );
}
