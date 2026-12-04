
import React, { useState, useEffect } from "react";
import axios from "axios";
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  User,
  ArrowRight,
} from "lucide-react";
import { useNavigate, Link } from "react-router-dom";
import { motion } from "framer-motion";
import Preloader from "../components/Preloader";

function Register() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    gender: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [emailError, setEmailError] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);
  const [showLoader, setShowLoader] = useState(false);
  const [shake, setShake] = useState(false);

  const [fieldErrors, setFieldErrors] = useState({
    name: "",
    email: "",
    password: "",
    gender: "",
  });

  const validateEmail = (email) => /\S+@\S+\.\S+/.test(email);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));

    setFieldErrors((prev) => ({
      ...prev,
      [name]: "",
    }));

    if (name === "email") {
      if (value && !validateEmail(value)) {
        setEmailError("Email invalide");
      } else {
        setEmailError("");
      }
    }
  };

  const LOADER_DELAY = 800;
  const LOADER_DURATION = 4000;

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    // REQUIRED VALIDATION
    if (!form.name || !form.email || !form.password) {
      setFieldErrors({
        name: !form.name ? "Nom requis" : "",
        email: !form.email ? "Email requis" : "",
        password: !form.password ? "Mot de passe requis" : "",
        gender: "",
      });

      setError("Tous les champs sont obligatoires !");
      setShake(true);
      setTimeout(() => setShake(false), 500);
      return;
    }

    if (!form.gender) {
      setFieldErrors((prev) => ({
        ...prev,
        gender: "Genre requis",
      }));

      setShake(true);
      setTimeout(() => setShake(false), 500);
      return;
    }

    if (!validateEmail(form.email)) {
      setEmailError("Email invalide");
      setError("Veuillez corriger l'email");

      setShake(true);
      setTimeout(() => setShake(false), 500);
      return;
    }

    setLoading(true);

    try {
      const res = await axios.post(
        "http://localhost:5000/api/auth/register",
        form
      );

      setSuccess("Compte créé avec succès");

      setTimeout(() => {
        setShowLoader(true);

        setTimeout(() => {
          navigate("/login");
        }, LOADER_DURATION);
      }, LOADER_DELAY);

    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Erreur lors de l'inscription"
      );

      setShake(true);
      setTimeout(() => setShake(false), 500);

    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    document.title = "Flux";
  }, []);

  return (
    <div className="relative min-h-screen flex items-center justify-center
    overflow-hidden bg-[#07091f] px-4 py-10">

      {showLoader && <Preloader text="INSCRIPTION..." />}

      {/* ==========================================
          BACKGROUND
      ========================================== */}

      <div className="fixed inset-0 -z-10 overflow-hidden">

        {/* BASE */}

        <div className="absolute inset-0 bg-gradient-to-br
        from-[#080B2B] via-[#151044] to-[#08051E]" />

        {/* GLOW */}

        <div className="absolute -top-40 -left-40
        w-[500px] h-[500px]
        bg-blue-600/20 rounded-full blur-[130px]" />

        <div className="absolute bottom-0 right-0
        w-[600px] h-[600px]
        bg-purple-600/25 rounded-full blur-[150px]" />

        <div className="absolute top-1/3 right-1/3
        w-[400px] h-[400px]
        bg-cyan-500/10 rounded-full blur-[120px]" />

        {/* STARS */}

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
          className="relative hidden lg:flex flex-col
          items-center justify-center min-h-[600px]"
        >

          {/* ORBIT AREA */}

          <div className="relative w-[420px] h-[420px]
          flex items-center justify-center">

            {/* ORBIT RINGS */}

            <div className="absolute w-[360px] h-[360px]
            rounded-full border border-cyan-300/20 rotate-12" />

            <div className="absolute w-[300px] h-[300px]
            rounded-full border border-purple-400/30 -rotate-12" />

            <div className="absolute w-[420px] h-[180px]
            rounded-full border border-blue-400/30 rotate-[-25deg]" />

            <div className="absolute w-[420px] h-[180px]
            rounded-full border border-pink-400/20 rotate-[25deg]" />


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

              <div className="absolute inset-0
              bg-cyan-400/30 blur-[65px] rounded-full" />

              {/* FLUX EMBLEM */}

              <div className="relative w-full h-full
              rounded-2xl
              bg-gradient-to-br from-cyan-400
              via-indigo-500 to-purple-600
              flex items-center justify-center
              shadow-[0_0_50px_rgba(99,102,241,0.25)]">

                <img
                  src={`${process.env.REACT_APP_API_URL || "http://localhost:5000"}/uploads/Illustration3D/Emblème F néon en verre gélifié-1.png`}
                  alt="Flux"
                  className="w-full h-full object-contain"
                />

              </div>

            </motion.div>


            {/* ==========================================
                FLOATING SOCIAL NETWORK ICONS
            ========================================== */}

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
                  <linearGradient
                    id="instagramGradientRegister"
                    x1="0"
                    y1="1"
                    x2="1"
                    y2="0"
                  >
                    <stop offset="0%" stopColor="#FBBF24" />
                    <stop offset="50%" stopColor="#F472B6" />
                    <stop offset="100%" stopColor="#A855F7" />
                  </linearGradient>
                </defs>

                <path
                  fill="url(#instagramGradientRegister)"
                  d="M7 2h10a5 5 0 0 1 5 5v10a5 5 0 0 1-5 5H7a5 5 0 0 1-5-5V7a5 5 0 0 1 5-5Zm0 2a3 3 0 0 0-3 3v10a3 3 0 0 0 3 3h10a3 3 0 0 0 3-3V7a3 3 0 0 0-3-3H7Zm5 3a5 5 0 1 1 0 10 5 5 0 0 1 0-10Zm0 2a3 3 0 1 0 0 6 3 3 0 0 0 0-6Zm5.5-3a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3Z"
                />

              </svg>

            </motion.div>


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

          </div>


          {/* BRAND */}

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4, duration: 0.7 }}
            className="text-center mt-4"
          >

            <h2 className="text-3xl font-bold
            text-white mb-3">

              Beyond the ordinary.

            </h2>

            <p className="text-white/50 max-w-sm mx-auto
            leading-relaxed">

              Discover a space where connections,
              creativity and possibilities come together.

            </p>

          </motion.div>

        </motion.div>


        {/* ==========================================
            RIGHT — REGISTER CARD
        ========================================== */}

        <motion.form
          onSubmit={handleSubmit}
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
              bg-gradient-to-br from-cyan-400
              via-indigo-500 to-purple-600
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


            {/* DESKTOP BRAND */}

            <div className="text-center mt-4
            sm:hidden lg:block mb-7">

              <div className="flex items-center
              justify-center gap-3 mb-4">

                <div className="w-12 h-12 rounded-2xl
                bg-gradient-to-br from-cyan-400
                via-indigo-500 to-purple-600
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

              <h2 className="text-2xl font-bold
              tracking-tight">

                Create your account

              </h2>

              <p className="text-white/40 text-sm mt-2">

                Start your journey with Flux.

              </p>

            </div>


            {/* MOBILE TITLE */}

            <div className="lg:hidden text-center mb-7">

              <h2 className="text-2xl font-bold
              tracking-tight">

                Create your account

              </h2>

              <p className="text-white/40 text-sm mt-2">

                Start your journey with Flux.

              </p>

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
                NAME
            ========================================== */}

            <div className="mb-5">

              <label className="block text-sm
              font-medium text-white/80 mb-2">

                Pseudo

              </label>

              <div className="relative group">

                <User className="absolute left-4 top-1/2
                -translate-y-1/2 w-5 h-5
                text-white/40 group-focus-within:text-cyan-300
                transition-colors" />

                <input
                  type="text"
                  name="name"
                  autoComplete="username"
                  placeholder="Enter your username"
                  value={form.name}
                  onChange={handleChange}
                  className={`w-full pl-12 pr-4 py-3.5
                  rounded-2xl bg-white/[0.05]
                  border ${
                    fieldErrors.name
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

              {fieldErrors.name && (
                <p className="text-red-300 text-xs mt-2">
                  {fieldErrors.name}
                </p>
              )}

            </div>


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
                  type="email"
                  name="email"
                  autoComplete="email"
                  placeholder="Enter your email"
                  value={form.email}
                  onChange={handleChange}
                  className={`w-full pl-12 pr-4 py-3.5
                  rounded-2xl bg-white/[0.05]
                  border ${
                    fieldErrors.email || emailError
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

              {fieldErrors.email && (
                <p className="text-red-300 text-xs mt-2">
                  {fieldErrors.email}
                </p>
              )}

              {emailError && (
                <p className="text-red-300 text-xs mt-2">
                  {emailError}
                </p>
              )}

            </div>


            {/* ==========================================
                PASSWORD
            ========================================== */}

            <div className="mb-5">

              <label className="block text-sm
              font-medium text-white/80 mb-2">

                Mot de passe

              </label>

              <div className="relative group">

                <Lock className="absolute left-4 top-1/2
                -translate-y-1/2 w-5 h-5
                text-white/40 group-focus-within:text-purple-300
                transition-colors" />

                <input
                  type={showPassword ? "text" : "password"}
                  name="password"
                  autoComplete="new-password"
                  placeholder="Enter your password"
                  value={form.password}
                  onChange={handleChange}
                  className={`w-full pl-12 pr-12 py-3.5
                  rounded-2xl bg-white/[0.05]
                  border ${
                    fieldErrors.password
                      ? "border-red-400/60"
                      : "border-white/10"
                  }
                  text-white placeholder-white/30
                  outline-none transition-all duration-300
                  focus:bg-white/[0.08]
                  focus:border-purple-400/50
                  focus:ring-4 focus:ring-purple-500/10`}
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

              {fieldErrors.password && (
                <p className="text-red-300 text-xs mt-2">
                  {fieldErrors.password}
                </p>
              )}

            </div>


            {/* ==========================================
                GENDER
            ========================================== */}

            <div className="mb-5">

              <label className="block text-sm
              font-medium text-white/80 mb-2">

                Genre

              </label>

              <div className="relative">

                <select
                  name="gender"
                  value={form.gender}
                  onChange={handleChange}
                  className={`w-full px-4 py-3.5
                  rounded-2xl bg-[#151044]/80
                  border ${
                    fieldErrors.gender
                      ? "border-red-400/60"
                      : "border-white/10"
                  }
                  text-white outline-none
                  transition-all duration-300
                  focus:border-purple-400/50
                  focus:ring-4 focus:ring-purple-500/10`}
                >

                  <option value="" className="bg-[#151044]">
                    Choisir le genre
                  </option>

                  <option value="male" className="bg-[#151044]">
                    Homme
                  </option>

                  <option value="female" className="bg-[#151044]">
                    Femme
                  </option>

                  <option value="other" className="bg-[#151044]">
                    Autre
                  </option>

                </select>

              </div>

              {fieldErrors.gender && (
                <p className="text-red-300 text-xs mt-2">
                  {fieldErrors.gender}
                </p>
              )}

            </div>


            {/* ==========================================
                REGISTER BUTTON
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

                    Création...

                  </>

                ) : (

                  <>
                    S'inscrire

                    <ArrowRight className="w-5 h-5
                    group-hover:translate-x-1
                    transition-transform" />
                  </>

                )}

              </span>

            </motion.button>


            {/* ==========================================
                LOGIN LINK
            ========================================== */}

            <p className="text-center mt-6 text-sm
            text-white/50">

              Déjà un compte ?

              <Link
                to="/login"
                className="ml-1 font-semibold
                text-white hover:text-cyan-300
                transition-colors"
              >

                Se connecter

              </Link>

            </p>

          </div>

        </motion.form>

      </div>

    </div>
  );
}

export default Register;
