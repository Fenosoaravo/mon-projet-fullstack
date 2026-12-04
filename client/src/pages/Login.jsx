import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import { Mail, Lock, Eye, EyeOff, Orbit, ArrowRight, } from "lucide-react";
import { motion } from "framer-motion";
import Preloader from "../components/Preloader";

function Login() {
  const [form, setForm] = useState({ email: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [emailError, setEmailError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);
  const [showLoader, setShowLoader] = useState(false);
  const [shake, setShake] = useState(false);

  const navigate = useNavigate();

  // ✅ Validation email live
  const validateEmail = (email) => {
    const regex = /\S+@\S+\.\S+/;
    return regex.test(email);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm({ ...form, [name]: value });

    if (name === "email") {
      if (!validateEmail(value)) {
        setEmailError("Email invalide");
      } else {
        setEmailError("");
      }
    }
  };

  const LOADER_DELAY = 800;   // ⏳ avant apparition
  const LOADER_DURATION = 5000; // 🔥 durée affichage

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!validateEmail(form.email)) {
      setEmailError("Email invalide");
      return;
    }

    setLoading(true);

    try {
      const res = await axios.post(
        "http://localhost:5000/api/auth/login",
        form
      );

      localStorage.setItem("token", res.data.token);
      localStorage.setItem("user", JSON.stringify(res.data.user));

      setSuccess("Connexion réussie");
      // ⏳ 1. attendre avant afficher loader
      setTimeout(() => {
        setShowLoader(true);

        // 🔥 2. garder loader avant la redirection
        setTimeout(() => {
          if (!res.data.fluxUserLink) {
            setError("Le lien sécurisé Flux n'a pas été généré.");
            setShowLoader(false);
            return;
          }

          // Extraire uniquement le chemin React du lien sécurisé
          const securePath = res.data.fluxUserLink.replace(
            /^https?:\/\/[^/]+/,
            ""
          );

          navigate(securePath);
        }, LOADER_DURATION);

      }, LOADER_DELAY);

    } catch (err) {
      setError("Email ou mot de passe incorrect.");

      // ✅ Shake animation
      setShake(true);
      setTimeout(() => setShake(false), 500);

    } finally {
        setLoading(false);
    }
  };

  // ✅ Google login (à connecter backend)
  const handleGoogleLogin = () => {
    window.location.href = "http://localhost:5000/api/auth/google";
  };
  useEffect(() => {
    document.title = "Flux";
  }, []);

  return (
    <div className="relative min-h-screen flex items-center justify-center
    overflow-hidden bg-[#07091f] px-4 py-10">

      {showLoader && <Preloader text="CONNEXION..." />}

      {/* ==========================================
          BACKGROUND
      ========================================== */}

      <div className="fixed inset-0 -z-10 overflow-hidden">

        {/* Base */}
        <div className="absolute inset-0 bg-gradient-to-br
        from-[#080B2B] via-[#151044] to-[#08051E" />

        {/* Glow */}
        <div className="absolute -top-40 -left-40 w-[500px] h-[500px]
        bg-blue-600/20 rounded-full blur-[130px]" />

        <div className="absolute bottom-0 right-0 w-[600px] h-[600px]
        bg-purple-600/25 rounded-full blur-[150px]" />

        <div className="absolute top-1/3 right-1/3 w-[400px] h-[400px]
        bg-cyan-500/10 rounded-full blur-[120px]" />

        {/* Stars */}
        <div className="absolute inset-0 opacity-30
        bg-[radial-gradient(white_1px,transparent_1px)]
        [background-size:45px_45px]" />

      </div>


      {/* ==========================================
          MAIN LAYOUT
      ========================================== */}

      <div className="relative z-10 w-full max-w-6xl
      grid lg:grid-cols-2 gap-10 lg:gap-16 items-center">


        {/* ==========================================
            LEFT — CRYSTAL & ORBIT
        ========================================== */}

        <motion.div
          initial={{ opacity: 0, x: -40 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8 }}
          className="relative hidden lg:flex flex-col items-center
          justify-center min-h-[600px]"
        >

          {/* ORBIT AREA */}

          <div className="relative w-[420px] h-[420px]
          flex items-center justify-center">

            {/* ORBIT RINGS */}

            <div className="absolute w-[360px] h-[360px]
            rounded-full border border-cyan-300/20
            rotate-12" />

            <div className="absolute w-[300px] h-[300px]
            rounded-full border border-purple-400/30
            -rotate-12" />

            <div className="absolute w-[420px] h-[180px]
            rounded-full border border-blue-400/30
            rotate-[-25deg]" />

            <div className="absolute w-[420px] h-[180px]
            rounded-full border border-pink-400/20
            rotate-[25deg]" />


            {/* ORBIT DOTS */}

            <div className="absolute top-[45px] left-[85px]
            w-4 h-4 rounded-full bg-cyan-300
            shadow-[0_0_25px_#67e8f9]" />

            <div className="absolute bottom-[65px] right-[70px]
            w-3 h-3 rounded-full bg-pink-400
            shadow-[0_0_25px_#f472b6]" />

            <div className="absolute top-[170px] right-[15px]
            w-2 h-2 rounded-full bg-blue-400
            shadow-[0_0_20px_#60a5fa]" />


            {/* MAIN CRYSTAL */}

            <motion.div
              animate={{
                y: [0, -18, 0],
                rotate: [0, 8, 0, -8, 0],
              }}
              transition={{
                duration: 7,
                repeat: Infinity,
                ease: "easeInOut",
              }}
              className="relative w-44 h-44 z-20"
            >

              {/* CRYSTAL GLOW */}

              <div className="absolute inset-0 bg-cyan-400/30 blur-[65px] rounded-full" />

              <div className="w-full h-full rounded-2xl bg-gradient-to-br from-cyan-400 via-indigo-500 to-purple-600 flex items-center justify-center">
                <img
                  src={`${process.env.REACT_APP_API_URL || "http://localhost:5000"}/uploads/Illustration3D/Emblème F néon en verre gélifié-1.png`}
                  alt="Fluentia"
                  className="w-full h-full object-contain"
                />
              </div>

            </motion.div>


            {/* INSTAGRAM */}
            <motion.div
              animate={{
                y: [0, 12, 0],
                rotate: [0, -8, 0, 8, 0],
              }}
              transition={{
                duration: 6,
                repeat: Infinity,
                ease: "easeInOut",
              }}
              className="absolute bottom-12 left-8 z-30
              w-16 h-16 rounded-2xl
              flex items-center justify-center
              bg-pink-500/10 backdrop-blur-xl
              border border-pink-400/30
              shadow-[0_0_30px_rgba(236,72,153,0.25)]"
            >
              <svg viewBox="0 0 24 24" className="w-8 h-8">
                <defs>
                  <linearGradient id="instagramGradient" x1="0" y1="1" x2="1" y2="0">
                    <stop offset="0%" stopColor="#FBBF24" />
                    <stop offset="50%" stopColor="#F472B6" />
                    <stop offset="100%" stopColor="#A855F7" />
                  </linearGradient>
                </defs>
                <path
                  fill="url(#instagramGradient)"
                  d="M7 2h10a5 5 0 0 1 5 5v10a5 5 0 0 1-5 5H7a5 5 0 0 1-5-5V7a5 5 0 0 1 5-5Zm0 2a3 3 0 0 0-3 3v10a3 3 0 0 0 3 3h10a3 3 0 0 0 3-3V7a3 3 0 0 0-3-3H7Zm5 3a5 5 0 1 1 0 10 5 5 0 0 1 0-10Zm0 2a3 3 0 1 0 0 6 3 3 0 0 0 0-6Zm5.5-3a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3Z"
                />
              </svg>
            </motion.div>


            {/* X */}
            <motion.div
              animate={{
                y: [0, 14, 0],
                rotate: [0, -6, 0, 6, 0],
              }}
              transition={{
                duration: 5.5,
                repeat: Infinity,
                ease: "easeInOut",
              }}
              className="absolute bottom-20 right-2 z-30
              w-14 h-14 rounded-2xl
              flex items-center justify-center
              bg-white/5 backdrop-blur-xl
              border border-white/20
              shadow-[0_0_30px_rgba(255,255,255,0.12)]"
            >
              <svg viewBox="0 0 24 24" className="w-7 h-7">
                <path
                  fill="white"
                  d="M18.901 1.153h3.308l-7.227 8.26L23.5 22.846h-6.566l-5.144-6.723-5.89 6.723H.59l7.73-8.835L0 1.153h6.733l4.65 6.147 5.518-6.147ZM17.74 20.11h1.833L5.82 3.79H3.853L17.74 20.11Z"
                />
              </svg>
            </motion.div>


            {/* FLOATING ICON CARD */}

            {/* LINKEDIN */}
            <motion.div
              animate={{
                y: [0, -10, 0],
                rotate: [0, 6, 0, -6, 0],
              }}
              transition={{
                duration: 4.8,
                repeat: Infinity,
                ease: "easeInOut",
              }}
              className="absolute top-20 left-2 z-30
              w-14 h-14 rounded-2xl
              flex items-center justify-center
              bg-cyan-500/10 backdrop-blur-xl
              border border-cyan-400/30
              shadow-[0_0_30px_rgba(6,182,212,0.25)]"
            >
              <svg viewBox="0 0 24 24" className="w-7 h-7">
                <path
                  fill="#67E8F9"
                  d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.049c.476-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286ZM5.337 7.433a2.062 2.062 0 1 1 0-4.124 2.062 2.062 0 0 1 0 4.124ZM3.559 20.452h3.555V9H3.559v11.452Z"
                />
              </svg>
            </motion.div>

            {/* FACEBOOK */}
            <motion.div
              animate={{
                y: [0, -14, 0],
                rotate: [0, 5, 0, -5, 0],
              }}
              transition={{
                duration: 5,
                repeat: Infinity,
                ease: "easeInOut",
              }}
              className="absolute top-12 right-8 z-30
              w-16 h-16 rounded-2xl
              flex items-center justify-center
              bg-blue-500/10 backdrop-blur-xl
              border border-blue-400/30
              shadow-[0_0_30px_rgba(59,130,246,0.25)]"
            >
              <svg viewBox="0 0 24 24" className="w-8 h-8">
                <path
                  fill="#60A5FA"
                  d="M24 12a12 12 0 1 0-13.875 11.85v-8.38H7.08V12h3.045V9.36c0-3.007 1.79-4.668 4.532-4.668 1.312 0 2.686.234 2.686.234v2.953h-1.513c-1.49 0-1.955.925-1.955 1.875V12h3.33l-.532 3.47h-2.798v8.38A12 12 0 0 0 24 12Z"
                />
              </svg>
            </motion.div>

          </div>


          {/* BRAND */}

          <div className="text-center mt-4">

            <h2 className="text-3xl font-bold text-white mb-3">

              Beyond the ordinary.

            </h2>

            <p className="text-white/50 max-w-sm mx-auto
            leading-relaxed">

              Discover a space where connections,
              creativity and possibilities come together.

            </p>

          </div>

        </motion.div>



        {/* ==========================================
            RIGHT — LOGIN CARD
        ========================================== */}

        <motion.form
          onSubmit={handleLogin}
          initial={{ opacity: 0, y: 35 }}
          animate={{
            opacity: 1,
            y: 0,
            x: shake ? [0, -10, 10, -10, 10, 0] : 0,
          }}
          transition={{ duration: 0.45 }}
          className="relative w-full max-w-md mx-auto
          p-7 sm:p-9 rounded-[2rem]
          bg-white/[0.06] backdrop-blur-3xl
          border border-white/15
          shadow-[0_25px_80px_rgba(0,0,0,0.4)]
          text-white overflow-hidden"
        >

          {/* CARD GLOW */}

          <div className="absolute -top-24 -right-24
          w-60 h-60 bg-purple-500/20
          rounded-full blur-3xl pointer-events-none" />

          <div className="absolute bottom-0 left-0
          w-40 h-40 bg-cyan-500/10
          rounded-full blur-3xl pointer-events-none" />


          <div className="relative z-10">


            {/* MOBILE BRAND */}

            <div className="flex lg:hidden items-center
            justify-center gap-3 mb-7">

              <div className="w-12 h-12 rounded-2xl
              bg-gradient-to-br from-cyan-400 via-indigo-500 to-purple-600
              flex items-center justify-center">

                <img
                  src={`${process.env.REACT_APP_API_URL || "http://localhost:5000"}/uploads/Illustration3D/Emblème F néon en verre gélifié-1.png`}
                  alt="Fluentia"
                  className="w-full h-full object-contain"
                />

              </div>

              <div>

                <h1 className="text-2xl font-extrabold">
                  Flux
                </h1>

                <p className="text-[10px] uppercase
                tracking-[0.3em] text-white/50">
                  Connect
                </p>

              </div>

            </div>


            {/* DESKTOP/TABLETE BRAND */}
            <div className="text-center sm:hidden lg:block">

              <div className="flex items-center justify-center gap-3 mb-4">

                <div className="w-12 h-12 rounded-2xl
                bg-gradient-to-br from-cyan-400 via-indigo-500 to-purple-600
                flex items-center justify-center
                shadow-[0_0_30px_rgba(99,102,241,0.4)]">

                <img
                  src={`${process.env.REACT_APP_API_URL || "http://localhost:5000"}/uploads/Illustration3D/Emblème F néon en verre gélifié-1.png`}
                  alt="Flux"
                  className="w-full h-full object-contain"
                />

                </div>

                <div className="text-left">

                  <h1 className="text-3xl font-extrabold
                  text-white tracking-tight">
                    Flux
                  </h1>

                  <p className="text-xs tracking-[0.3em]
                  text-white/50 uppercase">
                    Connect
                  </p>

                </div>

              </div>

            </div>


            {/* SUCCESS */}

            {success && (

              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="mb-4 p-3 rounded-xl
                bg-green-500/10 border border-green-400/20
                text-green-300 text-sm text-center"
              >

                {success}

              </motion.div>

            )}


            {/* ERROR */}

            {error && (

              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="mb-4 p-3 rounded-xl
                bg-red-500/10 border border-red-400/20
                text-red-300 text-sm text-center"
              >

                {error}

              </motion.div>

            )}


            {/* ==========================================
                EMAIL
            ========================================== */}

            <div className="mb-5">

              <label className="block text-sm
              font-medium text-white/80 mb-2">

                Email

              </label>

              <div className="relative group">

                <Mail className="absolute left-4 top-1/2
                -translate-y-1/2 w-5 h-5
                text-white/40 group-focus-within:text-cyan-300
                transition-colors" />

                <input
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  type="email"
                  autoComplete="email"
                  placeholder="Enter your email"
                  className={`w-full pl-12 pr-4 py-3.5
                  rounded-2xl bg-white/[0.05]
                  border ${
                    emailError
                      ? "border-red-400/60"
                      : "border-white/10"
                  }
                  text-white placeholder-white/30
                  outline-none transition-all duration-300
                  focus:bg-white/[0.08]
                  focus:border-cyan-400/50
                  focus:ring-4 focus:ring-cyan-500/10`}
                />

              </div>

              {emailError && (

                <p className="text-red-300 text-xs mt-2">

                  {emailError}

                </p>

              )}

            </div>


            {/* ==========================================
                PASSWORD
            ========================================== */}

            <div className="mb-3">

              <label className="block text-sm
              font-medium text-white/80 mb-2">

                Password

              </label>

              <div className="relative group">

                <Lock className="absolute left-4 top-1/2
                -translate-y-1/2 w-5 h-5
                text-white/40 group-focus-within:text-purple-300
                transition-colors" />

                <input
                  name="password"
                  value={form.password}
                  onChange={handleChange}
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  placeholder="Enter your password"
                  className="w-full pl-12 pr-12 py-3.5
                  rounded-2xl bg-white/[0.05]
                  border border-white/10
                  text-white placeholder-white/30
                  outline-none transition-all duration-300
                  focus:bg-white/[0.08]
                  focus:border-purple-400/50
                  focus:ring-4 focus:ring-purple-500/10"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2
                  -translate-y-1/2 text-white/40
                  hover:text-white transition"
                >

                  {showPassword ? (
                    <EyeOff className="w-5 h-5" />
                  ) : (
                    <Eye className="w-5 h-5" />
                  )}

                </button>

              </div>

            </div>


            {/* ==========================================
                FORGOT PASSWORD
            ========================================== */}

            <div className="text-right mb-6">

              <Link
                to="/forgot-password"
                className="text-sm text-purple-200/70
                hover:text-white transition-colors"
              >

                Mot de passe oublié ?

              </Link>

            </div>


            {/* ==========================================
                LOGIN BUTTON
            ========================================== */}

            <motion.button
              type="submit"
              disabled={loading}
              whileHover={!loading ? { scale: 1.02 } : {}}
              whileTap={!loading ? { scale: 0.97 } : {}}
              className="relative w-full py-4 rounded-2xl
              overflow-hidden group
              bg-gradient-to-r
              from-blue-500 via-indigo-500 to-purple-600
              border border-white/10
              shadow-[0_8px_30px_rgba(99,102,241,0.25)]
              hover:shadow-[0_8px_35px_rgba(139,92,246,0.4)]
              transition-all duration-300
              font-semibold text-white
              disabled:opacity-50 disabled:cursor-not-allowed"
            >

              <span className="absolute inset-0
              bg-gradient-to-r from-cyan-400/20
              to-pink-400/20 opacity-0
              group-hover:opacity-100 transition" />

              <span className="relative flex items-center
              justify-center gap-2">

                {loading ? (

                  <>
                    <span className="w-5 h-5 rounded-full
                    border-2 border-white/30 border-t-white
                    animate-spin" />

                    Connexion...

                  </>

                ) : (

                  <>
                    Se connecter

                    <ArrowRight className="w-5 h-5
                    group-hover:translate-x-1 transition-transform" />

                  </>

                )}

              </span>

            </motion.button>


            {/* ==========================================
                DIVIDER
            ========================================== */}

            <div className="flex items-center gap-4 my-6">

              <div className="flex-1 h-px bg-white/10" />

              <span className="text-sm text-white/40">

                ou

              </span>

              <div className="flex-1 h-px bg-white/10" />

            </div>


            {/* ==========================================
                GOOGLE LOGIN
            ========================================== */}

            <motion.button
              type="button"
              onClick={handleGoogleLogin}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.97 }}
              className="w-full py-3.5 rounded-2xl
              bg-white text-gray-900
              hover:bg-gray-100
              border border-white/20
              transition-all duration-300
              font-semibold flex items-center
              justify-center gap-3"
            >

              <svg
                viewBox="0 0 48 48"
                className="w-5 h-5"
              >

                <path
                  fill="#FFC107"
                  d="M43.6 20.5H42V20H24v8h11.3
                  C33.7 32.7 29.2 36 24 36
                  c-6.6 0-12-5.4-12-12s5.4-12
                  12-12c3.1 0 5.9 1.2 8.1 3.2
                  l5.7-5.7C34.2 5.4 29.3 3
                  24 3 12.4 3 3 12.4 3 24s9.4
                  21 21 21 21-9.4 21-21c0-1.2
                  -.1-2.3-.4-3.5z"
                />

                <path
                  fill="#FF3D00"
                  d="M6.3 14.7l6.6 4.8C14.7
                  15.1 18.9 12 24 12c3.1 0
                  5.9 1.2 8.1 3.2l5.7-5.7
                  C34.2 5.4 29.3 3 24 3
                  16 3 9.1 7.5 6.3 14.7z"
                />

                <path
                  fill="#4CAF50"
                  d="M24 45c5.2 0 10-2 13.6-5.4
                  l-6.3-5.3C29.2 36 26.7 36
                  24 36c-5.2 0-9.7-3.3-11.3-8
                  l-6.6 5C9 40.8 16 45 24 45z"
                />

                <path
                  fill="#1976D2"
                  d="M43.6 20.5H42V20H24v8h11.3
                  c-.8 2.5-2.5 4.6-4.7 6.3
                  l6.3 5.3C41.2 35.8
                  45 30.4 45 24c0-1.2-.1-2.3-.4-3.5z"
                />

              </svg>

              Continuer avec Google

            </motion.button>


            {/* ==========================================
                REGISTER
            ========================================== */}

            <p className="text-center mt-6 text-sm
            text-white/50">

              Pas encore inscrit ?

              <Link
                to="/register"
                className="ml-1 font-semibold
                text-white hover:text-cyan-300
                transition-colors"
              >

                Créer un compte

              </Link>

            </p>

          </div>

        </motion.form>

      </div>

    </div>
  );
}

export default Login;