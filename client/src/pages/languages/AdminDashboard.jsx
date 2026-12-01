// client/src/pages/AdminDashboard.jsx
import React, { useEffect, useState } from "react";
import { Navigate, useNavigate, useLocation, } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import axios from "axios";
import { LayoutDashboard, Users, Languages, GraduationCap, MessageSquare, Search, BookOpen, ClipboardList, Sparkles, Headphones, Mic2, MessageCircle, BarChart3, Menu, X, ChevronLeft, ChevronRight, Settings, Save, Upload, Trash2, Eye, Volume2, Play, CheckCircle2, CircleAlert, AlertCircle, UserPlus, UserCheck, UserX, ShieldCheck, Mail, MoreVertical, Filter, ChevronDown, SlidersHorizontal, Pencil,
  LockKeyhole, KeyRound, EyeOff, Smartphone, ArrowRight, LogOut,
} from "lucide-react";


  const getAdminErrorMessage = (error) => {
    if (!navigator.onLine || error.code === "FLUENTIA_OFFLINE") {
      return "Connexion Internet indisponible. Veuillez vérifier votre connexion.";
    }

    if (error.response?.status === 401) {
      return "Votre session administrateur a expiré. Veuillez vous reconnecter.";
    }

    if (error.response?.status === 403) {
      return "Vous n'avez pas l'autorisation d'effectuer cette action.";
    }

    if (error.response?.status === 404) {
      return "La ressource demandée est introuvable.";
    }

    if (error.response?.status === 429) {
      return "Trop de requêtes. Veuillez patienter avant de réessayer.";
    }

    if (error.response?.status >= 500) {
      return "Le serveur Fluentia rencontre un problème. Veuillez réessayer.";
    }

    if (error.code === "ECONNABORTED") {
      return "La requête a expiré. Veuillez réessayer.";
    }

    if (!error.response) {
      return "Impossible de contacter le serveur Fluentia.";
    }

    return (
      error.response?.data?.message ||
      error.message ||
      "Une erreur inattendue est survenue."
    );
  };

  // ==========================================
  // FLUENTIA ADMIN AUTHENTICATION
  // ==========================================

  axios.interceptors.request.use(
    (config) => {
      if (!navigator.onLine) {
        const offlineError = new Error(
          "Connexion Internet indisponible. Cette action nécessite une connexion."
        );

        offlineError.code = "FLUENTIA_OFFLINE";
        return Promise.reject(offlineError);
      }

      const adminToken = sessionStorage.getItem(
        "fluentiaAdminToken"
      );

      const userToken = localStorage.getItem(
        "fluentiaToken"
      );

      if (config.url?.includes("/api/fluentia")) {
        config.headers = config.headers || {};

        const token = adminToken || userToken;

        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
      }

      return config;
    },
    (error) => Promise.reject(error)
  );

  function AdminNotification({ notification, onClose }) {
    if (!notification) return null;

    const styles = {
      success: "border-emerald-400/30 bg-emerald-500/10 text-emerald-300",
      error: "border-red-400/30 bg-red-500/10 text-red-300",
      warning: "border-orange-400/30 bg-orange-500/10 text-orange-300",
      info: "border-cyan-400/30 bg-cyan-500/10 text-cyan-300",
    };

    const icons = {
      success: "✓",
      error: "✕",
      warning: "!",
      info: "i",
    };

    return (
      <div className="fixed top-5 right-5 z-[10000] w-[calc(100%-2rem)] max-w-md">
        <div
          className={`flex items-start gap-3 rounded-2xl border backdrop-blur-xl shadow-2xl p-4 ${
            styles[notification.type] || styles.info
          }`}
        >
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/5 font-bold">
            {icons[notification.type] || icons.info}
          </div>

          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold">
              {notification.title}
            </p>

            <p className="text-sm opacity-90 mt-1">
              {notification.message}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close notification"
            className="opacity-70 hover:opacity-100 text-lg"
          >
            ×
          </button>
        </div>
      </div>
    );
  }

  const navigation = [
    {
      id: "dashboard",
      label: "Dashboard",
      icon: LayoutDashboard,
    },
    {
      id: "users",
      label: "Users",
      icon: Users,
    },
    {
      id: "lessons",
      label: "Lessons",
      icon: BookOpen,
      children: [
        {
          id: "vocabulary",
          label: "Vocabulary",
          icon: ClipboardList,
        },
        {
          id: "grammar",
          label: "Grammar",
          icon: Sparkles,
        },
        {
          id: "listening",
          label: "Listening",
          icon: Headphones,
        },
        {
          id: "speaking",
          label: "Speaking",
          icon: Mic2,
        },
        {
          id: "reading",
          label: "Reading",
          icon: MessageCircle,
        },
      ],
    },
    {
      id: "exercises",
      label: "Exercises",
      icon: BarChart3,
      children: [
        {
          id: "exercise-vocabulary",
          label: "Vocabulary",
          icon: ClipboardList,
        },
        {
          id: "exercise-grammar",
          label: "Grammar",
          icon: Sparkles,
        },
        {
          id: "exercise-listening",
          label: "Listening",
          icon: Headphones,
        },
        {
          id: "exercise-speaking",
          label: "Speaking",
          icon: Mic2,
        },
      ],
    },
  ];


    // =====================================================
    // LANGUAGES
    // =====================================================

    // const languages = [
    //   {
    //     id: 1,
    //     name: "English",
    //     code: "en",
    //   },
    //   {
    //     id: 2,
    //     name: "French",
    //     code: "fr",
    //   },
    //   {
    //     id: 3,
    //     name: "Spanish",
    //     code: "es",
    //   },
    //   {
    //     id: 4,
    //     name: "Chinese",
    //     code: "zh",
    //   },
    // ];


    // =====================================================
    // LEVELS
    // =====================================================

    // const levels = [
    //   "A1",
    //   "A2",
    //   "B1",
    //   "B2",
    //   "C1",
    //   "C2",
    //   "HSK 1",
    //   "HSK 2",
    //   "HSK 3",
    //   "HSK 4",
    //   "HSK 5",
    //   "HSK 6",
    // ];

  const FLUENTIA_LANGUAGES = [
    {
      id: "english",
      name: "English",
      code: "en",
    },
    {
      id: "french",
      name: "French",
      code: "fr",
    },
    {
      id: "spanish",
      name: "Spanish",
      code: "es",
    },
    {
      id: "chinese",
      name: "Chinese",
      code: "zh",
    },
  ];

  const FLUENTIA_LEVELS = {
    english: [
      { id: "A1", code: "A1", name: "Beginner" },
      { id: "A2", code: "A2", name: "Elementary" },
      { id: "B1", code: "B1", name: "Intermediate" },
      { id: "B2", code: "B2", name: "Upper intermediate" },
      { id: "C1", code: "C1", name: "Advanced" },
      { id: "C2", code: "C2", name: "Proficient" },
    ],

    french: [
      { id: "A1", code: "A1", name: "Beginner" },
      { id: "A2", code: "A2", name: "Elementary" },
      { id: "B1", code: "B1", name: "Intermediate" },
      { id: "B2", code: "B2", name: "Upper intermediate" },
      { id: "C1", code: "C1", name: "Advanced" },
      { id: "C2", code: "C2", name: "Proficient" },
    ],

    spanish: [
      { id: "A1", code: "A1", name: "Beginner" },
      { id: "A2", code: "A2", name: "Elementary" },
      { id: "B1", code: "B1", name: "Intermediate" },
      { id: "B2", code: "B2", name: "Upper intermediate" },
      { id: "C1", code: "C1", name: "Advanced" },
      { id: "C2", code: "C2", name: "Proficient" },
    ],

    chinese: [
      { id: "HSK1", code: "HSK1", name: "Beginner" },
      { id: "HSK2", code: "HSK2", name: "Elementary" },
      { id: "HSK3", code: "HSK3", name: "Intermediate" },
      { id: "HSK4", code: "HSK4", name: "Upper intermediate" },
      { id: "HSK5", code: "HSK5", name: "Advanced" },
      { id: "HSK6", code: "HSK6", name: "Proficient" },
    ],
  };

  // =====================================================
  // USER MANAGEMENT
  // =====================================================

  function UserManagement({ totalUsers = 0 }) {
    const [search, setSearch] = useState("");
    const [levelFilter, setLevelFilter] = useState("All");
    const [languageFilter, setLanguageFilter] = useState("All");

    const [users, setUsers] = useState([]);
    const [selectedUser, setSelectedUser] = useState(null);
    // ==========================================
    // FLUENTIA SECURE USER LINK
    // ==========================================
    const [secureLink, setSecureLink] = useState("");
    const [secureLinkLoading, setSecureLinkLoading] = useState(false);

    const [showFilters, setShowFilters] = useState(false);

    const [loading, setLoading] = useState(true);
    const [actionLoading, setActionLoading] = useState(false);
    const [error, setError] = useState("");

    const USERS_API =
      "http://localhost:5000/api/fluentia/admin/users";

    // =====================================================
    // NORMALIZE USER
    // =====================================================

    const normalizeUser = (user) => {
      const firstName =
        user.first_name ||
        user.firstName ||
        "";

      const lastName =
        user.last_name ||
        user.lastName ||
        "";

      const fullName =
        user.name ||
        user.full_name ||
        user.fullName ||
        `${firstName} ${lastName}`.trim() ||
        user.username ||
        user.email ||
        "Unknown User";

      const email =
        user.email ||
        user.email_address ||
        "";

      let role =
        user.role ||
        user.user_role ||
        "Student";

      const statusRaw =
        user.status ||
        user.account_status ||
        (user.is_active === false
          ? "Suspended"
          : "Active");

      const language =
        user.language ||
        user.language_name ||
        user.target_language ||
        "English";

      const level =
        user.level ||
        user.level_code ||
        user.current_level ||
        "A1";

      const progressValue = Number(
        user.progress ??
          user.progress_percentage ??
          user.learning_progress ??
          0
      );

      const lessonsValue = Number(
        user.lessons ??
          user.completed_lessons ??
          user.lesson_count ??
          0
      );

      const exercisesValue = Number(
        user.exercises ??
          user.completed_exercises ??
          user.exercise_count ??
          0
      );

      const lastActive =
        user.lastActive ||
        user.last_active ||
        user.last_login ||
        user.updated_at ||
        "Never";

      const avatar =
        user.avatar ||
        `${fullName
          .split(" ")
          .filter(Boolean)
          .slice(0, 2)
          .map((part) => part[0])
          .join("")}`
          .toUpperCase();

      if (
        role.toLowerCase() === "user"
      ) {
        role = "Student";
      }

      let status = String(statusRaw);

      if (
        status.toLowerCase() === "active"
      ) {
        status = "Active";
      } else if (
        status.toLowerCase() === "pending"
      ) {
        status = "Pending";
      } else if (
        status.toLowerCase() === "suspended" ||
        status.toLowerCase() === "inactive" ||
        status.toLowerCase() === "disabled"
      ) {
        status = "Suspended";
      }

      return {
        ...user,

        id:
          user.id ??
          user.user_id,

        name: fullName,
        email,
        role,
        language,
        level,
        status,

        progress: Math.min(
          100,
          Math.max(
            0,
            progressValue
          )
        ),

        lessons:
          lessonsValue,

        exercises:
          exercisesValue,

        lastActive,

        avatar:
          avatar || "U",
      };
    };

    // =====================================================
    // FETCH USERS
    // =====================================================

    const fetchUsers = async () => {
      try {
        setLoading(true);
        setError("");

        const response =
          await axios.get(
            USERS_API
          );

        if (
          !response.data?.success
        ) {
          throw new Error(
            response.data?.message ||
              "Unable to load users."
          );
        }

        const apiUsers =
          response.data.users ||
          response.data.data ||
          [];

        setUsers(
          Array.isArray(apiUsers)
            ? apiUsers.map(
                normalizeUser
              )
            : []
        );
      } catch (error) {
        console.error(
          "❌ Error loading users:",
          error
        );

        setError(
          error.response?.data
            ?.message ||
            error.message ||
            "Unable to load users."
        );

        setUsers([]);
      } finally {
        setLoading(false);
      }
    };

    // =====================================================
    // LOAD USERS
    // =====================================================

    useEffect(() => {
      fetchUsers();
    }, []);

    // ==========================================
    // GENERATE SECURE LINK FOR SELECTED USER
    // ==========================================

    useEffect(() => {
      let isMounted = true;

      const generateUserSecureLink = async () => {
        if (!selectedUser?.id) {
          setSecureLink("");
          setSecureLinkLoading(false);
          return;
        }

        setSecureLink("");
        setSecureLinkLoading(true);

        try {
          if (!navigator.onLine) {
            throw new Error(
              "Connexion Internet indisponible. Impossible de générer le lien."
            );
          }

          const response = await axios.post(
            `${USERS_API}/${selectedUser.id}/secure-link`
          );

          if (
            !response.data?.success ||
            !response.data?.secureLink
          ) {
            throw new Error(
              response.data?.message ||
              "Impossible de générer le lien sécurisé."
            );
          }

          if (isMounted) {
            setSecureLink(response.data.secureLink);
          }

        } catch (error) {
          console.error(
            "[Fluentia Admin] Secure link error:",
            error
          );

          if (isMounted) {
            setSecureLink("");

            setError(
              error.response?.data?.message ||
              error.message ||
              "Une erreur est survenue lors de la génération du lien."
            );
          }

        } finally {
          if (isMounted) {
            setSecureLinkLoading(false);
          }
        }
      };

      generateUserSecureLink();

      return () => {
        isMounted = false;
      };

    }, [selectedUser?.id]);

    // =====================================================
    // FILTERED USERS
    // =====================================================

    const filteredUsers =
      users.filter((user) => {
        const searchValue =
          search
            .trim()
            .toLowerCase();

        const userName =
          String(
            user.name || ""
          ).toLowerCase();

        const userEmail =
          String(
            user.email || ""
          ).toLowerCase();

        const matchesSearch =
          !searchValue ||
          userName.includes(
            searchValue
          ) ||
          userEmail.includes(
            searchValue
          );

        const matchesLevel =
          levelFilter === "All" ||
          user.level === levelFilter;

        const matchesLanguage =
          languageFilter ===
            "All" ||
          user.language ===
            languageFilter;

        return (
          matchesSearch &&
          matchesLevel &&
          matchesLanguage
        );
      });

    // =====================================================
    // STATUS CONFIG
    // =====================================================

    const getStatusConfig =
      (status) => {
        switch (status) {
          case "Active":
            return {
              className:
                "border-emerald-400/20 bg-emerald-500/10 text-emerald-300",
              dot:
                "bg-emerald-400",
            };

          case "Pending":
            return {
              className:
                "border-amber-400/20 bg-amber-500/10 text-amber-300",
              dot:
                "bg-amber-400",
            };

          case "Suspended":
            return {
              className:
                "border-red-400/20 bg-red-500/10 text-red-300",
              dot:
                "bg-red-400",
            };

          default:
            return {
              className:
                "border-slate-400/20 bg-slate-500/10 text-slate-300",
              dot:
                "bg-slate-400",
            };
        }
      };

    // =====================================================
    // RESET FILTERS
    // =====================================================

    const resetFilters = () => {
      setSearch("");
      setLevelFilter("All");
      setLanguageFilter("All");
    };

    // =====================================================
    // UPDATE USER STATUS
    // =====================================================

    const handleStatusChange =
      async (
        user,
        newStatus
      ) => {
        if (!user?.id) {
          setError(
            "User ID is missing."
          );
          return;
        }

        try {
          setActionLoading(true);
          setError("");

          const response =
            await axios.patch(
              `${USERS_API}/${user.id}/status`,
              {
                status:
                  newStatus,
              }
            );

          if (
            !response.data?.success
          ) {
            throw new Error(
              response.data?.message ||
                "Unable to update user status."
            );
          }

          setUsers(
            (currentUsers) =>
              currentUsers.map(
                (item) =>
                  item.id === user.id
                    ? {
                        ...item,
                        status:
                          newStatus,
                      }
                    : item
              )
          );

          setSelectedUser(
            (currentUser) =>
              currentUser &&
              currentUser.id ===
                user.id
                ? {
                    ...currentUser,
                    status:
                      newStatus,
                  }
                : currentUser
          );
        } catch (error) {
          console.error(
            "❌ Error updating user status:",
            error
          );

          setError(
            error.response?.data
              ?.message ||
              error.message ||
              "Unable to update user status."
          );
        } finally {
          setActionLoading(false);
        }
      };

    // =====================================================
    // DELETE USER
    // =====================================================

    const handleDeleteUser =
      async (user) => {
        if (!user?.id) {
          setError(
            "User ID is missing."
          );
          return;
        }

        const confirmed =
          window.confirm(
            `Are you sure you want to delete ${user.name}?`
          );

        if (!confirmed) {
          return;
        }

        try {
          setActionLoading(true);
          setError("");

          const response =
            await axios.delete(
              `${USERS_API}/${user.id}`
            );

          if (
            !response.data?.success
          ) {
            throw new Error(
              response.data?.message ||
                "Unable to delete user."
            );
          }

          setUsers(
            (currentUsers) =>
              currentUsers.filter(
                (item) =>
                  item.id !== user.id
              )
          );

          setSelectedUser(null);
        } catch (error) {
          console.error(
            "❌ Error deleting user:",
            error
          );

          setError(
            error.response?.data
              ?.message ||
              error.message ||
              "Unable to delete user."
          );
        } finally {
          setActionLoading(false);
        }
      };

    // =====================================================
    // USER ACTION MENU
    // =====================================================

    const handleUserAction =
      async (
        action,
        user
      ) => {
        if (!user) {
          return;
        }

        switch (action) {
          case "activate":
            await handleStatusChange(
              user,
              "Active"
            );
            break;

          case "suspend":
            await handleStatusChange(
              user,
              "Suspended"
            );
            break;

          case "delete":
            await handleDeleteUser(
              user
            );
            break;

          default:
            break;
        }
      };

    // =====================================================
    // RENDER
    // =====================================================

    return (
      <div className="space-y-7">

        {/* =================================================
            HEADER
        ================================================= */}

        <div
          className="
            flex
            flex-col
            xl:flex-row
            xl:items-end
            xl:justify-between
            gap-5
          "
        >

          <div>

            <div
              className="
                inline-flex
                items-center
                gap-2
                px-3
                py-1.5
                rounded-full
                border
                border-blue-400/20
                bg-blue-500/10
                text-blue-300
                text-xs
                font-semibold
                uppercase
                tracking-widest
              "
            >
              <Users size={13} />
              User Management
            </div>

            <h2
              className="
                mt-4
                text-3xl
                font-bold
                text-white
              "
            >
              Manage Users
            </h2>

            <p
              className="
                mt-2
                text-sm
                text-slate-400
              "
            >
              Manage Fluentia learners,
              accounts and learning
              activity.
            </p>

          </div>

        </div>

        {/* =================================================
            ERROR
        ================================================= */}

        {error && (
          <div className="flex items-center gap-3 rounded-2xl border border-red-400/20 bg-red-500/10 px-4 py-3 text-sm text-red-300">

            <AlertCircle
              size={17}
            />

            <span className="flex-1">
              {error}
            </span>

            <button
              type="button"
              onClick={() =>
                setError("")
              }
              className="
                text-red-300
                hover:text-white
              "
            >
              <X size={16} />
            </button>

          </div>
        )}

        {/* =================================================
            USERS TABLE
        ================================================= */}

        <div className="overflow-hidden rounded-3xl border border-white/10 bg-white/[0.035]">

          {/* TOTAL USERS */}

          <div className="px-6 py-5 border-b border-white/10 flex items-center justify-between">

            <div>

              <p className="text-xs text-slate-500 uppercase tracking-wider">
                Total Users
              </p>

              <p className="mt-1 text-3xl font-bold text-white">
                {totalUsers || users.length}
              </p>

            </div>

            <div className="w-11 h-11 rounded-2xl bg-blue-500/15 text-blue-400 flex items-center justify-center">
              <Users size={20} />
            </div>

          </div>

          {/* TOOLBAR */}

          <div
            className="
              p-5
              border-b
              border-white/10
            "
          >

            <div
              className="
                flex
                flex-col
                xl:flex-row
                gap-3
              "
            >

              {/* SEARCH */}

              <div
                className="
                  relative
                  flex-1
                "
              >

                <Search
                  size={17}
                  className="
                    absolute
                    left-4
                    top-1/2
                    -translate-y-1/2
                    text-slate-500
                  "
                />

                <input
                  type="text"
                  value={search}
                  onChange={(event) =>
                    setSearch(
                      event.target.value
                    )
                  }
                  placeholder="Search by name or email..."
                  className="
                    w-full
                    h-11
                    pl-11
                    pr-4
                    rounded-xl
                    border
                    border-white/10
                    bg-black/20
                    text-sm
                    text-white
                    placeholder:text-slate-600
                    outline-none
                    focus:border-blue-400/40
                  "
                />

              </div>

              {/* FILTER BUTTON */}

              <button
                type="button"
                onClick={() =>
                  setShowFilters(
                    (value) =>
                      !value
                  )
                }
                className="
                  h-11
                  px-4
                  rounded-xl
                  border
                  border-white/10
                  bg-white/[0.03]
                  hover:bg-white/[0.07]
                  text-sm
                  text-slate-300
                  flex
                  items-center
                  justify-center
                  gap-2
                "
              >
                <SlidersHorizontal
                  size={16}
                />
                Filters
              </button>

            </div>

            {/* FILTERS */}

            {showFilters && (
              <div
                className="
                  grid
                  grid-cols-1
                  md:grid-cols-3
                  gap-3
                  mt-4
                "
              >

                <select
                  value={levelFilter}
                  onChange={(event) =>
                    setLevelFilter(
                      event.target.value
                    )
                  }
                  className="
                    h-11
                    px-3
                    rounded-xl
                    border
                    border-white/10
                    bg-slate-950
                    text-sm
                    text-white
                    outline-none
                  "
                >

                  <option value="All">
                    All Levels
                  </option>

                  <option value="A1">
                    A1
                  </option>

                  <option value="A2">
                    A2
                  </option>

                  <option value="B1">
                    B1
                  </option>

                  <option value="B2">
                    B2
                  </option>

                  <option value="C1">
                    C1
                  </option>

                  <option value="C2">
                    C2
                  </option>

                  <option value="HSK1">
                    HSK1
                  </option>

                  <option value="HSK2">
                    HSK2
                  </option>

                  <option value="HSK3">
                    HSK3
                  </option>

                  <option value="HSK4">
                    HSK4
                  </option>

                  <option value="HSK5">
                    HSK5
                  </option>

                  <option value="HSK6">
                    HSK6
                  </option>

                </select>

                <select
                  value={
                    languageFilter
                  }
                  onChange={(event) =>
                    setLanguageFilter(
                      event.target.value
                    )
                  }
                  className="
                    h-11
                    px-3
                    rounded-xl
                    border
                    border-white/10
                    bg-slate-950
                    text-sm
                    text-white
                    outline-none
                  "
                >

                  <option value="All">
                    All Languages
                  </option>

                  <option value="English">
                    English
                  </option>

                  <option value="French">
                    French
                  </option>

                  <option value="Spanish">
                    Spanish
                  </option>

                  <option value="Chinese">
                    Chinese
                  </option>

                </select>

                <button
                  type="button"
                  onClick={
                    resetFilters
                  }
                  className="
                    md:col-span-3
                    text-left
                    text-xs
                    text-slate-500
                    hover:text-blue-300
                  "
                >
                  Reset filters
                </button>

              </div>
            )}

          </div>

          {/* TABLE */}

          <div className="overflow-x-auto">

            <table
              className="
                w-full
                min-w-[900px]
              "
            >

              <thead>

              <tr
                className="
                  border-b
                  border-white/10
                "
              >

                {/* USER */}

                <th
                  className="
                    px-6
                    py-4
                    text-left
                    text-xs
                    uppercase
                    tracking-wider
                    text-slate-500
                  "
                >
                  User
                </th>

                {/* LANGUAGE */}

                <th
                  className="
                    px-4
                    py-4
                    text-left
                    text-xs
                    uppercase
                    tracking-wider
                    text-slate-500
                  "
                >
                  Language
                </th>

                {/* LEVEL */}

                <th
                  className="
                    px-4
                    py-4
                    text-left
                    text-xs
                    uppercase
                    tracking-wider
                    text-slate-500
                  "
                >
                  Level
                </th>

                {/* ACTIONS */}

                <th
                  className="
                    px-6
                    py-4
                    text-right
                    text-xs
                    uppercase
                    tracking-wider
                    text-slate-500
                  "
                >
                  Actions
                </th>

              </tr>

              </thead>

              <tbody>

                {loading ? (

                  <tr>

                    <td
                      colSpan="5"
                      className="
                        px-6
                        py-16
                        text-center
                        text-sm
                        text-slate-500
                      "
                    >
                      Loading users...
                    </td>

                  </tr>

                ) : filteredUsers.length === 0 ? (

                  <tr>

                    <td
                      colSpan="5"
                      className="
                        px-6
                        py-16
                        text-center
                      "
                    >

                      <Users
                        size={32}
                        className="
                          mx-auto
                          text-slate-600
                        "
                      />

                      <p
                        className="
                          mt-3
                          text-sm
                          font-semibold
                          text-white
                        "
                      >
                        No users found
                      </p>

                      <p
                        className="
                          mt-1
                          text-xs
                          text-slate-500
                        "
                      >
                        Try changing your
                        search or filters.
                      </p>

                    </td>

                  </tr>

                ) : (

                  filteredUsers.map(
                    (user) => {
                      const statusConfig =
                        getStatusConfig(
                          user.status
                        );

                      return (
                        <tr
                          key={user.id}
                          className="
                            border-b
                            border-white/5
                            hover:bg-white/[0.025]
                            transition
                          "
                        >

                          {/* USER */}

                          <td
                            className="
                              px-6
                              py-4
                            "
                          >

                            <div
                              className="
                                flex
                                items-center
                                gap-3
                              "
                            >

                              <div
                                className="
                                  w-11
                                  h-11
                                  rounded-2xl
                                  bg-gradient-to-br
                                  from-blue-500/30
                                  to-purple-500/30
                                  border
                                  border-white/10
                                  flex
                                  items-center
                                  justify-center
                                  text-xs
                                  font-bold
                                  text-white
                                "
                              >
                                {user.avatar}
                              </div>

                              <div
                                className="
                                  min-w-0
                                "
                              >

                                <p
                                  className="
                                    text-sm
                                    font-semibold
                                    text-white
                                    truncate
                                  "
                                >
                                  {user.name}
                                </p>

                                <p
                                  className="
                                    mt-1
                                    text-xs
                                    text-slate-500
                                    truncate
                                  "
                                >
                                  {user.email}
                                </p>

                              </div>

                            </div>

                          </td>

                          {/* LANGUAGE */}

                          <td
                            className="
                              px-4
                              py-4
                            "
                          >

                            <div>

                              <p
                                className="
                                  text-sm
                                  text-slate-200
                                "
                              >
                                {user.language}
                              </p>
                            </div>

                          </td>

                          {/* LEVEL */}

                          <td
                            className="
                              px-4
                              py-4
                            "
                          >

                            <span
                              className="
                                inline-flex
                                px-2.5
                                py-1
                                rounded-lg
                                border
                                border-blue-400/20
                                bg-blue-500/10
                                text-xs
                                font-medium
                                text-blue-300
                              "
                            >
                              {user.level || "—"}
                            </span>

                          </td>

                          {/* ACTIONS */}

                          <td
                            className="
                              px-6
                              py-4
                              text-right
                            "
                          >

                            <div
                              className="
                                flex
                                items-center
                                justify-end
                                gap-2
                              "
                            >

                              <button
                                type="button"
                                disabled={
                                  actionLoading
                                }
                                onClick={() =>
                                  setSelectedUser(
                                    user
                                  )
                                }
                                className="
                                  w-9
                                  h-9
                                  rounded-xl
                                  border
                                  border-white/10
                                  bg-white/[0.03]
                                  text-slate-400
                                  hover:text-white
                                  hover:bg-white/[0.08]
                                  flex
                                  items-center
                                  justify-center
                                "
                                title="View user"
                              >
                                <Eye
                                  size={16}
                                />
                              </button>

                              <button
                                type="button"
                                disabled={
                                  actionLoading
                                }
                                onClick={() =>
                                  handleUserAction(
                                    user.status ===
                                      "Active"
                                      ? "suspend"
                                      : "activate",
                                    user
                                  )
                                }
                                className="
                                  w-9
                                  h-9
                                  rounded-xl
                                  border
                                  border-white/10
                                  bg-white/[0.03]
                                  text-slate-400
                                  hover:text-white
                                  hover:bg-white/[0.08]
                                  flex
                                  items-center
                                  justify-center
                                "
                                title={
                                  user.status ===
                                  "Active"
                                    ? "Suspend user"
                                    : "Activate user"
                                }
                              >
                                {user.status ===
                                "Active" ? (
                                  <UserX
                                    size={16}
                                  />
                                ) : (
                                  <UserCheck
                                    size={16}
                                  />
                                )}
                              </button>

                              <button
                                type="button"
                                disabled={
                                  actionLoading
                                }
                                onClick={() =>
                                  handleUserAction(
                                    "delete",
                                    user
                                  )
                                }
                                className="
                                  w-9
                                  h-9
                                  rounded-xl
                                  border
                                  border-red-400/10
                                  bg-red-500/5
                                  text-red-400
                                  hover:bg-red-500/10
                                  flex
                                  items-center
                                  justify-center
                                "
                                title="Delete user"
                              >
                                <Trash2
                                  size={16}
                                />
                              </button>

                            </div>

                          </td>

                        </tr>
                      );
                    }
                  )

                )}

              </tbody>

            </table>

          </div>

        </div>

        {/* =================================================
            USER DETAILS MODAL
        ================================================= */}

        <AnimatePresence>

          {selectedUser && (
            <motion.div
              initial={{
                opacity: 0,
              }}
              animate={{
                opacity: 1,
              }}
              exit={{
                opacity: 0,
              }}
              className="
                fixed
                inset-0
                z-50
                flex
                items-center
                justify-center
                p-5
                bg-black/70
                backdrop-blur-sm
              "
              onClick={(event) => {
                if (
                  event.target ===
                  event.currentTarget
                ) {
                  setSelectedUser(
                    null
                  );
                }
              }}
            >

              <motion.div
                initial={{
                  opacity: 0,
                  scale: 0.95,
                  y: 20,
                }}
                animate={{
                  opacity: 1,
                  scale: 1,
                  y: 0,
                }}
                exit={{
                  opacity: 0,
                  scale: 0.95,
                  y: 20,
                }}
                className="
                  w-full
                  max-w-lg
                  rounded-3xl
                  border
                  border-white/10
                  bg-slate-950
                  p-6
                  shadow-2xl
                "
              >

                <div
                  className="
                    flex
                    items-start
                    justify-between
                  "
                >

                  <div
                    className="
                      flex
                      items-center
                      gap-4
                    "
                  >

                    <div
                      className="
                        w-16
                        h-16
                        rounded-2xl
                        bg-gradient-to-br
                        from-blue-500/30
                        to-purple-500/30
                        border
                        border-white/10
                        flex
                        items-center
                        justify-center
                        font-bold
                        text-white
                      "
                    >
                      {selectedUser.avatar}
                    </div>

                    <div>

                      <h3
                        className="
                          text-xl
                          font-bold
                          text-white
                        "
                      >
                        {selectedUser.name}
                      </h3>

                      <p
                        className="
                          mt-1
                          text-sm
                          text-slate-500
                        "
                      >
                        {selectedUser.email}
                      </p>

                    </div>

                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      setSelectedUser(
                        null
                      )
                    }
                    className="
                      w-9
                      h-9
                      rounded-xl
                      border
                      border-white/10
                      text-slate-400
                      hover:text-white
                      flex
                      items-center
                      justify-center
                    "
                  >
                    <X size={17} />
                  </button>

                </div>

                <div
                  className="
                    grid
                    grid-cols-2
                    gap-3
                    mt-6
                  "
                >

                  <div
                    className="
                      rounded-2xl
                      border
                      border-white/10
                      bg-white/[0.03]
                      p-4
                    "
                  >

                    <p
                      className="
                        text-xs
                        text-slate-500
                      "
                    >
                      Role
                    </p>

                    <p
                      className="
                        mt-1
                        text-sm
                        font-semibold
                        text-white
                      "
                    >
                      {selectedUser.role}
                    </p>

                  </div>

                  <div
                    className="
                      rounded-2xl
                      border
                      border-white/10
                      bg-white/[0.03]
                      p-4
                    "
                  >

                    <p
                      className="
                        text-xs
                        text-slate-500
                      "
                    >
                      Status
                    </p>

                    <p
                      className="
                        mt-1
                        text-sm
                        font-semibold
                        text-white
                      "
                    >
                      {selectedUser.status}
                    </p>

                  </div>

                  <div
                    className="
                      rounded-2xl
                      border
                      border-white/10
                      bg-white/[0.03]
                      p-4
                    "
                  >

                    <p
                      className="
                        text-xs
                        text-slate-500
                      "
                    >
                      Language
                    </p>

                    <p
                      className="
                        mt-1
                        text-sm
                        font-semibold
                        text-white
                      "
                    >
                      {selectedUser.language}
                    </p>

                  </div>

                  <div
                    className="
                      rounded-2xl
                      border
                      border-white/10
                      bg-white/[0.03]
                      p-4
                    "
                  >

                    <p
                      className="
                        text-xs
                        text-slate-500
                      "
                    >
                      Level
                    </p>

                    <p
                      className="
                        mt-1
                        text-sm
                        font-semibold
                        text-white
                      "
                    >
                      {selectedUser.level}
                    </p>

                  </div>

                  <div
                    className="
                      rounded-2xl
                      border
                      border-white/10
                      bg-white/[0.03]
                      p-4
                    "
                  >

                    <p
                      className="
                        text-xs
                        text-slate-500
                      "
                    >
                      Lessons
                    </p>

                    <p
                      className="
                        mt-1
                        text-sm
                        font-semibold
                        text-white
                      "
                    >
                      {selectedUser.lessons}
                    </p>

                  </div>

                  <div
                    className="
                      rounded-2xl
                      border
                      border-white/10
                      bg-white/[0.03]
                      p-4
                    "
                  >

                    <p
                      className="
                        text-xs
                        text-slate-500
                      "
                    >
                      Exercises
                    </p>

                    <p
                      className="
                        mt-1
                        text-sm
                        font-semibold
                        text-white
                      "
                    >
                      {selectedUser.exercises}
                    </p>

                  </div>

                </div>

                <div
                  className="
                    mt-4
                    rounded-2xl
                    border
                    border-white/10
                    bg-white/[0.03]
                    p-4
                  "
                >

                  <div
                    className="
                      flex
                      items-center
                      justify-between
                    "
                  >

                    <span
                      className="
                        text-sm
                        text-slate-400
                      "
                    >
                      Learning progress
                    </span>

                    <span
                      className="
                        text-sm
                        font-bold
                        text-white
                      "
                    >
                      {selectedUser.progress}%
                    </span>

                  </div>

                  {/* ==========================================
                      FLUENTIA SECURE ACCESS LINK
                  ========================================== */}

                  <div
                    className="
                      mt-4
                      rounded-2xl
                      border
                      border-cyan-400/20
                      bg-cyan-500/[0.05]
                      p-4
                    "
                  >
                    <div className="flex items-center gap-3 mb-3">

                      <div
                        className="
                          w-10
                          h-10
                          rounded-xl
                          bg-cyan-500/10
                          border
                          border-cyan-400/20
                          flex
                          items-center
                          justify-center
                          text-cyan-300
                        "
                      >
                        <LockKeyhole size={19} />
                      </div>

                      <div>
                        <h4 className="text-sm font-semibold text-white">
                          Secure Fluentia Access
                        </h4>

                        <p className="text-xs text-slate-500 mt-1">
                          Personal access link · Expires after 24 hours
                        </p>
                      </div>

                    </div>

                    {secureLinkLoading ? (

                      <div className="flex items-center gap-2 text-sm text-cyan-300 py-2">
                        <span
                          className="
                            w-4
                            h-4
                            rounded-full
                            border-2
                            border-cyan-400/30
                            border-t-cyan-400
                            animate-spin
                          "
                        />

                        Generating secure link...

                      </div>

                    ) : secureLink ? (

                      <div
                        className="
                          rounded-xl
                          border
                          border-white/10
                          bg-black/30
                          p-3
                        "
                      >
                        <p className="text-xs text-slate-500 mb-2">
                          Secure user URL
                        </p>

                        <a
                          href={secureLink}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="
                            block
                            text-xs
                            text-cyan-300
                            break-all
                            leading-relaxed
                            hover:text-cyan-200
                            transition-colors
                          "
                        >
                          {secureLink}
                        </a>
                      </div>

                    ) : (

                      <p className="text-xs text-orange-300">
                        Secure link unavailable. Check your Internet connection and try again.
                      </p>

                    )}

                  </div>

                  <div
                    className="
                      mt-3
                      h-2
                      rounded-full
                      bg-white/5
                      overflow-hidden
                    "
                  >

                    <div
                      style={{
                        width: `${selectedUser.progress}%`,
                      }}
                      className="
                        h-full
                        rounded-full
                        bg-gradient-to-r
                        from-blue-500
                        via-cyan-400
                        to-purple-400
                      "
                    />

                  </div>

                </div>

                <div
                  className="
                    flex
                    justify-end
                    gap-3
                    mt-6
                  "
                >

                  {selectedUser.status ===
                  "Active" ? (
                    <button
                      type="button"
                      disabled={
                        actionLoading
                      }
                      onClick={() =>
                        handleUserAction(
                          "suspend",
                          selectedUser
                        )
                      }
                      className="
                        px-4
                        py-2.5
                        rounded-xl
                        border
                        border-amber-400/20
                        bg-amber-500/10
                        text-amber-300
                        text-sm
                        font-semibold
                      "
                    >
                      Suspend
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled={
                        actionLoading
                      }
                      onClick={() =>
                        handleUserAction(
                          "activate",
                          selectedUser
                        )
                      }
                      className="
                        px-4
                        py-2.5
                        rounded-xl
                        border
                        border-emerald-400/20
                        bg-emerald-500/10
                        text-emerald-300
                        text-sm
                        font-semibold
                      "
                    >
                      Activate
                    </button>
                  )}

                  <button
                    type="button"
                    disabled={
                      actionLoading
                    }
                    onClick={() =>
                      handleUserAction(
                        "delete",
                        selectedUser
                      )
                    }
                    className="
                      px-4
                      py-2.5
                      rounded-xl
                      border
                      border-red-400/20
                      bg-red-500/10
                      text-red-300
                      text-sm
                      font-semibold
                    "
                  >
                    Delete
                  </button>

                </div>

              </motion.div>

            </motion.div>
          )}

        </AnimatePresence>

      </div>
    );
  }

  // =====================================================
  // MAIN COMPONENT
  // =====================================================

  function AdminDashboardContent({ onLogout, showNotification, isOnline, }) {
    const [activeSection, setActiveSection] = useState("dashboard");

    const [contentMode, setContentMode] = useState("lessons");
    const [vocabularyLessons, setVocabularyLessons] = useState([]);
    const [vocabularyLoading, setVocabularyLoading] = useState(false);
    const [openVocabularyLesson, setOpenVocabularyLesson] = useState(null);
    const [lessonFilters, setLessonFilters] = useState({
      Vocabulary: {
        language: "",
        level: "",
        search: ""
      },
      Grammar: {
        language: "",
        level: "",
        search: ""
      },
      Listening: {
        language: "",
        level: "",
        search: ""
      },
      Speaking: {
        language: "",
        level: "",
        search: ""
      },
      Reading: {
        language: "",
        level: "",
        search: ""
      }
    });
    const [exerciseFilters, setExerciseFilters] = useState({
      Vocabulary: {
        language: "",
        level: "",
        search: "",
      },

      Grammar: {
        language: "",
        level: "",
        search: "",
      },

      Listening: {
        language: "",
        level: "",
        search: "",
      },

      Speaking: {
        language: "",
        level: "",
        search: "",
      },
    });

    const [grammarLessons, setGrammarLessons] = useState([]);
    const [grammarLoading, setGrammarLoading] = useState(false);
    const [listeningLessons, setListeningLessons] = useState([]);
    const [listeningLoading, setListeningLoading] = useState(false);
    const [speakingLessons, setSpeakingLessons] = useState([]);
    const [speakingLoading, setSpeakingLoading] = useState(false);
    const [readingLessons, setReadingLessons] = useState([]);
    const [readingLoading, setReadingLoading] = useState(false);
    // const [exercisePreview, setExercisePreview] = useState(null);
    const [exercisePreviews, setExercisePreviews] = useState([]);
    const [exercisePreviewLoading, setExercisePreviewLoading] = useState(false);
    const [editingContent, setEditingContent] = useState(null);
    const [dashboardStats, setDashboardStats] = useState({
      users: 0,
      lessons: 0,
      vocabulary: 0,
      grammar: 0,
      listening: 0,
      exercises: 0,
      speaking: 0,
      reading: 0,

      exerciseVocabulary: 0,
      exerciseGrammar: 0,
      exerciseListening: 0,
      exerciseSpeaking: 0,

      lessonSections: {
        vocabulary: 0,
        grammar: 0,
        listening: 0,
        speaking: 0,
        reading: 0,
      },

      exerciseTypes: {
        vocabulary: 0,
        grammar: 0,
        listening: 0,
        speaking: 0,
      },

      lessonsByLanguage: [],
      exercisesByLanguage: [],

      lessonsByLevel: [],
      exercisesByLevel: [],

      lessonsByLanguageSection: [],
      exercisesByLanguageType: [],
    });
    const [dashboardLoading, setDashboardLoading] = useState(true);
    const [dashboardError, setDashboardError] = useState("");

    const updateLessonFilter = (section, field, value) => {
      setLessonFilters((prev) => ({
        ...prev,
        [section]: {
          ...prev[section],
          [field]: value
        }
      }));
    };
    const updateExerciseFilter = (section, field, value) => {
      setExerciseFilters((prev) => ({
        ...prev,
        [section]: {
          ...prev[section],
          [field]: value,
        },
      }));
    };

    // =====================================================
    // EDIT CONTENT
    // =====================================================

    const handleEditLesson = (lesson, section) => {
      setEditingContent({
        kind: "lesson",
        id: lesson.id,
        type: section.toLowerCase(),
        item: lesson,
      });
    };

    const handleEditExercise = (exercise, type) => {
      setEditingContent({
        kind: "exercise",
        id: exercise.id,
        type: `exercise-${type.toLowerCase()}`,
        item: exercise,
      });
    };

    const handleCloseEdit = () => {
      setEditingContent(null);
    };

    const handleContentUpdated = () => {
      setEditingContent(null);

      // Recharger les contenus affichés.
      window.location.reload();
    };

    useEffect(() => {
      let cancelled = false;

      const fetchDashboardStats = async () => {
        try {
          setDashboardLoading(true);
          setDashboardError("");

          const response = await axios.get(
            "http://localhost:5000/api/fluentia/admin/stats"
          );

          if (!response.data?.success) {
            throw new Error("Unable to load dashboard statistics.");
          }

          if (!cancelled) {
            setDashboardStats((previous) => ({
              ...previous,
              ...response.data.stats,
            }));
          }
        } catch (error) {
          if (!cancelled) {
            setDashboardError(
              error.response?.data?.message ||
                error.message ||
                "Unable to load dashboard statistics."
            );
          }
        } finally {
          if (!cancelled) {
            setDashboardLoading(false);
          }
        }
      };

      fetchDashboardStats();

      return () => {
        cancelled = true;
      };
    }, []);

    useEffect(() => {
      const fetchVocabularyLessons = async () => {
        try {
          setVocabularyLoading(true);

          const response = await axios.get(
            "http://localhost:5000/api/fluentia/lessons",
            {
              params: {
                section: "Vocabulary",
              },
            }
          );

          if (response.data.success) {
            setVocabularyLessons(response.data.lessons || []);
          }
        } catch (error) {
          console.error(
            "❌ Erreur récupération vocabulary :",
            error
          );

          setVocabularyLessons([]);
        } finally {
          setVocabularyLoading(false);
        }
      };

      fetchVocabularyLessons();
    }, []);

    useEffect(() => {
      const fetchGrammarLessons = async () => {
        try {
          setGrammarLoading(true);

          const response = await axios.get(
            "http://localhost:5000/api/fluentia/lessons",
            {
              params: {
                section: "Grammar",
              },
            }
          );

          if (response.data?.success) {
            setGrammarLessons(response.data.lessons || []);
          } else {
            setGrammarLessons([]);
          }
        } catch (error) {
          console.error(
            "Erreur chargement des leçons Grammar :",
            error
          );

          setGrammarLessons([]);
        } finally {
          setGrammarLoading(false);
        }
      };

      fetchGrammarLessons();
    }, []);

    useEffect(() => {
      const fetchListeningLessons = async () => {
        try {
          setListeningLoading(true);

          const params = new URLSearchParams();

          params.append("section", "Listening");

          if (lessonFilters.Listening.language) {
            params.append(
              "language",
              lessonFilters.Listening.language
            );
          }

          if (lessonFilters.Listening.level) {
            params.append(
              "level",
              lessonFilters.Listening.level
            );
          }

          if (lessonFilters.Listening.search) {
            params.append(
              "search",
              lessonFilters.Listening.search
            );
          }

          const response = await axios.get(
            `http://localhost:5000/api/fluentia/lessons?${params.toString()}`
          );

          if (response.data?.success) {
            const lessons = response.data.lessons || [];
            setListeningLessons(lessons);
          } else {
            setListeningLessons([]);
          }

        } catch (error) {
          console.error(
            "Erreur chargement Listening :",
            error
          );

          setListeningLessons([]);
        } finally {
          setListeningLoading(false);
        }
      };

      fetchListeningLessons();

    }, [lessonFilters.Listening.language, lessonFilters.Listening.level, lessonFilters.Listening.search]);

    useEffect(() => {
      const fetchSpeakingLessons = async () => {
        try {
          setSpeakingLoading(true);

          const params = new URLSearchParams();

          params.append("section", "Speaking");

          if (lessonFilters.Speaking.language) {
            params.append(
              "language",
              lessonFilters.Speaking.language
            );
          }

          if (lessonFilters.Speaking.level) {
            params.append(
              "level",
              lessonFilters.Speaking.level
            );
          }

          if (lessonFilters.Speaking.search) {
            params.append(
              "search",
              lessonFilters.Speaking.search
            );
          }

          const response = await axios.get(
            `http://localhost:5000/api/fluentia/lessons?${params.toString()}`
          );

          if (response.data?.success) {
            setSpeakingLessons(
              response.data.lessons || []
            );
          } else {
            setSpeakingLessons([]);
          }

        } catch (error) {
          console.error(
            "Erreur chargement Speaking :",
            error
          );

          setSpeakingLessons([]);
        } finally {
          setSpeakingLoading(false);
        }
      };

      fetchSpeakingLessons();

    }, [lessonFilters.Speaking.language, lessonFilters.Speaking.level, lessonFilters.Speaking.search,]);

    useEffect(() => {
      const fetchReadingLessons = async () => {
        try {
          setReadingLoading(true);

          const params = new URLSearchParams();

          params.append("section", "Reading");

          if (lessonFilters.Reading.language) {
            params.append(
              "language",
              lessonFilters.Reading.language
            );
          }

          if (lessonFilters.Reading.level) {
            params.append(
              "level",
              lessonFilters.Reading.level
            );
          }

          if (lessonFilters.Reading.search) {
            params.append(
              "search",
              lessonFilters.Reading.search
            );
          }

          const response = await axios.get(
            `http://localhost:5000/api/fluentia/lessons?${params.toString()}`
          );

          if (response.data?.success) {
            setReadingLessons(response.data.lessons || []);
          } else {
            setReadingLessons([]);
          }

        } catch (error) {
          console.error(
            "Erreur chargement des leçons Reading :",
            error
          );

          setReadingLessons([]);

        } finally {
          setReadingLoading(false);
        }
      };

      fetchReadingLessons();

    }, [lessonFilters.Reading.language, lessonFilters.Reading.level, lessonFilters.Reading.search]);

    // =====================================================
    // ACTIVE LESSON / EXERCISE PREVIEW
    // =====================================================

    const [activeLessonSection, setActiveLessonSection] =
    useState("Vocabulary");

    const [activeExerciseSection, setActiveExerciseSection] =
    useState("Vocabulary");

    useEffect(() => {
      const fetchExercisePreviews = async () => {
        try {
          setExercisePreviewLoading(true);

          const type = activeExerciseSection.toLowerCase();
          const filters = exerciseFilters[activeExerciseSection];

          const params = new URLSearchParams();

          // Type d'exercice obligatoire
          params.append("type", type);

          // Langue : vide = toutes les langues
          if (filters.language) {
            params.append("language", filters.language);
          }

          // Niveau : vide = tous les niveaux
          if (filters.level) {
            params.append("level", filters.level);
          }

          // Recherche facultative
          if (filters.search?.trim()) {
            params.append("search", filters.search.trim());
          }

          const response = await axios.get(
            `http://localhost:5000/api/fluentia/exercises?${params.toString()}`
          );

          if (response.data?.success) {
            setExercisePreviews(response.data.exercises || []);
          } else {
            setExercisePreviews([]);
          }
        } catch (error) {
          console.error(
            "Erreur chargement des exercices :",
            error
          );

          setExercisePreviews([]);
        } finally {
          setExercisePreviewLoading(false);
        }
      };

      fetchExercisePreviews();
    }, [
      activeExerciseSection,
      exerciseFilters.Vocabulary.language,
      exerciseFilters.Vocabulary.level,
      exerciseFilters.Vocabulary.search,
      exerciseFilters.Grammar.language,
      exerciseFilters.Grammar.level,
      exerciseFilters.Grammar.search,
      exerciseFilters.Listening.language,
      exerciseFilters.Listening.level,
      exerciseFilters.Listening.search,
      exerciseFilters.Speaking.language,
      exerciseFilters.Speaking.level,
      exerciseFilters.Speaking.search,
    ]);

    const [sidebarOpen, setSidebarOpen] =
      useState(true);

    const [mobileMenuOpen, setMobileMenuOpen] =
      useState(false);

    const [openMenus, setOpenMenus] = useState({
      lessons: true,
      exercises: true,
    });

    const handleSectionChange = (section) => {
      setActiveSection(section);
      setMobileMenuOpen(false);
    };

    const toggleMenu = (menuId) => {
      setOpenMenus((prev) => ({
        ...prev,
        [menuId]: !prev[menuId],
      }));
    };

    const activeItem = navigation.find(
      (item) =>
        item.id === activeSection ||
        item.children?.some(
          (child) => child.id === activeSection
        )
    );

    const activeChild = navigation
      .flatMap((item) => item.children || [])
      .find((child) => child.id === activeSection);

    const filteredVocabularyLessons = vocabularyLessons.filter((lesson) => {
      const filters = lessonFilters.Vocabulary;

      const matchesLanguage =
        !filters.language ||
        lesson.language_name?.toLowerCase() === filters.language.toLowerCase();

      const matchesLevel =
        !filters.level ||
        lesson.level_code?.toLowerCase() === filters.level.toLowerCase();

      const search = filters.search.toLowerCase().trim();

      const matchesSearch =
        !search ||
        lesson.vocabulary_word?.toLowerCase().includes(search) ||
        lesson.vocabulary_translation?.toLowerCase().includes(search) ||
        lesson.language_name?.toLowerCase().includes(search) ||
        lesson.level_code?.toLowerCase().includes(search);

      return matchesLanguage && matchesLevel && matchesSearch;
    });

    const filteredGrammarLessons = grammarLessons.filter((lesson) => {
      const filters = lessonFilters.Grammar;

      const languageMatch =
        !filters.language ||
        lesson.language_name === filters.language;

      const levelMatch =
        !filters.level ||
        lesson.level_code === filters.level;

      const searchValue = filters.search.trim().toLowerCase();

      const searchMatch =
        !searchValue ||
        lesson.title?.toLowerCase().includes(searchValue) ||
        lesson.description?.toLowerCase().includes(searchValue);

      return languageMatch && levelMatch && searchMatch;
    });

    const renderContent = () => {
      switch (activeSection) {

        // =================================================
        // DASHBOARD
        // =================================================

        case "dashboard": {
          const lessonTotal =
            Number(dashboardStats.lessons || 0);

          const exerciseTotal =
            Number(dashboardStats.exercises || 0);

          const lessonData = [
            {
              label: "Vocabulary",
              value: Number(dashboardStats.vocabulary || 0),
              icon: ClipboardList,
            },
            {
              label: "Grammar",
              value: Number(dashboardStats.grammar || 0),
              icon: Sparkles,
            },
            {
              label: "Listening",
              value: Number(dashboardStats.listening || 0),
              icon: Headphones,
            },
            {
              label: "Speaking",
              value: Number(dashboardStats.speaking || 0),
              icon: Mic2,
            },
            {
              label: "Reading",
              value: Number(dashboardStats.reading || 0),
              icon: MessageCircle,
            },
          ];

          const exerciseData = [
            {
              label: "Vocabulary",
              value: Number(
                dashboardStats.exerciseVocabulary || 0
              ),
              icon: ClipboardList,
            },
            {
              label: "Grammar",
              value: Number(
                dashboardStats.exerciseGrammar || 0
              ),
              icon: Sparkles,
            },
            {
              label: "Listening",
              value: Number(
                dashboardStats.exerciseListening || 0
              ),
              icon: Headphones,
            },
            {
              label: "Speaking",
              value: Number(
                dashboardStats.exerciseSpeaking || 0
              ),
              icon: Mic2,
            },
          ];

          const lessonMax =
            Math.max(
              ...lessonData.map((item) => item.value),
              1
            );

          const languageData =
            dashboardStats.lessonsByLanguage || [];

          const exerciseLanguageData =
            dashboardStats.exercisesByLanguage || [];

          const levelData =
            dashboardStats.lessonsByLevel || [];
          return (
            <div className="space-y-6">

              <div className="mb-8">
                <p className="text-sm text-blue-400 font-medium">
                  Fluentia Administration
                </p>

                <h1 className="mt-2 text-3xl font-bold text-white">
                  Dashboard
                </h1>

                <p className="mt-2 text-slate-400">
                  Manage your Fluentia learning platform.
                </p>
              </div>


              {/* =================================================
                  GLOBAL STATISTICS
              ================================================= */}

              <div className="
                grid
                grid-cols-1
                sm:grid-cols-2
                xl:grid-cols-3
                gap-5
              ">

                <AnalyticsStatCard
                  title="Utilisateurs"
                  value={
                    dashboardLoading
                      ? "..."
                      : Number(
                          dashboardStats.users || 0
                        ).toLocaleString()
                  }
                  description="Total des utilisateurs inscrits"
                  icon={Users}
                  iconClass="bg-blue-500/15 text-blue-400"
                />

                <AnalyticsStatCard
                  title="Leçons"
                  value={
                    dashboardLoading
                      ? "..."
                      : lessonTotal.toLocaleString()
                  }
                  description="Total des leçons disponibles"
                  icon={BookOpen}
                  iconClass="bg-purple-500/15 text-purple-400"
                />

                <AnalyticsStatCard
                  title="Exercices"
                  value={
                    dashboardLoading
                      ? "..."
                      : exerciseTotal.toLocaleString()
                  }
                  description="Total des exercices disponibles"
                  icon={BarChart3}
                  iconClass="bg-emerald-500/15 text-emerald-400"
                />

                <AnalyticsStatCard
                  title="Langues"
                  value={
                    dashboardLoading
                      ? "..."
                      : languageData.length
                  }
                  description="English, French, Spanish, Chinese"
                  icon={Languages}
                  iconClass="bg-orange-500/15 text-orange-400"
                />

              </div>

              {dashboardError && (
                <p className="mt-4 text-sm text-red-400">
                  {dashboardError}
                </p>
              )}

              {/* =================================================
                  LESSONS + EXERCISES DONUTS
              ================================================= */}

              <div className="
                grid
                grid-cols-1
                xl:grid-cols-2
                gap-5
              ">

                {/* LESSONS */}

                <AnalyticsPanel
                  title="Statistiques des leçons"
                  description="Répartition par section et par langue"
                  icon={BookOpen}
                  iconClass="bg-blue-500/15 text-blue-400"
                >

                  <div className="
                    grid
                    grid-cols-1
                    md:grid-cols-[190px_1fr]
                    gap-8
                    items-center
                  ">

                    <AnalyticsDonut
                      data={lessonData}
                      total={lessonTotal}
                    />

                    <div className="space-y-3">

                      {lessonData.map((item, index) => {
                        const Icon = item.icon;

                        const percentage =
                          lessonTotal > 0
                            ? (
                                (item.value /
                                  lessonTotal) *
                                100
                              ).toFixed(1)
                            : "0.0";

                        return (
                          <div
                            key={item.label}
                            className="
                              flex items-center
                              justify-between
                              gap-3
                              rounded-xl
                              px-3 py-2
                              hover:bg-white/[0.04]
                              transition
                            "
                          >

                            <div className="
                              flex items-center gap-3
                              min-w-0
                            ">

                              <div className="
                                w-8 h-8
                                rounded-lg
                                bg-white/[0.05]
                                flex items-center
                                justify-center
                                text-slate-300
                              ">
                                <Icon size={15} />
                              </div>

                              <span className="
                                text-sm
                                text-slate-300
                              ">
                                {item.label}
                              </span>

                            </div>

                            <div className="
                              flex items-center gap-4
                            ">

                              <span className="
                                text-sm
                                font-semibold
                                text-white
                              ">
                                {item.value}
                              </span>

                              <span className="
                                text-xs
                                text-slate-500
                                w-12
                                text-right
                              ">
                                {percentage}%
                              </span>

                            </div>

                          </div>
                        );
                      })}

                    </div>

                  </div>

                </AnalyticsPanel>


                {/* EXERCISES */}

                <AnalyticsPanel
                  title="Statistiques des exercices"
                  description="Répartition par type et par langue"
                  icon={BarChart3}
                  iconClass="bg-emerald-500/15 text-emerald-400"
                >

                  <div className="
                    grid
                    grid-cols-1
                    md:grid-cols-[190px_1fr]
                    gap-8
                    items-center
                  ">

                    <AnalyticsDonut
                      data={exerciseData}
                      total={exerciseTotal}
                    />

                    <div className="space-y-3">

                      {exerciseData.map((item) => {
                        const Icon = item.icon;

                        const percentage =
                          exerciseTotal > 0
                            ? (
                                (item.value /
                                  exerciseTotal) *
                                100
                              ).toFixed(1)
                            : "0.0";

                        return (
                          <div
                            key={item.label}
                            className="
                              flex items-center
                              justify-between
                              gap-3
                              rounded-xl
                              px-3 py-2
                              hover:bg-white/[0.04]
                              transition
                            "
                          >

                            <div className="
                              flex items-center gap-3
                            ">

                              <div className="
                                w-8 h-8
                                rounded-lg
                                bg-white/[0.05]
                                flex items-center
                                justify-center
                                text-slate-300
                              ">
                                <Icon size={15} />
                              </div>

                              <span className="
                                text-sm
                                text-slate-300
                              ">
                                {item.label}
                              </span>

                            </div>

                            <div className="
                              flex items-center gap-4
                            ">

                              <span className="
                                text-sm
                                font-semibold
                                text-white
                              ">
                                {item.value}
                              </span>

                              <span className="
                                text-xs
                                text-slate-500
                                w-12
                                text-right
                              ">
                                {percentage}%
                              </span>

                            </div>

                          </div>
                        );
                      })}

                    </div>

                  </div>

                </AnalyticsPanel>

              </div>


              {/* =================================================
                  LANGUAGE + LEVEL
              ================================================= */}

              <div className="
                grid
                grid-cols-1
                lg:grid-cols-2
                gap-5
              ">

                {/* LANGUAGE */}

                <AnalyticsPanel
                  title="Répartition par langue"
                  description="Nombre de leçons par langue"
                  icon={Languages}
                  iconClass="bg-blue-500/15 text-blue-400"
                >

                  <div className="space-y-5">

                    {languageData.map((language) => {

                      const value =
                        Number(language.total) || 0;

                      const max =
                        Math.max(
                          ...languageData.map(
                            (item) =>
                              Number(item.total) || 0
                          ),
                          1
                        );

                      const percentage =
                        (value / max) * 100;

                      return (
                        <div
                          key={language.id}
                          className="space-y-2"
                        >

                          <div className="
                            flex
                            items-center
                            justify-between
                          ">

                            <div className="
                              flex items-center gap-3
                            ">

                              <div className="
                                w-9 h-9
                                rounded-xl
                                bg-blue-500/10
                                flex items-center
                                justify-center
                                text-xs
                                font-bold
                                text-blue-300
                              ">
                                {language.code
                                  ?.toUpperCase()}
                              </div>

                              <span className="
                                text-sm
                                font-medium
                                text-white
                              ">
                                {language.name}
                              </span>

                            </div>

                            <span className="
                              text-sm
                              font-semibold
                              text-slate-300
                            ">
                              {value}
                            </span>

                          </div>

                          <div className="
                            h-2
                            rounded-full
                            bg-slate-800
                            overflow-hidden
                          ">

                            <motion.div
                              initial={{ width: 0 }}
                              animate={{
                                width: `${percentage}%`,
                              }}
                              transition={{
                                duration: 0.7,
                              }}
                              className="
                                h-full
                                rounded-full
                                bg-blue-500
                              "
                            />

                          </div>

                        </div>
                      );
                    })}

                  </div>

                </AnalyticsPanel>


                {/* LEVEL */}

                <AnalyticsPanel
                  title="Répartition par niveau"
                  description="Nombre de leçons par niveau"
                  icon={GraduationCap}
                  iconClass="bg-purple-500/15 text-purple-400"
                >

                  <div className="space-y-4">

                    {levelData.length === 0 ? (
                      <EmptyAnalytics />
                    ) : (
                      levelData.map((level) => {

                        const value =
                          Number(level.total) || 0;

                        const max =
                          Math.max(
                            ...levelData.map(
                              (item) =>
                                Number(item.total) || 0
                            ),
                            1
                          );

                        const percentage =
                          (value / max) * 100;

                        return (
                          <div
                            key={`${level.language_name}-${level.code}`}
                            className="
                              grid
                              grid-cols-[70px_1fr_45px]
                              gap-3
                              items-center
                            "
                          >

                            <div>
                              <span className="
                                text-sm
                                font-semibold
                                text-white
                              ">
                                {level.code}
                              </span>

                              <span className="
                                block
                                text-[10px]
                                text-slate-500
                                truncate
                              ">
                                {level.language_name}
                              </span>
                            </div>

                            <div className="
                              h-2
                              rounded-full
                              bg-slate-800
                              overflow-hidden
                            ">

                              <motion.div
                                initial={{ width: 0 }}
                                animate={{
                                  width: `${percentage}%`,
                                }}
                                transition={{
                                  duration: 0.6,
                                }}
                                className="
                                  h-full
                                  rounded-full
                                  bg-purple-500
                                "
                              />

                            </div>

                            <span className="
                              text-xs
                              text-right
                              text-slate-400
                            ">
                              {value}
                            </span>

                          </div>
                        );
                      })
                    )}

                  </div>

                </AnalyticsPanel>

              </div>


              {/* =================================================
                  EXERCISES BY LANGUAGE
              ================================================= */}

              <AnalyticsPanel
                title="Répartition par langue — exercices"
                description="Nombre d'exercices disponibles pour chaque langue"
                icon={Languages}
                iconClass="bg-emerald-500/15 text-emerald-400"
              >

                <div className="
                  grid
                  grid-cols-1
                  md:grid-cols-2
                  xl:grid-cols-4
                  gap-4
                ">

                  {exerciseLanguageData.map((language) => {

                    const value =
                      Number(language.total) || 0;

                    const max =
                      Math.max(
                        ...exerciseLanguageData.map(
                          (item) =>
                            Number(item.total) || 0
                        ),
                        1
                      );

                    return (
                      <div
                        key={language.id}
                        className="
                          rounded-2xl
                          border border-white/10
                          bg-white/[0.025]
                          p-4
                        "
                      >

                        <div className="
                          flex
                          items-center
                          justify-between
                        ">

                          <div className="
                            flex items-center gap-3
                          ">

                            <div className="
                              w-9 h-9
                              rounded-xl
                              bg-emerald-500/10
                              flex items-center
                              justify-center
                              text-xs
                              font-bold
                              text-emerald-300
                            ">
                              {language.code
                                ?.toUpperCase()}
                            </div>

                            <span className="
                              text-sm
                              font-semibold
                              text-white
                            ">
                              {language.name}
                            </span>

                          </div>

                          <span className="
                            text-lg
                            font-bold
                            text-white
                          ">
                            {value}
                          </span>

                        </div>

                        <div className="
                          mt-4
                          h-2
                          rounded-full
                          bg-slate-800
                          overflow-hidden
                        ">

                          <div
                            className="
                              h-full
                              rounded-full
                              bg-emerald-500
                            "
                            style={{
                              width: `${
                                (value / max) * 100
                              }%`,
                            }}
                          />

                        </div>

                      </div>
                    );

                  })}

                </div>

              </AnalyticsPanel>

              {/* =================================================
                  FLUENTIA CONTENT
              ================================================= */}

              <div className="mt-8 rounded-3xl border border-white/10 bg-white/[0.04] backdrop-blur-xl p-6 sm:p-8 shadow-[inset_0_4px_20px_rgba(59_130_246_/_0.1)]">

                {/* ================= HEADER ================= */}

                <div className="flex flex-col md:flex-row md:items-center justify-between gap-5 mb-8">

                  <div className="flex items-center gap-3">

                    <div className="w-12 h-12 rounded-2xl bg-blue-500/10 border border-blue-500/10 flex items-center justify-center text-blue-400">
                      <Languages size={22} />
                    </div>

                    <div>

                      <h2 className="text-xl font-bold text-white">
                        Fluentia Content
                      </h2>

                      <p className="text-sm text-slate-400 mt-1">
                        Manage lessons and interactive exercises.
                      </p>

                    </div>

                  </div>


                  {/* ================= CONTENT TYPE ================= */}

                  <div className="flex p-1 rounded-2xl border border-white/10 bg-black/20">

                    <button
                      type="button"
                      onClick={() => setContentMode("lessons")}
                      className={`
                        inline-flex items-center gap-2
                        px-4 py-2.5
                        rounded-xl
                        text-sm font-semibold
                        transition-all
                        ${
                          contentMode === "lessons"
                            ? "bg-blue-500/15 text-blue-300 border border-blue-400/20 shadow-lg shadow-blue-500/5"
                            : "text-slate-400 hover:text-white hover:bg-white/[0.05]"
                        }
                      `}
                    >
                      <BookOpen size={17} />
                      Lessons
                    </button>


                    <button
                      type="button"
                      onClick={() => setContentMode("exercises")}
                      className={`
                        inline-flex items-center gap-2
                        px-4 py-2.5
                        rounded-xl
                        text-sm font-semibold
                        transition-all
                        ${
                          contentMode === "exercises"
                            ? "bg-purple-500/15 text-purple-300 border border-purple-400/20 shadow-lg shadow-purple-500/5"
                            : "text-slate-400 hover:text-white hover:bg-white/[0.05]"
                        }
                      `}
                    >
                      <BarChart3 size={17} />
                      Exercises
                    </button>

                  </div>

                </div>


                {/* =================================================
                    CONTENT NAVIGATION
                ================================================= */}

                <AnimatePresence mode="wait">

                  {contentMode === "lessons" ? (

                    <motion.div
                      key="lessons"
                      initial={{ opacity: 0, x: 15 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -15 }}
                      transition={{ duration: 0.2 }}
                    >

                      {/* ================= LESSON HEADER ================= */}

                      <div className="mb-5">

                        <p className="text-xs text-blue-400 uppercase tracking-[0.18em] font-semibold">
                          Lessons
                        </p>

                        <h3 className="text-lg font-semibold text-white mt-1">
                          Manage learning lessons
                        </h3>

                        <p className="text-sm text-slate-500 mt-1">
                          Choose a learning section to create and manage content.
                        </p>

                      </div>


                      {/* ================= LESSON CATEGORIES ================= */}

                      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">

                        {[
                          {
                            id: "vocabulary",
                            label: "Vocabulary",
                            description: "Words & expressions",
                            icon: ClipboardList,
                            section: "Vocabulary",
                          },
                          {
                            id: "grammar",
                            label: "Grammar",
                            description: "Rules & structures",
                            icon: Sparkles,
                            section: "Grammar",
                          },
                          {
                            id: "listening",
                            label: "Listening",
                            description: "Audio comprehension",
                            icon: Headphones,
                            section: "Listening",
                          },
                          {
                            id: "speaking",
                            label: "Speaking",
                            description: "Pronunciation & speech",
                            icon: Mic2,
                            section: "Speaking",
                          },
                          {
                            id: "reading",
                            label: "Reading",
                            description: "Texts & comprehension",
                            icon: MessageCircle,
                            section: "Reading",
                          },
                        ].map((item) => {

                          const Icon = item.icon;
                          // Vérifie si ce bouton correspond à la section actuellement active
                          const isActive = activeLessonSection === item.section;

                          return (
                            <motion.button
                              key={item.id}
                              type="button"
                              whileHover={{ y: -3 }}
                              whileTap={{ scale: 0.97 }}
                              onClick={() => {
                                setActiveLessonSection(item.section);
                              }}
                              className={`group p-4 rounded-2xl border text-left transition-all ${ isActive ? "border-blue-400/40 bg-blue-500/10 shadow-lg shadow-blue-500/10" : "border-white/10 bg-white/[0.04] hover:bg-white/[0.08]"}`}
                            >

                              <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3 transition-all ${ isActive ? "bg-blue-500/20 text-blue-300" : "bg-white/5 text-slate-400" }`}>
                                <Icon size={19} />
                              </div>

                              <p className={`mt-3 text-sm font-semibold transition-colors ${ isActive ? "text-blue-300" : "text-white" }`}>
                                {item.label}
                              </p>

                              <p className="mt-1 text-[11px] text-slate-500">
                                {item.description}
                              </p>

                              <div className={`mt-3 flex items-center gap-1 text-[11px] text-blue-400 transition-opacity ${ isActive ? "opacity-100" : "opacity-0 group-hover:opacity-100" }`}>
                                Manage
                                <ChevronRight size={13} />
                              </div>

                            </motion.button>
                          );

                        })}

                      </div>

                    </motion.div>

                  ) : (

                    <motion.div
                      key="exercises"
                      initial={{ opacity: 0, x: 15 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -15 }}
                      transition={{ duration: 0.2 }}
                    >

                      {/* ================= EXERCISE HEADER ================= */}

                      <div className="mb-5">

                        <p className="text-xs text-purple-400 uppercase tracking-[0.18em] font-semibold">
                          Exercises
                        </p>

                        <h3 className="text-lg font-semibold text-white mt-1">
                          Manage interactive exercises
                        </h3>

                        <p className="text-sm text-slate-500 mt-1">
                          Choose an exercise category to create interactive activities.
                        </p>

                      </div>


                      {/* ================= EXERCISE CATEGORIES ================= */}

                      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">

                        {[
                          {
                            id: "exercise-vocabulary",
                            label: "Vocabulary",
                            description: "Practice words",
                            icon: ClipboardList,
                            section: "Vocabulary",
                          },
                          {
                            id: "exercise-grammar",
                            label: "Grammar",
                            description: "Practice grammar",
                            icon: Sparkles,
                            section: "Grammar",
                          },
                          {
                            id: "exercise-listening",
                            label: "Listening",
                            description: "Train your ear",
                            icon: Headphones,
                            section: "Listening",
                          },
                          {
                            id: "exercise-speaking",
                            label: "Speaking",
                            description: "Practice speaking",
                            icon: Mic2,
                            section: "Speaking",
                          },
                        ].map((item) => {

                          const Icon = item.icon;
                          // Vérifie si ce bouton correspond à la section actuellement active
                          const isActive = activeExerciseSection === item.section;

                          return (
                            <motion.button
                              key={item.id}
                              type="button"
                              whileHover={{ y: -3 }}
                              whileTap={{ scale: 0.97 }}
                              onClick={() => {
                                setActiveExerciseSection(item.section);
                              }}
                              className={`
                                p-4 rounded-2xl border text-left transition-all
                                ${
                                  isActive
                                    ? "border-purple-400/40 bg-purple-500/10 shadow-lg shadow-purple-500/10"
                                    : "border-white/10 bg-white/[0.04] hover:bg-white/[0.08]"
                                }
                              `}
                            >

                              <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3 ${ isActive ? "bg-purple-500/20 text-purple-300" : "bg-white/5 text-slate-400"}`}>
                                <Icon size={19} />
                              </div>

                              <p className="mt-3 text-sm font-semibold text-white">
                                {item.label}
                              </p>

                              <p className="mt-1 text-[11px] text-slate-500">
                                {item.description}
                              </p>

                              <div className="mt-3 flex items-center gap-1 text-[11px] text-purple-400 opacity-0 group-hover:opacity-100 transition">
                                Manage
                                <ChevronRight size={13} />
                              </div>

                            </motion.button>
                          );

                        })}

                      </div>

                    </motion.div>

                  )}

                </AnimatePresence>

                {/* =================================================
                    ACTIVE LESSON PREVIEW
                ================================================= */}

                {contentMode === "lessons" && (
                  <div className="mt-8">

                    <AnimatePresence mode="wait">

                      <motion.div
                        key={activeLessonSection}
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -20 }}
                        transition={{ duration: 0.25 }}
                      >

                        {/* =================================================
                            VOCABULARY
                        ================================================= */}

                        {activeLessonSection === "Vocabulary" && (
                          <div className="rounded-3xl border border-white/10 bg-white/[0.04] backdrop-blur-xl p-6 sm:p-8">

                            <div className="flex flex-col xl:flex-row xl:items-center gap-5 mb-8">

                              {/* ========================= */}
                              {/* TITLE */}
                              {/* ========================= */}

                              <div className="flex items-center gap-3 shrink-0">

                                <div className="w-12 h-12 rounded-2xl bg-blue-500/10 flex items-center justify-center">
                                  <BookOpen
                                    size={22}
                                    className="text-blue-400"
                                  />
                                </div>

                                <div>

                                  <h3 className="text-2xl font-bold text-white">
                                    Vocabulary
                                  </h3>

                                  <p className="text-sm text-slate-500">
                                    Learn useful words and expressions.
                                  </p>

                                </div>

                              </div>


                              {/* ========================= */}
                              {/* FILTERS */}
                              {/* ========================= */}

                              <div className="flex flex-col sm:flex-row gap-2 w-full xl:ml-auto">

                                {/* LANGUAGE */}

                                <select
                                  value={lessonFilters.Vocabulary.language}
                                  onChange={(e) =>
                                    updateLessonFilter(
                                      "Vocabulary",
                                      "language",
                                      e.target.value
                                    )
                                  }
                                  className="
                                    h-10
                                    px-3
                                    rounded-xl
                                    border
                                    border-white/10
                                    bg-slate-900/70
                                    text-sm
                                    text-slate-300
                                    outline-none
                                    focus:border-blue-400/40
                                    transition
                                  "
                                >

                                  <option value="">
                                    All languages
                                  </option>

                                  <option value="English">
                                    English
                                  </option>

                                  <option value="French">
                                    French
                                  </option>

                                  <option value="Spanish">
                                    Spanish
                                  </option>

                                  <option value="Chinese">
                                    Chinese
                                  </option>

                                </select>


                                {/* LEVEL */}

                                <select
                                  value={lessonFilters.Vocabulary.level}
                                  onChange={(e) =>
                                    updateLessonFilter(
                                      "Vocabulary",
                                      "level",
                                      e.target.value
                                    )
                                  }
                                  className="
                                    h-10
                                    px-3
                                    rounded-xl
                                    border
                                    border-white/10
                                    bg-slate-900/70
                                    text-sm
                                    text-slate-300
                                    outline-none
                                    focus:border-blue-400/40
                                    transition
                                  "
                                >

                                  <option value="">
                                    All levels
                                  </option>

                                  <option value="A1">A1</option>
                                  <option value="A2">A2</option>
                                  <option value="B1">B1</option>
                                  <option value="B2">B2</option>
                                  <option value="C1">C1</option>
                                  <option value="C2">C2</option>

                                  <option value="HSK1">HSK1</option>
                                  <option value="HSK2">HSK2</option>
                                  <option value="HSK3">HSK3</option>
                                  <option value="HSK4">HSK4</option>
                                  <option value="HSK5">HSK5</option>
                                  <option value="HSK6">HSK6</option>

                                </select>


                                {/* SEARCH */}

                                <div className="relative flex-1">

                                  <Search
                                    size={16}
                                    className="
                                      absolute
                                      left-3
                                      top-1/2
                                      -translate-y-1/2
                                      text-slate-500
                                    "
                                  />

                                  <input
                                    type="text"
                                    value={lessonFilters.Vocabulary.search}
                                    onChange={(e) =>
                                      updateLessonFilter(
                                        "Vocabulary",
                                        "search",
                                        e.target.value
                                      )
                                    }
                                    placeholder="Search vocabulary..."
                                    className="
                                      w-full
                                      h-10
                                      pl-9
                                      pr-3
                                      rounded-xl
                                      border
                                      border-white/10
                                      bg-slate-900/70
                                      text-sm
                                      text-white
                                      placeholder:text-slate-600
                                      outline-none
                                      focus:border-blue-400/40
                                      transition
                                    "
                                  />

                                </div>

                              </div>

                            </div>


                            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">

                              {vocabularyLoading ? (

                                <div className="col-span-full flex items-center justify-center py-10">
                                  <div className="flex items-center gap-3 text-slate-400">
                                    <div className="w-5 h-5 border-2 border-blue-400/30 border-t-blue-400 rounded-full animate-spin" />

                                    <span className="text-sm">
                                      Loading vocabulary...
                                    </span>
                                  </div>
                                </div>

                              ) : filteredVocabularyLessons.length === 0 ? (

                                <div className="col-span-full p-8 rounded-2xl border border-white/10 bg-white/[0.03] text-center">

                                  <Search size={24} className="mx-auto mb-3 text-slate-600" />

                                  <p className="text-sm text-slate-500">
                                    No vocabulary lessons found.
                                  </p>

                                  <p className="text-xs text-slate-600 mt-1">
                                    Try changing your language, level or search.
                                  </p>

                                </div>

                              ) : (

                                filteredVocabularyLessons.map((lesson) => {

                                  const isOpen = openVocabularyLesson === lesson.id;

                                  return (

                                    <motion.div
                                      key={lesson.id}
                                      layout
                                      whileHover={{ y: -3 }}
                                      className="
                                        p-5
                                        rounded-2xl
                                        border
                                        border-white/10
                                        bg-white/[0.03]
                                        hover:bg-white/[0.07]
                                        transition
                                      "
                                    >

                                      {/* ========================= */}
                                      {/* WORD */}
                                      {/* ========================= */}

                                      <p className="text-lg font-semibold text-white">
                                        {lesson.vocabulary_word || "non disponible"}
                                      </p>


                                      {/* ========================= */}
                                      {/* TRANSLATION */}
                                      {/* ========================= */}

                                      <p className="text-sm text-blue-400 mt-2">
                                        {lesson.vocabulary_translation || "non disponible"}
                                      </p>


                                      {/* ========================= */}
                                      {/* LESSON INFORMATION */}
                                      {/* ========================= */}

                                      <p className="text-xs text-slate-600 mt-3">
                                        {lesson.language_name} • {lesson.level_code}
                                      </p>

                                      <div className="flex gap-2 mt-4">
                                        <button
                                          type="button"
                                          onClick={() =>
                                            handleEditLesson(
                                              lesson,
                                              "Vocabulary"
                                            )
                                          }
                                          className="
                                            flex-1
                                            inline-flex
                                            items-center
                                            justify-center
                                            gap-2
                                            px-4
                                            py-2.5
                                            rounded-xl
                                            border
                                            border-blue-400/20
                                            bg-blue-500/10
                                            text-blue-300
                                            hover:bg-blue-500/20
                                            transition
                                            text-sm
                                            font-semibold
                                          "
                                        >
                                          <Pencil size={15} />
                                          Edit
                                        </button>
                                      </div>


                                      {/* ========================= */}
                                      {/* LEARN WORD BUTTON */}
                                      {/* ========================= */}

                                      <button
                                        type="button"
                                        onClick={() =>
                                          setOpenVocabularyLesson(
                                            isOpen ? null : lesson.id
                                          )
                                        }
                                        className="
                                          mt-4
                                          w-full
                                          flex
                                          items-center
                                          justify-between
                                          px-4
                                          py-2.5
                                          rounded-xl
                                          border
                                          border-white/10
                                          bg-white/[0.03]
                                          text-xs
                                          text-slate-400
                                          hover:text-white
                                          hover:bg-white/[0.08]
                                          transition
                                        "
                                      >

                                        <span>
                                          Learn word
                                        </span>

                                        <motion.span
                                          animate={{
                                            rotate: isOpen ? 180 : 0
                                          }}
                                          transition={{
                                            duration: 0.2
                                          }}
                                        >
                                          ↓
                                        </motion.span>

                                      </button>


                                      {/* ========================= */}
                                      {/* SUB MENU */}
                                      {/* ========================= */}

                                      <AnimatePresence initial={false}>

                                        {isOpen && (

                                          <motion.div
                                            initial={{
                                              opacity: 0,
                                              height: 0,
                                              y: -5
                                            }}
                                            animate={{
                                              opacity: 1,
                                              height: "auto",
                                              y: 0
                                            }}
                                            exit={{
                                              opacity: 0,
                                              height: 0,
                                              y: -5
                                            }}
                                            transition={{
                                              duration: 0.25,
                                              ease: "easeInOut"
                                            }}
                                            className="overflow-hidden"
                                          >

                                            <div className="mt-4 pt-4 border-t border-white/10">


                                              {/* ========================= */}
                                              {/* PRONUNCIATION */}
                                              {/* ========================= */}

                                              <div className="mb-3">

                                                <span className="text-xs text-slate-500">
                                                  Pronunciation:
                                                </span>

                                                <p className="text-sm text-slate-300 mt-1">
                                                  {lesson.pronunciation || "non disponible"}
                                                </p>

                                              </div>


                                              {/* ========================= */}
                                              {/* PHONETIC */}
                                              {/* ========================= */}

                                              <div className="mb-3">

                                                <span className="text-xs text-slate-500">
                                                  Phonetic:
                                                </span>

                                                <p className="text-sm text-slate-300 mt-1">
                                                  {lesson.phonetic || "non disponible"}
                                                </p>

                                              </div>


                                              {/* ========================= */}
                                              {/* EXAMPLE SENTENCE */}
                                              {/* ========================= */}

                                              <div className="mb-4">

                                                <span className="text-xs text-slate-500">
                                                  Example:
                                                </span>

                                                <p className="text-sm text-slate-300 mt-1">
                                                  {lesson.example_sentence || "non disponible"}
                                                </p>

                                              </div>


                                              {/* ========================= */}
                                              {/* IMAGE */}
                                              {/* ========================= */}

                                              <div className="mb-4">

                                                <span className="text-xs text-slate-500 block mb-2">
                                                  Image:
                                                </span>

                                                {lesson.vocabulary_image_url ? (

                                                  <img
                                                    src={`http://localhost:5000${lesson.vocabulary_image_url}`}
                                                    alt={
                                                      lesson.vocabulary_word ||
                                                      "Vocabulary"
                                                    }
                                                    className="
                                                      w-full
                                                      h-40
                                                      object-cover
                                                      rounded-xl
                                                      border
                                                      border-white/10
                                                    "
                                                    onError={(e) => {
                                                      e.currentTarget.style.display = "none";
                                                    }}
                                                  />

                                                ) : (

                                                  <span className="text-xs text-slate-500">
                                                    non disponible
                                                  </span>

                                                )}

                                              </div>


                                              {/* ========================= */}
                                              {/* AUDIO */}
                                              {/* ========================= */}

                                              <div>

                                                <span className="text-xs text-slate-500 block mb-2">
                                                  Audio:
                                                </span>

                                                {lesson.vocabulary_audio_url ? (

                                                  <audio
                                                    controls
                                                    className="w-full"
                                                  >
                                                    <source
                                                      src={`http://localhost:5000${lesson.vocabulary_audio_url}`}
                                                      type="audio/mpeg"
                                                    />

                                                    Your browser does not support the audio element.

                                                  </audio>

                                                ) : (

                                                  <span className="text-xs text-slate-500">
                                                    non disponible
                                                  </span>

                                                )}

                                              </div>

                                            </div>

                                          </motion.div>

                                        )}

                                      </AnimatePresence>

                                    </motion.div>

                                  );

                                })

                              )}

                            </div>

                          </div>
                        )}


                        {/* =================================================
                            GRAMMAR
                        ================================================= */}

                        {activeLessonSection === "Grammar" && (
                          <div className="rounded-3xl border border-white/10 bg-white/[0.04] backdrop-blur-xl p-6 sm:p-8">

                            <div className="flex flex-col xl:flex-row xl:items-center gap-5 mb-8">

                              <div className="flex items-center gap-3 shrink-0">

                                <div className="w-12 h-12 rounded-2xl bg-purple-500/10 flex items-center justify-center">
                                  <Languages
                                    size={22}
                                    className="text-purple-400"
                                  />
                                </div>

                                <div>

                                  <h3 className="text-2xl font-bold text-white">
                                    Grammar
                                  </h3>

                                  <p className="text-sm text-slate-500">
                                    Understand the structure of the language.
                                  </p>

                                </div>

                              </div>


                              <div className="flex flex-col sm:flex-row gap-2 w-full xl:ml-auto">

                                <select
                                  value={lessonFilters.Grammar.language}
                                  onChange={(e) =>
                                    updateLessonFilter(
                                      "Grammar",
                                      "language",
                                      e.target.value
                                    )
                                  }
                                  className="
                                    h-10 px-3 rounded-xl
                                    border border-white/10
                                    bg-slate-900/70
                                    text-sm text-slate-300
                                    outline-none
                                    focus:border-purple-400/40
                                  "
                                >
                                  <option value="">All languages</option>
                                  <option value="English">English</option>
                                  <option value="French">French</option>
                                  <option value="Spanish">Spanish</option>
                                  <option value="Chinese">Chinese</option>
                                </select>


                                <select
                                  value={lessonFilters.Grammar.level}
                                  onChange={(e) =>
                                    updateLessonFilter(
                                      "Grammar",
                                      "level",
                                      e.target.value
                                    )
                                  }
                                  className="
                                    h-10 px-3 rounded-xl
                                    border border-white/10
                                    bg-slate-900/70
                                    text-sm text-slate-300
                                    outline-none
                                    focus:border-purple-400/40
                                  "
                                >
                                  <option value="">All levels</option>
                                  <option value="A1">A1</option>
                                  <option value="A2">A2</option>
                                  <option value="B1">B1</option>
                                  <option value="B2">B2</option>
                                  <option value="C1">C1</option>
                                  <option value="C2">C2</option>
                                  <option value="HSK1">HSK1</option>
                                  <option value="HSK2">HSK2</option>
                                  <option value="HSK3">HSK3</option>
                                  <option value="HSK4">HSK4</option>
                                  <option value="HSK5">HSK5</option>
                                  <option value="HSK6">HSK6</option>
                                </select>


                                <div className="relative flex-1">

                                  <Search
                                    size={16}
                                    className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"
                                  />

                                  <input
                                    type="text"
                                    value={lessonFilters.Grammar.search}
                                    onChange={(e) =>
                                      updateLessonFilter(
                                        "Grammar",
                                        "search",
                                        e.target.value
                                      )
                                    }
                                    placeholder="Search grammar..."
                                    className="
                                      w-full h-10 pl-9 pr-3
                                      rounded-xl
                                      border border-white/10
                                      bg-slate-900/70
                                      text-sm text-white
                                      placeholder:text-slate-600
                                      outline-none
                                      focus:border-purple-400/40
                                    "
                                  />

                                </div>

                              </div>

                            </div>


                            <div className="space-y-4">

                              {/* Loading */}
                              {grammarLoading && (
                                <div className="p-8 rounded-2xl border border-white/10 bg-slate-900/40">
                                  <div className="flex items-center justify-center gap-3 text-slate-400">

                                    <div className="w-5 h-5 border-2 border-purple-400/30 border-t-purple-400 rounded-full animate-spin" />

                                    <span>
                                      Loading grammar lessons...
                                    </span>

                                  </div>
                                </div>
                              )}


                              {/* Empty state */}
                              {!grammarLoading && filteredGrammarLessons.length === 0 && (
                                <div className="p-8 rounded-2xl border border-white/10 bg-slate-900/40 text-center">

                                  <Languages
                                    size={32}
                                    className="mx-auto text-slate-600 mb-3"
                                  />

                                  <h4 className="text-lg font-semibold text-white">
                                    No grammar lessons found
                                  </h4>

                                  <p className="text-sm text-slate-500 mt-2">
                                    Try changing the language, level or search filters.
                                  </p>

                                </div>
                              )}


                              {/* Grammar lessons */}
                              {!grammarLoading &&
                                filteredGrammarLessons
                                .filter((lesson) => {

                                  const languageMatch =
                                    !lessonFilters.Grammar.language ||
                                    lesson.language_name ===
                                      lessonFilters.Grammar.language;

                                  const levelMatch =
                                    !lessonFilters.Grammar.level ||
                                    lesson.level_code ===
                                      lessonFilters.Grammar.level;

                                  const searchValue =
                                    lessonFilters.Grammar.search
                                      .trim()
                                      .toLowerCase();

                                  const searchMatch =
                                    !searchValue ||
                                    lesson.title
                                      ?.toLowerCase()
                                      .includes(searchValue) ||
                                    lesson.description
                                      ?.toLowerCase()
                                      .includes(searchValue);

                                  return (
                                    languageMatch &&
                                    levelMatch &&
                                    searchMatch
                                  );
                                })
                                .map((lesson) => {

                                    let grammarContent = {};

                                    try {
                                      grammarContent =
                                        typeof lesson.content === "string"
                                          ? JSON.parse(lesson.content)
                                          : lesson.content || {};
                                    } catch (error) {
                                      grammarContent = {};
                                    }

                                    return (
                                      <div key={lesson.id} className="p-6 rounded-2xl border border-white/10 bg-slate-900/40 hover:bg-slate-900/60 transition-all duration-300">

                                        {/* Language + Level */}
                                        <div className="flex flex-wrap items-center gap-2">

                                          <span className="
                                            px-3 py-1
                                            rounded-full
                                            bg-purple-500/10
                                            border border-purple-400/20
                                            text-xs
                                            text-purple-400
                                            font-semibold
                                            uppercase
                                            tracking-widest
                                          ">
                                            {lesson.language_name}
                                          </span>

                                          {lesson.level_name && (
                                            <span className="text-xs text-slate-500">
                                              {lesson.level_code || "Level"}
                                            </span>
                                          )}

                                          {lesson.language_name && (
                                            <span className="text-xs text-slate-400">
                                              {lesson.level_name}
                                            </span>
                                          )}

                                        </div>


                                        {/* Title */}
                                        <h4 className="
                                          text-xl
                                          font-bold
                                          text-white
                                          mt-3
                                        ">
                                          {lesson.title || "Untitled grammar lesson"}
                                        </h4>


                                        {/* Description */}
                                        {lesson.description && (
                                          <p className="
                                            text-slate-400
                                            mt-3
                                            leading-7
                                          ">
                                            {lesson.description}
                                          </p>
                                        )}


                                        {/* Example */}
                                        {(grammarContent.formul ||
                                          grammarContent.example) && (

                                          <div className="
                                            mt-6
                                            p-4
                                            rounded-xl
                                            bg-white/5
                                            border
                                            border-white/5
                                          ">

                                            <p className="
                                              text-sm
                                              text-slate-400
                                            ">
                                              {grammarContent.formul ||
                                                "Example"}
                                            </p>

                                            <p className="
                                              text-lg
                                              font-semibold
                                              text-white
                                              mt-1
                                            ">
                                              {grammarContent.example || "non disponible"}
                                            </p>

                                          </div>

                                        )}

                                        <div className="flex justify-end mt-6">
                                          <button
                                            type="button"
                                            onClick={() =>
                                              handleEditLesson(
                                                lesson,
                                                "Grammar"
                                              )
                                            }
                                            className="
                                              inline-flex
                                              items-center
                                              gap-2
                                              px-4
                                              py-2.5
                                              rounded-xl
                                              border
                                              border-purple-400/20
                                              bg-purple-500/10
                                              text-purple-300
                                              hover:bg-purple-500/20
                                              transition
                                              text-sm
                                              font-semibold
                                            "
                                          >
                                            <Pencil size={15} />
                                            Edit
                                          </button>
                                        </div>

                                      </div>
                                    );
                              })}

                            </div>

                          </div>
                        )}


                        {/* =================================================
                            LISTENING
                        ================================================= */}

                        {activeLessonSection === "Listening" && (
                          <div className="rounded-3xl border border-white/10 bg-white/[0.04] backdrop-blur-xl p-6 sm:p-8">

                            {/* HEADER */}
                            <div className="flex flex-col xl:flex-row xl:items-center gap-3 mb-8">

                              <div className="flex items-center gap-3 shrink-0">

                                <div className="w-12 h-12 rounded-2xl bg-cyan-500/10 flex items-center justify-center">
                                  <Headphones
                                    size={22}
                                    className="text-cyan-400"
                                  />
                                </div>

                                <div>

                                  <h3 className="text-2xl font-bold text-white">
                                    Listening
                                  </h3>

                                  <p className="text-sm text-slate-500">
                                    Train your listening comprehension.
                                  </p>

                                </div>

                              </div>


                              {/* FILTERS */}
                              <div className="flex flex-col sm:flex-row gap-2 w-full xl:ml-auto">

                                {/* LANGUAGE */}
                                <select
                                  value={lessonFilters.Listening.language}
                                  onChange={(e) =>
                                    updateLessonFilter(
                                      "Listening",
                                      "language",
                                      e.target.value
                                    )
                                  }
                                  className="
                                    h-10
                                    px-3
                                    rounded-xl
                                    border
                                    border-white/10
                                    bg-slate-900/70
                                    text-sm
                                    text-slate-300
                                    outline-none
                                    focus:border-blue-400/40
                                    transition
                                  "
                                >

                                  <option value="">
                                    All languages
                                  </option>

                                  <option value="English">
                                    English
                                  </option>

                                  <option value="French">
                                    French
                                  </option>

                                  <option value="Spanish">
                                    Spanish
                                  </option>

                                  <option value="Chinese">
                                    Chinese
                                  </option>

                                </select>


                                {/* LEVEL */}
                                <select
                                  value={lessonFilters.Listening.level}
                                  onChange={(e) =>
                                    updateLessonFilter(
                                      "Listening",
                                      "level",
                                      e.target.value
                                    )
                                  }
                                  className="
                                    h-10
                                    px-3
                                    rounded-xl
                                    border
                                    border-white/10
                                    bg-slate-900/70
                                    text-sm
                                    text-slate-300
                                    outline-none
                                    focus:border-blue-400/40
                                    transition
                                  "
                                >

                                  <option value="">
                                    All levels
                                  </option>

                                  <option value="A1">A1</option>
                                  <option value="A2">A2</option>
                                  <option value="B1">B1</option>
                                  <option value="B2">B2</option>
                                  <option value="C1">C1</option>
                                  <option value="C2">C2</option>

                                  <option value="HSK1">HSK1</option>
                                  <option value="HSK2">HSK2</option>
                                  <option value="HSK3">HSK3</option>
                                  <option value="HSK4">HSK4</option>
                                  <option value="HSK5">HSK5</option>
                                  <option value="HSK6">HSK6</option>

                                </select>


                                {/* SEARCH */}
                                <div className="relative flex-1">

                                  <Search
                                    size={16}
                                    className="
                                      absolute
                                      left-3
                                      top-1/2
                                      -translate-y-1/2
                                      text-slate-500
                                    "
                                  />

                                  <input
                                    type="text"
                                    value={lessonFilters.Listening.search}
                                    onChange={(e) =>
                                      updateLessonFilter(
                                        "Listening",
                                        "search",
                                        e.target.value
                                      )
                                    }
                                    placeholder="Search listening..."
                                    className="
                                      w-full
                                      h-10
                                      pl-9
                                      pr-3
                                      rounded-xl
                                      border
                                      border-white/10
                                      bg-slate-900/70
                                      text-sm
                                      text-white
                                      placeholder:text-slate-600
                                      outline-none
                                      focus:border-blue-400/40
                                      transition
                                    "
                                  />

                                </div>

                              </div>

                            </div>

                            {/* LOADING */}
                            {listeningLoading && (
                              <div className="flex flex-col items-center justify-center p-10 rounded-2xl border border-white/10 bg-slate-900/40">

                                <div className="w-8 h-8 border-2 border-cyan-400/30 border-t-cyan-400 rounded-full animate-spin" />

                                <p className="text-sm text-slate-500 mt-4">
                                  Loading listening lessons...
                                </p>

                              </div>
                            )}


                            {/* EMPTY */}
                            {!listeningLoading && listeningLessons.length === 0 && (
                              <div className="flex flex-col items-center justify-center text-center p-10 rounded-2xl border border-white/10 bg-slate-900/40">

                                <div className="w-20 h-20 rounded-full bg-cyan-500/10 flex items-center justify-center">

                                  <Headphones
                                    size={30}
                                    className="text-cyan-400"
                                  />

                                </div>

                                <h4 className="text-xl font-bold text-white mt-6">
                                  No listening lesson found
                                </h4>

                                <p className="text-slate-500 max-w-lg mt-2">
                                  Try another language, level or search term.
                                </p>

                              </div>
                            )}


                            {/* LESSONS */}
                            {!listeningLoading && listeningLessons.length > 0 && (

                              <div className="space-y-6">

                              {listeningLessons.map((lesson) => (

                                <div key={lesson.id} className=" flex flex-col items-center justify-center text-center p-10 rounded-2xl border border-white/10 bg-slate-900/40">

                                  {/* ICON */}
                                  <div className="w-20 h-20 rounded-full bg-cyan-500/10 flex items-center justify-center">

                                    <Volume2
                                      size={30}
                                      className="text-cyan-400"
                                    />

                                  </div>


                                  {/* TITLE */}
                                  <h4 className="text-xl font-bold text-white mt-6">

                                    {lesson.title || "Listen and understand"}

                                  </h4>


                                  {/* DESCRIPTION */}
                                  <p className="text-slate-500 max-w-lg mt-2">

                                    {lesson.description ||
                                      "Listen to the sentence and understand the meaning."}

                                  </p>


                                  {/* LANGUAGE + LEVEL */}
                                  <div className="flex flex-wrap items-center justify-center gap-2 mt-4">

                                    {lesson.language_name && (

                                      <span
                                        className="
                                          px-3
                                          py-1
                                          rounded-lg
                                          bg-blue-500/10
                                          border
                                          border-blue-400/20
                                          text-blue-300
                                          text-xs
                                          font-medium
                                        "
                                      >

                                        {lesson.language_name}

                                      </span>

                                    )}


                                    {lesson.level_code && (

                                      <span
                                        className="
                                          px-3
                                          py-1
                                          rounded-lg
                                          bg-cyan-500/10
                                          border
                                          border-cyan-400/20
                                          text-cyan-300
                                          text-xs
                                          font-medium
                                        "
                                      >

                                        {lesson.level_code}

                                      </span>

                                    )}

                                  </div>


                                  {/* AUDIO */}
                                  {lesson.audio_url ? (

                                    <div className="w-full max-w-xl mt-6">

                                      <audio
                                        id={`listening-audio-${lesson.id}`}
                                        controls
                                        className="w-full"
                                        src={
                                          lesson.audio_url.startsWith("http")
                                            ? lesson.audio_url
                                            : `http://localhost:5000${lesson.audio_url}`
                                        }
                                      >

                                        Your browser does not support audio.

                                      </audio>

                                    </div>

                                  ) : (

                                    <div className="mt-6 px-4 py-3 rounded-xl bg-slate-800/50 border border-white/10 text-sm text-slate-500">

                                      No audio available for this lesson.

                                    </div>

                                  )}

                                  <div className="flex justify-center gap-3 mt-7">
                                    <button
                                      type="button"
                                      onClick={() =>
                                        handleEditLesson(
                                          lesson,
                                          "Listening"
                                        )
                                      }
                                      className="
                                        inline-flex
                                        items-center
                                        gap-2
                                        px-5
                                        py-2.5
                                        rounded-xl
                                        border
                                        border-cyan-400/20
                                        bg-cyan-500/10
                                        text-cyan-300
                                        hover:bg-cyan-500/20
                                        transition
                                        text-sm
                                        font-semibold
                                      "
                                    >
                                      <Pencil size={15} />
                                      Edit
                                    </button>
                                  </div>


                                  {/* TRANSCRIPT */}
                                  {(lesson.transcript || lesson.content) && (

                                    <div
                                      className="
                                        w-full
                                        max-w-xl
                                        mt-6
                                        p-5
                                        rounded-2xl
                                        border
                                        border-white/10
                                        bg-white/[0.03]
                                        text-left
                                      "
                                    >

                                      <div className="flex items-center gap-2 mb-3">

                                        <MessageSquare
                                          size={16}
                                          className="text-cyan-400"
                                        />

                                        <span className="text-sm font-semibold text-white">
                                          Transcript
                                        </span>

                                      </div>


                                      <p className="text-sm leading-6 text-slate-400 whitespace-pre-line">

                                        {lesson.transcript || lesson.content}

                                      </p>

                                    </div>

                                  )}


                                  {/* START BUTTON */}
                                  {lesson.audio_url && (

                                    <button
                                      type="button"
                                      onClick={() => {

                                        const audio =
                                          document.getElementById(
                                            `listening-audio-${lesson.id}`
                                          );

                                        if (audio) {

                                          audio.currentTime = 0;
                                          audio.play();

                                        }

                                      }}
                                      className="
                                        mt-6
                                        px-6
                                        py-3
                                        rounded-xl
                                        bg-cyan-500/10
                                        text-cyan-300
                                        border
                                        border-cyan-400/20
                                        hover:bg-cyan-500/20
                                        transition
                                      "
                                    >

                                      <span className="flex items-center gap-2">

                                        <Play size={17} />

                                        Start listening

                                      </span>

                                    </button>

                                  )}

                                </div>

                              ))}

                              </div>

                            )}

                          </div>
                        )}


                        {/* =================================================
                            SPEAKING
                        ================================================= */}

                        {activeLessonSection === "Speaking" && (
                          <div className="rounded-3xl border border-white/10 bg-white/[0.04] backdrop-blur-xl p-6 sm:p-8">

                            <div className="flex flex-col xl:flex-row xl:items-center gap-3 mb-8">

                              <div className="flex items-center gap-3 shrink-0">

                                <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 flex items-center justify-center">

                                  <MessageCircle
                                    size={22}
                                    className="text-emerald-400"
                                  />

                                </div>

                                <div>

                                  <h3 className="text-2xl font-bold text-white">
                                    Speaking
                                  </h3>

                                  <p className="text-sm text-slate-500">
                                    Practice pronunciation and speaking.
                                  </p>

                                </div>

                              </div>

                              <div className="flex flex-col sm:flex-row gap-2 w-full xl:ml-auto">

                                {/* LANGUAGE */}

                                <select
                                  value={lessonFilters.Speaking.language}
                                  onChange={(e) =>
                                    updateLessonFilter(
                                      "Speaking",
                                      "language",
                                      e.target.value
                                    )
                                  }
                                  className="
                                    h-10
                                    px-3
                                    rounded-xl
                                    border
                                    border-white/10
                                    bg-slate-900/70
                                    text-sm
                                    text-slate-300
                                    outline-none
                                    focus:border-blue-400/40
                                    transition
                                  "
                                >

                                  <option value="">
                                    All languages
                                  </option>

                                  <option value="English">
                                    English
                                  </option>

                                  <option value="French">
                                    French
                                  </option>

                                  <option value="Spanish">
                                    Spanish
                                  </option>

                                  <option value="Chinese">
                                    Chinese
                                  </option>

                                </select>


                                {/* LEVEL */}

                                <select
                                  value={lessonFilters.Speaking.level}
                                  onChange={(e) =>
                                    updateLessonFilter(
                                      "Speaking",
                                      "level",
                                      e.target.value
                                    )
                                  }
                                  className="
                                    h-10
                                    px-3
                                    rounded-xl
                                    border
                                    border-white/10
                                    bg-slate-900/70
                                    text-sm
                                    text-slate-300
                                    outline-none
                                    focus:border-blue-400/40
                                    transition
                                  "
                                >

                                  <option value="">
                                    All levels
                                  </option>

                                  <option value="A1">A1</option>
                                  <option value="A2">A2</option>
                                  <option value="B1">B1</option>
                                  <option value="B2">B2</option>
                                  <option value="C1">C1</option>
                                  <option value="C2">C2</option>

                                  <option value="HSK1">HSK1</option>
                                  <option value="HSK2">HSK2</option>
                                  <option value="HSK3">HSK3</option>
                                  <option value="HSK4">HSK4</option>
                                  <option value="HSK5">HSK5</option>
                                  <option value="HSK6">HSK6</option>

                                </select>


                                {/* SEARCH */}

                                <div className="relative flex-1">

                                  <Search
                                    size={16}
                                    className="
                                      absolute
                                      left-3
                                      top-1/2
                                      -translate-y-1/2
                                      text-slate-500
                                    "
                                  />

                                  <input
                                    type="text"
                                    value={lessonFilters.Speaking.search}
                                    onChange={(e) =>
                                      updateLessonFilter(
                                        "Speaking",
                                        "search",
                                        e.target.value
                                      )
                                    }
                                    placeholder="Search speaking..."
                                    className="
                                      w-full
                                      h-10
                                      pl-9
                                      pr-3
                                      rounded-xl
                                      border
                                      border-white/10
                                      bg-slate-900/70
                                      text-sm
                                      text-white
                                      placeholder:text-slate-600
                                      outline-none
                                      focus:border-blue-400/40
                                      transition
                                    "
                                  />

                                </div>

                              </div>

                            </div>

                            {/* LOADING */}
                            {speakingLoading && (
                              <div className="flex items-center justify-center gap-3 py-6">
                                <div className="w-5 h-5 border-2 border-emerald-400/30 border-t-emerald-400 rounded-full animate-spin" />

                                <p className="text-sm text-slate-500">
                                  Loading speaking practice...
                                </p>
                              </div>
                            )}


                            {/* EMPTY */}
                            {!speakingLoading && speakingLessons.length === 0 && (
                              <div className="py-6">

                                <Mic2
                                  size={30}
                                  className="mx-auto text-slate-600"
                                />

                                <p className="text-sm text-slate-500 mt-4">
                                  No speaking lesson available.
                                </p>

                              </div>
                            )}


                            {/* SPEAKING LESSONS */}
                            {!speakingLoading && speakingLessons.length > 0 && (
                              <div className="space-y-8">

                                {speakingLessons.map((lesson) => {

                                  let sentence = "";

                                  try {
                                    const parsedContent =
                                      typeof lesson.content === "string"
                                        ? JSON.parse(lesson.content)
                                        : lesson.content || {};

                                    sentence =
                                      parsedContent.sentence ||
                                      "";
                                  } catch {
                                    sentence = "";
                                  }

                                  /*
                                  * Fallback :
                                  * si sentence n'est pas dans content,
                                  * on peut utiliser le titre de la leçon.
                                  */
                                  const displaySentence =
                                    sentence ||
                                    lesson.title ||
                                    "No sentence available.";

                                  const audioUrl = lesson.audio_url
                                    ? `http://localhost:5000${lesson.audio_url}`
                                    : null;

                                  return (
                                    <div key={lesson.id} className="text-center p-10 rounded-2xl border border-white/10 bg-slate-900/40">

                                      {/* LANGUAGE / LEVEL */}
                                      <div className="flex items-center justify-center gap-2 mb-4">

                                        <span className="px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-400/20 text-xs text-emerald-400">
                                          {lesson.language_name}
                                        </span>

                                        <span className="px-3 py-1 rounded-full bg-white/5 border border-white/10 text-xs text-slate-400">
                                          {lesson.level_code}
                                        </span>

                                      </div>


                                      {/* INSTRUCTION */}
                                      <p className="text-sm text-slate-500">
                                        Repeat this sentence
                                      </p>


                                      {/* DYNAMIC SENTENCE */}
                                      <p className="text-2xl font-semibold text-white mt-4">
                                        {displaySentence}
                                      </p>


                                      {/* AUDIO BUTTON */}
                                      {audioUrl ? (
                                        <button
                                          type="button"
                                          onClick={() => {
                                            const audio =
                                              new Audio(audioUrl);

                                            audio.play().catch((error) => {
                                              console.error(
                                                "Erreur lecture audio :",
                                                error
                                              );
                                            });
                                          }}
                                          className="mt-7 w-16 h-16 rounded-full bg-emerald-500/10 border border-emerald-400/20 text-emerald-400 hover:bg-emerald-500/20 transition"
                                        >
                                          <Volume2
                                            size={24}
                                            className="mx-auto"
                                          />
                                        </button>
                                      ) : (
                                        <div className="mt-7 w-16 h-16 mx-auto rounded-full bg-slate-500/10 border border-white/10 text-slate-600 flex items-center justify-center">
                                          <Volume2 size={24} />
                                        </div>
                                      )}


                                      {/* MICROPHONE INFO */}
                                      <p className="text-xs text-slate-600 mt-4">
                                        Speaking practice will use your microphone.
                                      </p>

                                      <div className="flex justify-center mt-7">
                                        <button
                                          type="button"
                                          onClick={() =>
                                            handleEditLesson(
                                              lesson,
                                              "Speaking"
                                            )
                                          }
                                          className="
                                            inline-flex
                                            items-center
                                            gap-2
                                            px-5
                                            py-2.5
                                            rounded-xl
                                            border
                                            border-emerald-400/20
                                            bg-emerald-500/10
                                            text-emerald-300
                                            hover:bg-emerald-500/20
                                            transition
                                            text-sm
                                            font-semibold
                                          "
                                        >
                                          <Pencil size={15} />
                                          Edit
                                        </button>
                                      </div>

                                    </div>
                                  );
                                })}

                              </div>
                            )}

                          </div>
                        )}


                        {/* =================================================
                            READING
                        ================================================= */}

                        {activeLessonSection === "Reading" && (
                          <div className="rounded-3xl border border-white/10 bg-white/[0.04] backdrop-blur-xl p-6 sm:p-8">

                            <div className="flex flex-col xl:flex-row xl:items-center gap-3 mb-8">

                              <div className="flex items-center gap-3 shrink-0">

                                <div className="w-12 h-12 rounded-2xl bg-orange-500/10 flex items-center justify-center">

                                  <Eye
                                    size={22}
                                    className="text-orange-400"
                                  />

                                </div>

                                <div>

                                  <h3 className="text-2xl font-bold text-white">
                                    Reading
                                  </h3>

                                  <p className="text-sm text-slate-500">
                                    Improve your reading comprehension.
                                  </p>

                                </div>

                              </div>

                              <div className="flex flex-col sm:flex-row gap-2 w-full xl:ml-auto">

                                {/* LANGUAGE */}

                                <select
                                  value={lessonFilters.Reading.language}
                                  onChange={(e) =>
                                    updateLessonFilter(
                                      "Reading",
                                      "language",
                                      e.target.value
                                    )
                                  }
                                  className="
                                    h-10
                                    px-3
                                    rounded-xl
                                    border
                                    border-white/10
                                    bg-slate-900/70
                                    text-sm
                                    text-slate-300
                                    outline-none
                                    focus:border-blue-400/40
                                    transition
                                  "
                                >

                                  <option value="">
                                    All languages
                                  </option>

                                  <option value="English">
                                    English
                                  </option>

                                  <option value="French">
                                    French
                                  </option>

                                  <option value="Spanish">
                                    Spanish
                                  </option>

                                  <option value="Chinese">
                                    Chinese
                                  </option>

                                </select>


                                {/* LEVEL */}

                                <select
                                  value={lessonFilters.Reading.level}
                                  onChange={(e) =>
                                    updateLessonFilter(
                                      "Reading",
                                      "level",
                                      e.target.value
                                    )
                                  }
                                  className="
                                    h-10
                                    px-3
                                    rounded-xl
                                    border
                                    border-white/10
                                    bg-slate-900/70
                                    text-sm
                                    text-slate-300
                                    outline-none
                                    focus:border-blue-400/40
                                    transition
                                  "
                                >

                                  <option value="">
                                    All levels
                                  </option>

                                  <option value="A1">A1</option>
                                  <option value="A2">A2</option>
                                  <option value="B1">B1</option>
                                  <option value="B2">B2</option>
                                  <option value="C1">C1</option>
                                  <option value="C2">C2</option>

                                  <option value="HSK1">HSK1</option>
                                  <option value="HSK2">HSK2</option>
                                  <option value="HSK3">HSK3</option>
                                  <option value="HSK4">HSK4</option>
                                  <option value="HSK5">HSK5</option>
                                  <option value="HSK6">HSK6</option>

                                </select>


                                {/* SEARCH */}

                                <div className="relative flex-1">

                                  <Search
                                    size={16}
                                    className="
                                      absolute
                                      left-3
                                      top-1/2
                                      -translate-y-1/2
                                      text-slate-500
                                    "
                                  />

                                  <input
                                    type="text"
                                    value={lessonFilters.Reading.search}
                                    onChange={(e) =>
                                      updateLessonFilter(
                                        "Reading",
                                        "search",
                                        e.target.value
                                      )
                                    }
                                    placeholder="Search reading..."
                                    className="w-full h-10 pl-9 pr-3 rounded-xl border border-white/10 bg-slate-900/70 text-sm text-white placeholder:text-slate-600 outline-none focus:border-blue-400/40 transition"/>

                                </div>

                              </div>

                            </div>


                            {readingLoading ? (

                              <div className="p-10 rounded-2xl border border-white/10 bg-slate-900/40">

                                <div className="flex items-center justify-center gap-3 text-slate-400">

                                  <div className="w-5 h-5 border-2 border-orange-400/30 border-t-orange-400 rounded-full animate-spin"/>

                                  <span className="text-sm">
                                    Loading reading lessons...
                                  </span>

                                </div>

                              </div>

                              ) : readingLessons.length === 0 ? (

                              <div className="p-10 rounded-2xl border border-white/10 bg-slate-900/40 text-center">

                                <p className="text-sm text-slate-500">
                                  No reading lesson found.
                                </p>

                              </div>

                              ) : (

                              <div className="space-y-5">

                                {readingLessons.map((lesson) => {

                                  const readingContent =
                                    typeof lesson.content === "string"
                                      ? lesson.content
                                      : lesson.content?.content || "";

                                  return (
                                    <article key={lesson.id} className="p-6 rounded-2xl border border-white/10 bg-slate-900/40">

                                      {/* LEVEL */}

                                      <p className="text-xs text-orange-400 uppercase tracking-widest font-semibold">
                                        {lesson.level_code || lesson.level || "Reading"} Reading
                                      </p>


                                      {/* TITLE */}

                                      <h4 className="text-2xl font-bold text-white mt-3">
                                        {lesson.title}
                                      </h4>


                                      {/* DESCRIPTION */}

                                      {lesson.description && (
                                        <p className="text-slate-500 text-sm mt-3">
                                          {lesson.description}
                                        </p>
                                      )}


                                      {/* READING CONTENT */}

                                      <p className="text-slate-400 leading-8 mt-5 whitespace-pre-line">
                                        {readingContent}
                                      </p>


                                      {/* BUTTON */}

                                      <button type="button" className="mt-6 px-5 py-3 rounded-xl bg-white/5 hover:bg-white/10 transition text-sm font-semibold text-white">
                                        Start reading
                                      </button>

                                      <div className="flex justify-end mt-4">
                                        <button
                                          type="button"
                                          onClick={() =>
                                            handleEditLesson(
                                              lesson,
                                              "Reading"
                                            )
                                          }
                                          className="
                                            inline-flex
                                            items-center
                                            gap-2
                                            px-4
                                            py-2.5
                                            rounded-xl
                                            border
                                            border-orange-400/20
                                            bg-orange-500/10
                                            text-orange-300
                                            hover:bg-orange-500/20
                                            transition
                                            text-sm
                                            font-semibold
                                          "
                                        >
                                          <Pencil size={15} />
                                          Edit
                                        </button>
                                      </div>

                                    </article>
                                  );

                                })}

                              </div>

                            )}

                          </div>
                        )}

                      </motion.div>

                    </AnimatePresence>

                  </div>
                )}

                {/* =================================================
                  ACTIVE EXERCISE PREVIEW
                ================================================= */}

                {contentMode === "exercises" && (

                  <div className="mt-8">

                    <AnimatePresence mode="wait">

                      <motion.div
                        key={activeExerciseSection}
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -20 }}
                        transition={{ duration: 0.25 }}
                      >

                        {/* =================================================
                            EXERCISE PREVIEW CARD
                        ================================================= */}

                        {exercisePreviewLoading ? (
                            <AdminExercisePreview
                              type={activeExerciseSection}
                              icon={
                                activeExerciseSection === "Vocabulary"
                                  ? BookOpen
                                  : activeExerciseSection === "Grammar"
                                  ? Sparkles
                                  : activeExerciseSection === "Listening"
                                  ? Headphones
                                  : Mic2
                              }
                              color={
                                activeExerciseSection === "Vocabulary"
                                  ? "blue"
                                  : activeExerciseSection === "Grammar"
                                  ? "purple"
                                  : activeExerciseSection === "Listening"
                                  ? "cyan"
                                  : "emerald"
                              }
                              exerciseFilters={exerciseFilters}
                              updateExerciseFilter={updateExerciseFilter}
                              loading={true}
                              exercise={null}
                            />
                          ) : exercisePreviews.length === 0 ? (
                            <AdminExercisePreview
                              type={activeExerciseSection}
                              icon={
                                activeExerciseSection === "Vocabulary"
                                  ? BookOpen
                                  : activeExerciseSection === "Grammar"
                                  ? Sparkles
                                  : activeExerciseSection === "Listening"
                                  ? Headphones
                                  : Mic2
                              }
                              color={
                                activeExerciseSection === "Vocabulary"
                                  ? "blue"
                                  : activeExerciseSection === "Grammar"
                                  ? "purple"
                                  : activeExerciseSection === "Listening"
                                  ? "cyan"
                                  : "emerald"
                              }
                              exerciseFilters={exerciseFilters}
                              updateExerciseFilter={updateExerciseFilter}
                              loading={false}
                              exercise={null}
                            />
                          ) : (
                            <div className="space-y-5 bg-white/[0.04] backdrop-blur-xl rounded-3xl border border-white/10 p-6 sm:p-8">
                              {exercisePreviews.map((item, index) => (
                                <AdminExercisePreview
                                  key={item.id}
                                  type={activeExerciseSection}
                                  icon={
                                    activeExerciseSection === "Vocabulary"
                                      ? BookOpen
                                      : activeExerciseSection === "Grammar"
                                      ? Sparkles
                                      : activeExerciseSection === "Listening"
                                      ? Headphones
                                      : Mic2
                                  }
                                  color={
                                    activeExerciseSection === "Vocabulary"
                                      ? "blue"
                                      : activeExerciseSection === "Grammar"
                                      ? "purple"
                                      : activeExerciseSection === "Listening"
                                      ? "cyan"
                                      : "emerald"
                                  }
                                  exerciseFilters={exerciseFilters}
                                  updateExerciseFilter={updateExerciseFilter}
                                  showFilters={index === 0}
                                  loading={false}
                                  exercise={item}
                                  language={item.language_name || ""}
                                  level={item.level_code || ""}
                                  onEdit={() =>
                                    handleEditExercise(
                                      item,
                                      activeExerciseSection
                                    )
                                  }
                                  question={
                                    item.question ||
                                    item.questions?.[0]?.question ||
                                    "No question available."
                                  }
                                  answers={
                                    item.questions?.[0]?.options?.map(
                                      (option) => option.option_text
                                    ) || []
                                  }
                                  correctAnswer={
                                    item.questions?.[0]?.options?.find(
                                      (option) =>
                                        option.is_correct === 1 ||
                                        option.is_correct === true
                                    )?.option_text || ""
                                  }
                                  sentence={item.sentence || ""}
                                  audioUrl={
                                    item.audio_url
                                      ? `http://localhost:5000${item.audio_url}`
                                      : null
                                  }
                                  listening={activeExerciseSection === "Listening"}
                                  speaking={activeExerciseSection === "Speaking"}
                                />
                              ))}
                            </div>
                        )}

                      </motion.div>

                    </AnimatePresence>

                  </div>

                )}

              </div>

            </div>
          );
        }


        // =================================================
        // USERS
        // =================================================

        case "users": return (<UserManagement totalUsers={Number(dashboardStats.users || 0)}/>);


        // =================================================
        // LANGUAGES
        // =================================================

        case "languages":
          return (
            <Placeholder
              title="Languages"
              description="Manage Fluentia languages here."
              icon={Languages}
            />
          );


        // =================================================
        // LEVELS
        // =================================================

        case "levels":
          return (
            <Placeholder
              title="Levels"
              description="Manage A1, A2, B1, B2, C1, C2 and HSK levels here."
              icon={GraduationCap}
            />
          );


        // =================================================
        // LESSONS
        // =================================================

        case "lessons":
          return (
            <LessonForm
              title="Create Lesson"
              description="Create a new Fluentia lesson."
              type="lesson"
            />
          );

        case "vocabulary":
          return (
            <LessonForm
              title="Create Vocabulary Lesson"
              description="Create vocabulary content for a language and level."
              type="vocabulary"
            />
          );

        case "grammar":
          return (
            <LessonForm
              title="Create Grammar Lesson"
              description="Create grammar content for a language and level."
              type="grammar"
            />
          );

        case "listening":
          return (
            <LessonForm
              title="Create Listening Lesson"
              description="Create listening content and audio for a language and level."
              type="listening"
            />
          );

        case "speaking":
          return (
            <LessonForm
              title="Create Speaking Lesson"
              description="Create speaking activities for a language and level."
              type="speaking"
            />
          );

        case "reading":
          return (
            <LessonForm
              title="Create Reading Lesson"
              description="Create reading content for a language and level."
              type="reading"
            />
          );


        // =================================================
        // EXERCISES
        // =================================================

        case "exercises":
          return (
            <Placeholder
              title="Exercises"
              description="Select an exercise category from the sidebar."
              icon={BarChart3}
            />
          );

        case "exercise-vocabulary":
          return (
            <LessonForm
              title="Create Vocabulary Exercise"
              description="Create interactive vocabulary exercises for a language and level."
              type="exercise-vocabulary"
            />
          );

        case "exercise-grammar":
          return (
            <LessonForm
              title="Create Grammar Exercise"
              description="Create interactive grammar exercises for a language and level."
              type="exercise-grammar"
            />
          );

        case "exercise-listening":
          return (
            <LessonForm
              title="Create Listening Exercise"
              description="Create interactive listening exercises for a language and level."
              type="exercise-listening"
            />
          );

        case "exercise-speaking":
          return (
            <LessonForm
              title="Create Speaking Exercise"
              description="Create interactive speaking exercises for a language and level."
              type="exercise-speaking"
            />
          );


        default:
          return null;
      }
    };


    return (
      <div className="min-h-screen bg-slate-950 text-white">

        {/* =================================================
            MOBILE OVERLAY
        ================================================= */}

        {mobileMenuOpen && (
          <div
            onClick={() =>
              setMobileMenuOpen(false)
            }
            className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm lg:hidden"
          />
        )}


        {/* =================================================
            SIDEBAR
        ================================================= */}

        <aside
          className={`
            fixed
            top-0
            left-0
            bottom-0
            z-50
            border-r
            border-white/10
            bg-slate-950/95
            backdrop-blur-2xl
            transition-all
            duration-300
            ${sidebarOpen ? "w-72" : "w-20"}
            ${
              mobileMenuOpen
                ? "translate-x-0"
                : "-translate-x-full lg:translate-x-0"
            }
          `}
        >

          {/* LOGO */}

          <div className="h-20 px-5 border-b border-white/10 flex items-center justify-between">

            {sidebarOpen && (
              <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="flex items-center gap-3">
                {/* FLUENTIA 3D LOGO */}
                <div className="w-11 h-11 flex items-center justify-center shrink-0 rounded-2xl bg-gradient-to-br from-blue-500 to-purple-600 shadow-lg shadow-blue-500/20">
                  <img
                    src={`${
                      process.env.REACT_APP_API_URL || "http://localhost:5000"
                    }/uploads/Illustration3D/Emblème F néon en verre gélifié-1.png`}
                    alt="Fluentia Logo"
                    className="w-14 h-14 object-contain drop-shadow-[0_0_12px_rgba(0,180,255,0.35)]"
                    draggable={false}
                  />
                </div>

                {/* BRAND NAME */}
                <div>
                  <h1 className="text-xl font-bold tracking-tight">Fluentia</h1>

                  <p className="text-[10px] text-slate-400 uppercase tracking-[0.25em]">
                    Languages connect
                  </p>
                </div>
              </motion.div>
            )}


            <button
              onClick={() =>
                setSidebarOpen(!sidebarOpen)
              }
              className="hidden lg:flex w-9 h-9 rounded-xl border border-white/10 items-center justify-center text-slate-400 hover:text-white hover:bg-white/5 transition"
            >

              {sidebarOpen ? (
                <ChevronLeft size={17} />
              ) : (
                <ChevronRight size={17} />
              )}

            </button>


            <button
              onClick={() =>
                setMobileMenuOpen(false)
              }
              className="lg:hidden w-9 h-9 rounded-xl border border-white/10 flex items-center justify-center text-slate-400"
            >
              <X size={18} />
            </button>

          </div>


          {/* NAVIGATION */}

          <nav className="sidebar p-3 space-y-1 overflow-y-auto h-[calc(100vh-5rem)]">

            {navigation.map((item) => {
              const Icon = item.icon;

              const isParentActive =
                activeSection === item.id ||
                item.children?.some(
                  (child) => child.id === activeSection
                );

              const hasChildren =
                item.children && item.children.length > 0;

              return (
                <div key={item.id}>

                  {/* ==============================
                      MAIN MENU ITEM
                  ============================== */}

                  <button
                    onClick={() => {
                      if (hasChildren) {
                        // Si le sidebar est réduit,
                        // on le rouvre automatiquement
                        if (!sidebarOpen) {
                          setSidebarOpen(true);

                          setOpenMenus((prev) => ({
                            ...prev,
                            [item.id]: true,
                          }));

                          return;
                        }

                        // Sidebar déjà ouvert :
                        // ouvrir / fermer le sous-menu
                        toggleMenu(item.id);
                      } else {
                        handleSectionChange(item.id);
                      }
                    }}
                    className={`
                      w-full
                      flex
                      items-center
                      gap-3
                      px-3
                      py-3
                      rounded-2xl
                      transition
                      ${
                        isParentActive
                          ? "bg-blue-500/10 text-blue-400 border border-blue-500/10"
                          : "text-slate-400 hover:text-white hover:bg-white/[0.04] border border-transparent"
                      }
                      ${!sidebarOpen ? "justify-center" : ""}
                    `}
                  >
                    <Icon
                      size={19}
                      className="shrink-0"
                    />

                    {sidebarOpen && (
                      <>
                        <span className="text-sm flex-1 text-left">
                          {item.label}
                        </span>

                        {hasChildren && (
                          <ChevronRight
                            size={16}
                            className={`
                              transition-transform duration-200
                              ${openMenus[item.id] ? "rotate-90" : ""}
                            `}
                          />
                        )}
                      </>
                    )}
                  </button>


                  {/* ==============================
                      SUB MENU
                  ============================== */}

                  {hasChildren &&
                    sidebarOpen &&
                    openMenus[item.id] && (
                      <div className="ml-5 mt-1 mb-2 pl-3 border-l border-white/10 space-y-1">

                        {item.children.map((child) => {
                          const ChildIcon = child.icon;

                          const isChildActive =
                            activeSection === child.id;

                          return (
                            <button
                              key={child.id}
                              onClick={() =>
                                handleSectionChange(child.id)
                              }
                              className={`
                                w-full
                                flex
                                items-center
                                gap-3
                                px-3
                                py-2.5
                                rounded-xl
                                text-sm
                                transition
                                ${
                                  isChildActive
                                    ? "bg-blue-500/10 text-blue-400"
                                    : "text-slate-500 hover:text-white hover:bg-white/[0.04]"
                                }
                              `}
                            >

                              <ChildIcon
                                size={16}
                                className="shrink-0"
                              />

                              <span>
                                {child.label}
                              </span>

                            </button>
                          );
                        })}

                      </div>
                    )}

                </div>
              );
            })}

          </nav>

        </aside>


        {/* =================================================
            MAIN
        ================================================= */}

        <main className={`min-h-screen transition-all duration-300 ${sidebarOpen ? "lg:pl-72" : "lg:pl-20"}`}>

          {/* HEADER */}

          <header className="sticky top-0 z-30 h-20 border-b border-white/10 bg-slate-950/80 backdrop-blur-2xl">

            <div className="h-full px-4 sm:px-6 lg:px-8 flex items-center justify-between">

              <div className="flex items-center gap-3">

                <button
                  onClick={() =>
                    setMobileMenuOpen(true)
                  }
                  className="lg:hidden w-10 h-10 rounded-xl border border-white/10 flex items-center justify-center text-slate-300"
                >
                  <Menu size={20} />
                </button>

                <div>

                  <p className="text-xs text-slate-500 uppercase tracking-wider">
                    Fluentia
                  </p>

                  <h1 className="text-lg font-semibold">
                    {activeChild?.label || activeItem?.label}
                  </h1>

                </div>

              </div>


              <div className="flex items-center gap-3">

                {/* SETTINGS */}
                <button
                  type="button"
                  className="w-10 h-10 rounded-xl border border-white/10 flex items-center justify-center text-slate-400 hover:text-white hover:bg-white/5 transition"
                >
                  <Settings size={18} />
                </button>

                {/* ADMIN LOGOUT */}
                <button
                  type="button"
                  onClick={onLogout}
                  className="
                    inline-flex items-center gap-2
                    px-4 py-2.5
                    rounded-xl
                    border border-red-400/20
                    bg-red-500/10
                    text-red-300
                    hover:bg-red-500/20
                    hover:text-white
                    transition-all
                    text-sm font-semibold
                  "
                >
                  <LogOut size={17} />
                  <span className="hidden sm:inline">Logout</span>
                </button>

              </div>

            </div>

          </header>


          {/* PAGE CONTENT */}

          <div className="px-4 sm:px-6 lg:px-8 py-8 max-w-[1600px] mx-auto">
            {renderContent()}
          </div>

          {/* =====================================================
              EDIT CONTENT MODAL
          ===================================================== */}

          <AnimatePresence>
            {editingContent && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="
                  fixed
                  inset-0
                  z-[100]
                  bg-black/70
                  backdrop-blur-md
                  flex
                  items-center
                  justify-center
                  p-4
                "
                onClick={(event) => {
                  if (event.target === event.currentTarget) {
                    handleCloseEdit();
                  }
                }}
              >
                <motion.div
                  initial={{
                    opacity: 0,
                    scale: 0.96,
                    y: 20,
                  }}
                  animate={{
                    opacity: 1,
                    scale: 1,
                    y: 0,
                  }}
                  exit={{
                    opacity: 0,
                    scale: 0.96,
                    y: 20,
                  }}
                  transition={{
                    duration: 0.2,
                  }}
                  className="
                    relative
                    w-full
                    max-w-5xl
                    max-h-[92vh]
                    overflow-y-auto
                    rounded-3xl
                    border
                    border-white/10
                    bg-slate-950
                    shadow-2xl
                  "
                >
                  <button
                    type="button"
                    onClick={handleCloseEdit}
                    className="
                      absolute
                      top-4
                      right-4
                      z-20
                      w-10
                      h-10
                      rounded-xl
                      border
                      border-white/10
                      bg-white/[0.04]
                      text-slate-400
                      hover:text-white
                      hover:bg-white/[0.08]
                      transition
                      flex
                      items-center
                      justify-center
                    "
                  >
                    <X size={18} />
                  </button>

                  <div className="p-5 sm:p-8">
                    <LessonForm
                      title="Edit Content"
                      description="Modify the existing Fluentia content."
                      type={editingContent.type}
                      editItem={editingContent.item}
                      onClose={handleCloseEdit}
                      onSaved={handleContentUpdated}
                    />
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>

        </main>

      </div>
    );
  }


  // =====================================================
  // LESSON / EXERCISE FORM
  // =====================================================

  function LessonForm({
    title,
    description,
    type,
    editItem = null,
    onClose = null,
    onSaved = null,
  }) {
    // const [languages, setLanguages] = useState([]);
    const [levels, setLevels] = useState([]);
    const isExercise = type.startsWith("exercise-");

    const exerciseType = isExercise
      ? type.replace("exercise-", "")
      : null;

    const lessonSection = {
      vocabulary: "Vocabulary",
      grammar: "Grammar",
      listening: "Listening",
      speaking: "Speaking",
      reading: "Reading",
      lesson: "Vocabulary",
    }[type];

    const handleLanguageChange = (event) => {
      const languageId = event.target.value;

      setForm((prev) => ({
        ...prev,
        language_id: languageId,
        level_id: "",
      }));

      if (!languageId) {
        setLevels([]);
        return;
      }

      setLevels(
        FLUENTIA_LEVELS[languageId] || []
      );
    };

    const [form, setForm] = useState({
      language_id: "",
      level_id: "",

      // -----------------------------
      // Common lesson fields
      // -----------------------------
      title: "",
      description: "",
      // order_index: 1,
      // duration: "",

      image: null,
      audio: null,

      // -----------------------------
      // Vocabulary
      // -----------------------------
      word: "",
      translation: "",
      pronunciation: "",
      phonetic: "",
      example_sentence: "",

      // -----------------------------
      // Grammar
      // -----------------------------
      formul: "",
      example: "",

      // -----------------------------
      // Listening
      // -----------------------------
      transcript: "",

      // -----------------------------
      // Speaking
      // -----------------------------
      sentence: "",
      // speaking_instruction: "",

      // -----------------------------
      // Reading
      // -----------------------------
      reading_content: "",

      // -----------------------------
      // Exercises
      // -----------------------------
      question: "",
      answers: ["", "", "", ""],
      correct_answer: "",
    });

    const [message, setMessage] = useState("");
    const [loading, setLoading] = useState(false);

    // =====================================================
    // LOAD CONTENT FOR EDIT
    // =====================================================

    useEffect(() => {
      if (!editItem) {
        return;
      }

      const loadContent = async () => {
        try {
          setLoading(true);
          setMessage("");

          // =================================================
          // LESSON
          // =================================================

          if (!isExercise) {
            const response = await axios.get(
              `http://localhost:5000/api/fluentia/lessons/${editItem.id}`
            );

            if (!response.data?.success) {
              throw new Error(
                response.data?.message ||
                  "Impossible de récupérer la leçon."
              );
            }

            const lesson = response.data.lesson;

            const vocabulary =
              lesson.vocabulary?.[0] || {};

            const grammar =
              lesson.grammar?.[0] || {};

            const listening =
              lesson.listening?.[0] || {};

            const speaking =
              lesson.speaking?.[0] || {};

            const reading =
              lesson.reading?.[0] || {};

            let parsedContent = {};

            try {
              parsedContent =
                typeof lesson.content === "string"
                  ? JSON.parse(lesson.content)
                  : lesson.content || {};
            } catch {
              parsedContent = {};
            }

            // =================================================
            // CONVERT DATABASE LANGUAGE TO FLUENTIA LANGUAGE
            // =================================================

            const language =
            FLUENTIA_LANGUAGES.find(
              (item) =>
                item.code?.toLowerCase() ===
                String(
                  lesson.language_code || ""
                ).toLowerCase()
            );

            const languageId =
            language?.id || "";

            const levelId =
            String(
              lesson.level_code || ""
            ).toUpperCase();

            setLevels(
            FLUENTIA_LEVELS[languageId] || []
            );

            setForm({
            language_id: languageId,
            level_id: levelId,

              title: lesson.title || "",
              description: lesson.description || "",

              image: null,
              audio: null,

              word:
                vocabulary.word ||
                lesson.vocabulary_word ||
                "",

              translation:
                vocabulary.translation ||
                lesson.vocabulary_translation ||
                "",

              pronunciation:
                vocabulary.pronunciation ||
                lesson.pronunciation ||
                "",

              phonetic:
                vocabulary.phonetic ||
                lesson.phonetic ||
                "",

              example_sentence:
                vocabulary.example_sentence ||
                lesson.example_sentence ||
                "",

              formul:
                grammar.formul ||
                parsedContent.formul ||
                "",

              example:
                grammar.example ||
                parsedContent.example ||
                "",

              transcript:
                listening.transcript ||
                lesson.transcript ||
                "",

              sentence:
                speaking.sentence ||
                parsedContent.sentence ||
                "",

              reading_content:
                reading.content ||
                lesson.content ||
                "",

              question: "",
              answers: ["", "", "", ""],
              correct_answer: "",
            });

            return;
          }

          // =================================================
          // EXERCISE
          // =================================================

          const exercise = editItem;

          const firstQuestion =
            exercise.questions?.[0];

          const exerciseAnswers =
            firstQuestion?.options?.map(
              (option) => option.option_text
            ) || [];

          const correctAnswer =
            firstQuestion?.options?.find(
              (option) =>
                option.is_correct === 1 ||
                option.is_correct === true
            )?.option_text || "";

            // Retrouver la langue attendue par le select :
          // english, french, spanish ou chinese.
          const exerciseLanguageCode = String(
            exercise.language_code || ""
          ).trim().toLowerCase();

          const exerciseLanguageName = String(
            exercise.language_name || ""
          ).trim().toLowerCase();

          const selectedLanguage = FLUENTIA_LANGUAGES.find(
            (language) =>
              language.code.toLowerCase() === exerciseLanguageCode ||
              language.name.toLowerCase() === exerciseLanguageName
          );

          const languageId = selectedLanguage?.id || "";

          // Les niveaux sont indexés par l'identifiant frontend
          // de la langue, pas par son ID MySQL.
          const languageLevels = languageId
            ? FLUENTIA_LEVELS[languageId] || []
            : [];

          setLevels(languageLevels);

          // Le select des niveaux attend A1, B1, HSK1, etc.,
          // et non l'ID numérique MySQL du niveau.
          const levelCode = String(
            exercise.level_code || ""
          )
            .trim()
            .toUpperCase()
            .replace(/\s+/g, "");

          setForm({
            language_id: languageId,
            level_id: levelCode,

            title: "",
            description: "",

            image: null,
            audio: null,

            word: "",
            translation: "",
            pronunciation: "",
            phonetic: "",
            example_sentence: "",

            formul: "",
            example: "",

            transcript: "",

            sentence:
              exercise.sentence || "",

            reading_content: "",

            question:
              exercise.question ||
              firstQuestion?.question ||
              "",

            answers: [
              ...exerciseAnswers,
              "",
              "",
              "",
            ].slice(0, 4),

            correct_answer: correctAnswer,
          });
        } catch (error) {
          console.error(
            "❌ Erreur chargement contenu à modifier :",
            error
          );

          setMessage(
            error.response?.data?.message ||
              error.message ||
              "Impossible de charger le contenu."
          );
        } finally {
          setLoading(false);
        }
      };

      loadContent();
    }, [editItem, isExercise]);

    // =====================================================
    // RESET FORM
    // =====================================================

    const resetForm = () => {
      setForm({
        language_id: "",
        level_id: "",

        title: "",
        description: "",
        // order_index: 1,
        // duration: "",

        image: null,
        audio: null,

        word: "",
        translation: "",
        pronunciation: "",
        phonetic: "",
        example_sentence: "",
        formul: "",
        example: "",

        transcript: "",

        sentence: "",
        // speaking_instruction: "",

        reading_content: "",

        question: "",
        answers: ["", "", "", ""],
        correct_answer: "",
      });

      setMessage("");
    };

    // =====================================================
    // CHANGE
    // =====================================================

    const handleChange = (event) => {
      const {
        name,
        value,
        files,
      } = event.target;

      if (files) {
        setForm((prev) => ({
          ...prev,
          [name]: files[0],
        }));

        return;
      }

      setForm((prev) => ({
        ...prev,
        [name]: value,
      }));
    };

    // =====================================================
    // ANSWER CHANGE
    // =====================================================

    const handleAnswerChange = (index, value) => {
      setForm((prev) => {
        const answers = [...prev.answers];

        answers[index] = value;

        return {
          ...prev,
          answers,
        };
      });
    };

    // =====================================================
    // SUBMIT
    // =====================================================

    const handleSubmit = async (event) => {
      event.preventDefault();

      setMessage("");
      setLoading(true);

      try {
        // =================================================
        // EXERCISES
        // =================================================

        if (isExercise) {
          const data = new FormData();

          data.append("language_id", form.language_id);
          data.append("level_id", form.level_id);

          data.append("type", exerciseType);

          // Question-based exercises
          if (
            exerciseType === "vocabulary" ||
            exerciseType === "grammar" ||
            exerciseType === "listening"
          ) {
            data.append("question", form.question);

            data.append(
              "answers",
              JSON.stringify(
                form.answers.filter(
                  (answer) => answer.trim() !== ""
                )
              )
            );

            data.append(
              "correct_answer",
              form.correct_answer
            );
          }

          // Speaking exercise
          if (exerciseType === "speaking") {
            data.append(
              "sentence",
              form.sentence
            );

            if (form.audio) {
              data.append("audio", form.audio);
            }
          }

          const response = editItem
            ? await axios.put(
                `http://localhost:5000/api/fluentia/exercises/${editItem.id}`,
                data
              )
            : await axios.post(
                "http://localhost:5000/api/fluentia/exercises",
                data
              );

          if (response.data.success) {
            setMessage(
              editItem
                ? "Exercice modifié avec succès !"
                : "Exercice créé avec succès !"
            );

            if (editItem) {
              if (onSaved) {
                onSaved();
              }
            } else {
              resetForm();
            }
          }

          return;
        }

        // =================================================
        // LESSONS
        // =================================================

        const data = new FormData();

        data.append(
          "language_id",
          form.language_id
        );

        data.append(
          "level_id",
          form.level_id
        );

        data.append(
          "section",
          lessonSection
        );

        // -------------------------------------------------
        // Common fields
        // -------------------------------------------------

        data.append(
          "title",
          form.title
        );

        data.append(
          "description",
          form.description
        );

        // data.append(
        //   "lesson_order",
        //   form.order_index || 1
        // );

        // if (form.duration) {
        //   data.append(
        //     "duration",
        //     form.duration
        //   );
        // }

        // -------------------------------------------------
        // Vocabulary
        // -------------------------------------------------

        if (type === "vocabulary") {
          data.append(
            "word",
            form.word
          );

          data.append(
            "translation",
            form.translation
          );

          data.append(
            "content",
            JSON.stringify({
              word: form.word,
              translation: form.translation,
              pronunciation: form.pronunciation,
              phonetic: form.phonetic,
              example_sentence: form.example_sentence,
            })
          );
        }

        // -------------------------------------------------
        // Grammar
        // -------------------------------------------------

        if (type === "grammar") {
          data.append(
            "formul",
            form.formul
          );

          data.append(
            "example",
            form.example
          );

          data.append(
            "content",
            JSON.stringify({
              formul: form.formul,
              example: form.example,
            })
          );
        }

        // -------------------------------------------------
        // Listening
        // -------------------------------------------------

        if (type === "listening") {
          data.append(
            "transcript",
            form.transcript
          );

          data.append(
            "content",
            form.transcript
          );
        }

        // -------------------------------------------------
        // Speaking
        // -------------------------------------------------

        if (type === "speaking") {
          data.append(
            "sentence",
            form.sentence
          );

          // data.append(
          //   "speaking_instruction",
          //   form.speaking_instruction
          // );

          data.append(
            "content",
            JSON.stringify({
              sentence: form.sentence,
              // speaking_instruction:
              //   form.speaking_instruction,
            })
          );
        }

        // -------------------------------------------------
        // Reading
        // -------------------------------------------------

        if (type === "reading") {
          data.append(
            "content",
            form.reading_content
          );
        }

        // -------------------------------------------------
        // Generic lesson
        // -------------------------------------------------

        if (type === "lesson") {
          data.append(
            "content",
            form.reading_content ||
              form.transcript ||
              form.sentence ||
              form.example ||
              ""
          );
        }

        // -------------------------------------------------
        // IMAGE
        // -------------------------------------------------

        if (form.image) {
          data.append(
            "image",
            form.image
          );
        }

        // -------------------------------------------------
        // AUDIO
        // -------------------------------------------------

        if (form.audio) {
          data.append(
            "audio",
            form.audio
          );
        }

        // =================================================
        // API
        // =================================================

        const response = editItem
          ? await axios.put(
              `http://localhost:5000/api/fluentia/lessons/${editItem.id}`,
              data
            )
          : await axios.post(
              "http://localhost:5000/api/fluentia/lessons",
              data
            );

        if (response.data.success) {
          setMessage(
            editItem
              ? "Leçon modifiée avec succès !"
              : "Leçon créée avec succès !"
          );

          if (editItem) {
            if (onSaved) {
              onSaved();
            }
          } else {
            resetForm();
          }
        }
      } catch (error) {
        console.error(
          "Erreur création contenu :",
          error
        );

        setMessage(
          error.response?.data?.message ||
            "Erreur lors de la création du contenu."
        );
      } finally {
        setLoading(false);
      }
    };

    // =====================================================
    // INPUT STYLE
    // =====================================================

    const inputClass =
      "w-full rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-3 text-sm text-white outline-none placeholder:text-slate-600 focus:border-blue-500/50 focus:bg-white/[0.06] transition";

    // =====================================================
    // LABEL
    // =====================================================

    const FieldLabel = ({
      children,
      required = false,
    }) => (
      <label className="block text-sm font-medium text-slate-300 mb-2">
        {children}

        {required && (
          <span className="text-red-400 ml-1">
            *
          </span>
        )}
      </label>
    );

    // =====================================================
    // RENDER
    // =====================================================

    return (
      <div>

        {/* =================================================
            HEADER
        ================================================= */}

        <div className="mb-8">

          <div className="flex items-center gap-3">

            <div className="w-12 h-12 rounded-2xl bg-blue-500/10 border border-blue-500/10 flex items-center justify-center text-blue-400">

              {isExercise ? (
                <BarChart3 size={23} />
              ) : (
                <BookOpen size={23} />
              )}

            </div>

            <div>

              <p className="text-sm text-blue-400 font-medium">
                Fluentia Content
              </p>

              <h1 className="mt-1 text-3xl font-bold text-white">
                {editItem ? "Edit Content" : title}
              </h1>

            </div>

          </div>

          <p className="mt-3 text-slate-400">
            {editItem ? "Modify the existing Fluentia content." : description}
          </p>

        </div>


        {/* =================================================
            FORM
        ================================================= */}

        <form
          onSubmit={handleSubmit}
          className="rounded-3xl border border-white/10 bg-white/[0.04] backdrop-blur-xl p-5 sm:p-7"
        >

          {/* =================================================
              BASIC INFORMATION
          ================================================= */}

          <div className="mb-8">

            <div className="flex items-center gap-2 mb-5">

              <div className="w-8 h-8 rounded-xl bg-blue-500/10 flex items-center justify-center text-blue-400">
                <Languages size={16} />
              </div>

              <div>

                <h2 className="font-semibold text-white">
                  Basic Information
                </h2>

                <p className="text-xs text-slate-500">
                  Select the language and level.
                </p>

              </div>

            </div>


            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

              {/* LANGUAGE */}

              <div>

                <FieldLabel required>
                  Language
                </FieldLabel>

                <select
                  name="language_id"
                  value={form.language_id}
                  onChange={handleLanguageChange}
                  required
                  className={inputClass}
                >

                  <option value="">
                    Select language
                  </option>

                  {FLUENTIA_LANGUAGES.map((language) => (

                    <option
                      key={language.id}
                      value={language.id}
                      className="bg-slate-900"
                    >
                      {language.name}
                    </option>

                  ))}

                </select>

              </div>


              {/* LEVEL */}

              <div>

                <FieldLabel required>
                  Level
                </FieldLabel>

                <select
                  name="level_id"
                  value={form.level_id}
                  onChange={handleChange}
                  required
                  disabled={!form.language_id}
                  className={inputClass}
                >
                  <option value="">
                    {!form.language_id
                      ? "Select language first"
                      : "Select level"}
                  </option>

                  {levels.map((level) => (
                    <option
                      key={level.id}
                      value={level.id}
                      className="bg-slate-900"
                    >
                      {level.code} - {level.name}
                    </option>
                  ))}
                </select>

              </div>

            </div>

          </div>


          {/* =================================================
              VOCABULARY
          ================================================= */}

          {type === "vocabulary" && (

            <div className="mb-8">

              <SectionTitle
                icon={ClipboardList}
                title="Vocabulary Content"
                description="Create a vocabulary lesson."
                color="blue"
              />

              <div className="space-y-5">

                {/* TITLE */}

                <div>

                  <FieldLabel required>
                    Title
                  </FieldLabel>

                  <input
                    type="text"
                    name="title"
                    value={form.title}
                    onChange={handleChange}
                    placeholder="Example: Greetings and basic expressions"
                    required
                    className={inputClass}
                  />

                </div>


                {/* WORD + TRANSLATION */}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

                  {/* WORD */}

                  <div>

                    <FieldLabel required>
                      Word
                    </FieldLabel>

                    <input
                      type="text"
                      name="word"
                      value={form.word}
                      onChange={handleChange}
                      placeholder="Example: Hello"
                      required
                      className={inputClass}
                    />

                  </div>


                  {/* TRANSLATION */}

                  <div>

                    <FieldLabel required>
                      Translation
                    </FieldLabel>

                    <input
                      type="text"
                      name="translation"
                      value={form.translation}
                      onChange={handleChange}
                      placeholder="Example: Bonjour"
                      required
                      className={inputClass}
                    />

                  </div>

                </div>

                {/* PRONUNCIATION + PHONETIC */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

                  {/* PRONUNCIATION */}
                  <div>
                    <FieldLabel>
                      Pronunciation
                    </FieldLabel>

                    <input
                      type="text"
                      name="pronunciation"
                      value={form.pronunciation}
                      onChange={handleChange}
                      placeholder="Example: heh-LOH"
                      className={inputClass}
                    />
                  </div>

                  {/* PHONETIC */}
                  <div>
                    <FieldLabel>
                      Phonetic / IPA
                    </FieldLabel>

                    <input
                      type="text"
                      name="phonetic"
                      value={form.phonetic}
                      onChange={handleChange}
                      placeholder="Example: /həˈloʊ/"
                      className={inputClass}
                    />
                  </div>

                </div>

                {/* EXAMPLE SENTENCE */}
                <div>
                  <FieldLabel>
                    Example Sentence
                  </FieldLabel>

                  <textarea
                    name="example_sentence"
                    value={form.example_sentence}
                    onChange={handleChange}
                    placeholder="Example: Hello, how are you today?"
                    rows={3}
                    className={`${inputClass} resize-y`}
                  />
                </div>

              </div>

            </div>

          )}


          {/* =================================================
              GRAMMAR
          ================================================= */}

          {type === "grammar" && (

            <div className="mb-8">

              <SectionTitle
                icon={Sparkles}
                title="Grammar Content"
                description="Create the grammar lesson."
                color="purple"
              />

              <div className="space-y-5">

                <div>

                  <FieldLabel required>
                    Title
                  </FieldLabel>

                  <input
                    type="text"
                    name="title"
                    value={form.title}
                    onChange={handleChange}
                    placeholder="Example: Basic sentence structure"
                    required
                    className={inputClass}
                  />

                </div>


                <div>

                  <FieldLabel required>
                    Description
                  </FieldLabel>

                  <textarea
                    name="description"
                    value={form.description}
                    onChange={handleChange}
                    placeholder="Learn how to build simple and correct sentences in English."
                    rows={4}
                    required
                    className={`${inputClass} resize-y`}
                  />

                </div>


                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

                  <div>

                    <FieldLabel>
                      Formul
                    </FieldLabel>

                    <input
                      type="text"
                      name="formul"
                      value={form.formul}
                      onChange={handleChange}
                      placeholder="Subject + Verb + Object"
                      className={inputClass}
                    />

                  </div>


                  <div>

                    <FieldLabel>
                      Example
                    </FieldLabel>

                    <input
                      type="text"
                      name="example"
                      value={form.example}
                      onChange={handleChange}
                      placeholder="She takes the bottle"
                      className={inputClass}
                    />

                  </div>

                </div>

              </div>

            </div>

          )}


          {/* =================================================
              LISTENING
          ================================================= */}

          {type === "listening" && (

            <div className="mb-8">

              <SectionTitle
                icon={Headphones}
                title="Listening Content"
                description="Create a listening comprehension lesson."
                color="cyan"
              />

              <div className="space-y-5">

                <div>

                  <FieldLabel required>
                    Title
                  </FieldLabel>

                  <input
                    type="text"
                    name="title"
                    value={form.title}
                    onChange={handleChange}
                    placeholder="Example: Listen and understand"
                    required
                    className={inputClass}
                  />

                </div>


                <div>

                  <FieldLabel required>
                    Description
                  </FieldLabel>

                  <textarea
                    name="description"
                    value={form.description}
                    onChange={handleChange}
                    placeholder="Listen to the sentence and understand the meaning."
                    rows={3}
                    required
                    className={`${inputClass} resize-y`}
                  />

                </div>


                <div>

                  <FieldLabel>
                    Transcript / Content
                  </FieldLabel>

                  <textarea
                    name="transcript"
                    value={form.transcript}
                    onChange={handleChange}
                    placeholder="Write the transcript or listening content here..."
                    rows={7}
                    className={`${inputClass} resize-y`}
                  />

                </div>

              </div>

            </div>

          )}


          {/* =================================================
              SPEAKING
          ================================================= */}

          {type === "speaking" && (

            <div className="mb-8">

              <SectionTitle
                icon={Mic2}
                title="Speaking Content"
                description="Create a speaking practice lesson."
                color="emerald"
              />

              <div className="space-y-5">

                {/* TITLE */}

                <div>

                  <FieldLabel required>
                    Title
                  </FieldLabel>

                  <input
                    type="text"
                    name="title"
                    value={form.title}
                    onChange={handleChange}
                    placeholder="Example: Greetings conversation"
                    required
                    className={inputClass}
                  />

                </div>


                {/* SENTENCE */}

                <div>

                  <FieldLabel required>
                    Sentence
                  </FieldLabel>

                  <textarea
                    name="sentence"
                    value={form.sentence}
                    onChange={handleChange}
                    placeholder="Example: Hello, how are you?"
                    rows={3}
                    required
                    className={`${inputClass} resize-y`}
                  />

                </div>

              </div>

            </div>

          )}


          {/* =================================================
              READING
          ================================================= */}

          {type === "reading" && (

            <div className="mb-8">

              <SectionTitle
                icon={Eye}
                title="Reading Content"
                description="Create a reading comprehension lesson."
                color="orange"
              />

              <div className="space-y-5">

                <div>

                  <FieldLabel required>
                    Title
                  </FieldLabel>

                  <input
                    type="text"
                    name="title"
                    value={form.title}
                    onChange={handleChange}
                    placeholder="Example: A new language journey"
                    required
                    className={inputClass}
                  />

                </div>


                <div>

                  <FieldLabel required>
                    Text / Content
                  </FieldLabel>

                  <textarea
                    name="reading_content"
                    value={form.reading_content}
                    onChange={handleChange}
                    placeholder="Learning a new language is a journey..."
                    rows={10}
                    required
                    className={`${inputClass} resize-y`}
                  />

                </div>


                <div>

                  <FieldLabel>
                    Description
                  </FieldLabel>

                  <textarea
                    name="description"
                    value={form.description}
                    onChange={handleChange}
                    placeholder="Description of the reading lesson..."
                    rows={3}
                    className={`${inputClass} resize-y`}
                  />

                </div>

              </div>

            </div>

          )}


          {/* =================================================
              GENERIC LESSON
          ================================================= */}

          {type === "lesson" && (

            <div className="mb-8">

              <SectionTitle
                icon={BookOpen}
                title="Lesson Information"
                description="Create a general Fluentia lesson."
                color="blue"
              />

              <div className="space-y-5">

                <div>

                  <FieldLabel required>
                    Title
                  </FieldLabel>

                  <input
                    type="text"
                    name="title"
                    value={form.title}
                    onChange={handleChange}
                    placeholder="Example: Introducing Yourself"
                    required
                    className={inputClass}
                  />

                </div>


                <div>

                  <FieldLabel>
                    Description
                  </FieldLabel>

                  <textarea
                    name="description"
                    value={form.description}
                    onChange={handleChange}
                    rows={3}
                    className={`${inputClass} resize-y`}
                  />

                </div>


                <div>

                  <FieldLabel required>
                    Content
                  </FieldLabel>

                  <textarea
                    name="reading_content"
                    value={form.reading_content}
                    onChange={handleChange}
                    rows={8}
                    required
                    className={`${inputClass} resize-y`}
                  />

                </div>

              </div>

            </div>

          )}


          {/* =================================================
              EXERCISE VOCABULARY / GRAMMAR / LISTENING
          ================================================= */}

          {isExercise &&
            (
              exerciseType === "vocabulary" ||
              exerciseType === "grammar" ||
              exerciseType === "listening"
            ) && (

              <div className="mb-8">

                <SectionTitle
                  icon={
                    exerciseType === "vocabulary"
                      ? ClipboardList
                      : exerciseType === "grammar"
                      ? Sparkles
                      : Headphones
                  }
                  title={`${exerciseType.charAt(0).toUpperCase() + exerciseType.slice(1)} Exercise`}
                  description="Create a question with multiple answers."
                  color="purple"
                />

                <div className="space-y-5">

                  {/* QUESTION */}

                  <div>

                    <FieldLabel required>
                      Question
                    </FieldLabel>

                    <textarea
                      name="question"
                      value={form.question}
                      onChange={handleChange}
                      placeholder={
                        exerciseType === "vocabulary"
                          ? "Example: What does 'Hello' mean?"
                          : exerciseType === "grammar"
                          ? "Example: Choose the correct sentence."
                          : "Example: Listen and choose the correct answer."
                      }
                      rows={3}
                      required
                      className={`${inputClass} resize-y`}
                    />

                  </div>


                  {/* ANSWERS */}

                  <div>

                    <FieldLabel required>
                      Answers
                    </FieldLabel>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

                      {form.answers.map(
                        (answer, index) => (

                          <div
                            key={index}
                            className="relative"
                          >

                            <input
                              type="text"
                              value={answer}
                              onChange={(event) =>
                                handleAnswerChange(
                                  index,
                                  event.target.value
                                )
                              }
                              placeholder={`Answer ${index + 1}`}
                              required
                              className={inputClass}
                            />

                          </div>

                        )
                      )}

                    </div>

                  </div>


                  {/* CORRECT ANSWER */}

                  <div>

                    <FieldLabel required>
                      Correct Answer
                    </FieldLabel>

                    <select
                      name="correct_answer"
                      value={form.correct_answer}
                      onChange={handleChange}
                      required
                      className={inputClass}
                    >

                      <option value="">
                        Select correct answer
                      </option>

                      {form.answers
                        .filter(
                          (answer) =>
                            answer.trim() !== ""
                        )
                        .map(
                          (answer, index) => (

                            <option
                              key={`${answer}-${index}`}
                              value={answer}
                              className="bg-slate-900"
                            >
                              {answer}
                            </option>

                          )
                        )}

                    </select>

                  </div>

                </div>

              </div>
            )}


          {/* =================================================
              EXERCISE SPEAKING
          ================================================= */}

          {type === "exercise-speaking" && (

            <div className="mb-8">

              <SectionTitle
                icon={Mic2}
                title="Speaking Exercise"
                description="Create a speaking exercise."
                color="emerald"
              />

              <div>

                <FieldLabel required>
                  Sentence
                </FieldLabel>

                <textarea
                  name="sentence"
                  value={form.sentence}
                  onChange={handleChange}
                  placeholder="Example: Hello, how are you?"
                  rows={4}
                  required
                  className={`${inputClass} resize-y`}
                />

              </div>

            </div>

          )}


          {/* =================================================
              LESSON SETTINGS
          ================================================= */}

          {/* {!isExercise && (

            <div className="mb-8">

              <SectionTitle
                icon={Settings}
                title="Lesson Settings"
                description="Configure the lesson order and duration."
                color="cyan"
              />

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

                <div>

                  <FieldLabel>
                    Lesson Order
                  </FieldLabel>

                  <input
                    type="number"
                    name="order_index"
                    min="1"
                    value={form.order_index}
                    onChange={handleChange}
                    className={inputClass}
                  />

                </div>


                <div>

                  <FieldLabel>
                    Duration (minutes)
                  </FieldLabel>

                  <input
                    type="number"
                    name="duration"
                    min="1"
                    value={form.duration}
                    onChange={handleChange}
                    placeholder="15"
                    className={inputClass}
                  />

                </div>

              </div>

            </div>

          )} */}


          {/* =================================================
              MEDIA
          ================================================= */}

          <div className="mb-8">

            <SectionTitle
              icon={Upload}
              title="Media"
              description="Add the lesson image and audio."
              color="pink"
            />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

              {/* IMAGE */}

              <div>

                <FieldLabel>
                  Lesson Image
                </FieldLabel>

                <input
                  type="file"
                  name="image"
                  accept="image/*"
                  onChange={handleChange}
                  className="w-full rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-3 text-sm text-slate-400 file:mr-4 file:rounded-xl file:border-0 file:bg-blue-500/10 file:px-4 file:py-2 file:text-sm file:text-blue-400"
                />

              </div>


              {/* AUDIO */}

              <div>

                <FieldLabel>
                  Audio
                </FieldLabel>

                <input
                  type="file"
                  name="audio"
                  accept="audio/*"
                  onChange={handleChange}
                  className="w-full rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-3 text-sm text-slate-400 file:mr-4 file:rounded-xl file:border-0 file:bg-purple-500/10 file:px-4 file:py-2 file:text-sm file:text-purple-400"
                />

              </div>

            </div>

          </div>


          {/* =================================================
              TYPE
          ================================================= */}

          <input
            type="hidden"
            name="type"
            value={type}
          />


          {/* =================================================
              MESSAGE
          ================================================= */}

          {message && (

            <div
              className={`
                mb-5
                rounded-2xl
                border
                px-4
                py-3
                text-sm
                ${
                  message.toLowerCase().includes("erreur")
                    ? "border-red-500/20 bg-red-500/10 text-red-400"
                    : "border-emerald-500/20 bg-emerald-500/10 text-emerald-400"
                }
              `}
            >
              {message}
            </div>

          )}


          {/* =================================================
              ACTIONS
          ================================================= */}

          <div className="flex flex-col sm:flex-row gap-3 justify-end border-t border-white/10 pt-6">

            <button
              type="button"
              onClick={resetForm}
              disabled={loading}
              className="inline-flex items-center justify-center gap-2 rounded-2xl border border-white/10 bg-white/[0.03] px-5 py-3 text-sm font-medium text-slate-300 hover:bg-white/[0.06] hover:text-white transition disabled:opacity-50"
            >

              <Trash2 size={17} />

              Clear

            </button>

            {editItem && onClose && (
              <button
                type="button"
                onClick={onClose}
                disabled={loading}
                className="
                  inline-flex
                  items-center
                  justify-center
                  gap-2
                  px-6
                  py-3
                  rounded-2xl
                  border
                  border-white/10
                  bg-white/[0.04]
                  hover:bg-white/[0.08]
                  text-slate-300
                  hover:text-white
                  font-semibold
                  transition
                "
              >
                Cancel
              </button>
            )}


            {/* <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-blue-500 to-purple-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-500/10 hover:scale-[1.01] transition disabled:opacity-50 disabled:hover:scale-100"
            >

              {loading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Creating...
                </>
              ) : (
                <>
                  <Save size={17} />

                  {isExercise
                    ? "Create Exercise"
                    : "Create Lesson"}
                </>
              )}

            </button> */}
            <button type="submit" disabled={loading}
              className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-2xl bg-blue-500 hover:bg-blue-400 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold transition">
              <Save size={17} />

              {loading ? "Saving..." : editItem ? "Save Changes" : "Create Content"}
            </button>

          </div>

        </form>

      </div>
    );
  }


  // =====================================================
  // FORM SECTION TITLE
  // =====================================================

  function SectionTitle({
    icon: Icon,
    title,
    description,
    color = "blue",
  }) {
    const colors = {
      blue: {
        bg: "bg-blue-500/10",
        text: "text-blue-400",
      },
      purple: {
        bg: "bg-purple-500/10",
        text: "text-purple-400",
      },
      cyan: {
        bg: "bg-cyan-500/10",
        text: "text-cyan-400",
      },
      emerald: {
        bg: "bg-emerald-500/10",
        text: "text-emerald-400",
      },
      orange: {
        bg: "bg-orange-500/10",
        text: "text-orange-400",
      },
      pink: {
        bg: "bg-pink-500/10",
        text: "text-pink-400",
      },
    };

    const config = colors[color] || colors.blue;

    return (
      <div className="flex items-center gap-2 mb-5">

        <div
          className={`
            w-8
            h-8
            rounded-xl
            ${config.bg}
            flex
            items-center
            justify-center
            ${config.text}
          `}
        >
          <Icon size={16} />
        </div>

        <div>

          <h2 className="font-semibold text-white">
            {title}
          </h2>

          <p className="text-xs text-slate-500">
            {description}
          </p>

        </div>

      </div>
    );
  }


  // =====================================================
  // ANALYTICS STAT CARD
  // =====================================================

  function AnalyticsStatCard({
    title,
    value,
    description,
    icon: Icon,
    iconClass,
  }) {
    return (
      <motion.div
        whileHover={{ y: -4 }}
        className="
          relative
          overflow-hidden
          rounded-3xl
          border border-white/10
          bg-white/[0.045]
          backdrop-blur-xl
          p-5
          shadow-xl
          shadow-black/10
        "
      >

        <div className="
          absolute
          -right-10
          -top-10
          w-28 h-28
          rounded-full
          bg-blue-500/5
          blur-2xl
        " />

        <div className="
          relative
          flex
          items-start
          justify-between
          gap-4
        ">

          <div className="min-w-0">

            <p className="
              text-sm
              font-medium
              text-slate-400
            ">
              {title}
            </p>

            <p className="
              mt-2
              text-3xl
              font-bold
              tracking-tight
              text-white
            ">
              {value}
            </p>

            <p className="
              mt-2
              text-xs
              text-slate-500
              truncate
            ">
              {description}
            </p>

          </div>

          <div className={`
            shrink-0
            w-12 h-12
            rounded-2xl
            flex
            items-center
            justify-center
            ${iconClass}
          `}>
            <Icon size={21} />
          </div>

        </div>

      </motion.div>
    );
  }


  // =====================================================
  // ANALYTICS PANEL
  // =====================================================

  function AnalyticsPanel({
    title,
    description,
    icon: Icon,
    iconClass,
    children,
  }) {
    return (
      <div className="
        rounded-3xl
        border border-white/10
        bg-white/[0.04]
        backdrop-blur-xl
        p-5
        sm:p-6
        shadow-xl
        shadow-black/10
      ">

        <div className="
          flex
          items-center
          gap-3
          mb-6
        ">

          <div className={`
            w-11 h-11
            rounded-2xl
            flex
            items-center
            justify-center
            ${iconClass}
          `}>
            <Icon size={19} />
          </div>

          <div>

            <h2 className="
              text-base
              sm:text-lg
              font-bold
              text-white
            ">
              {title}
            </h2>

            <p className="
              mt-1
              text-xs
              sm:text-sm
              text-slate-500
            ">
              {description}
            </p>

          </div>

        </div>

        {children}

      </div>
    );
  }


  // =====================================================
  // ANALYTICS DONUT
  // =====================================================

  function AnalyticsDonut({
    data,
    total,
  }) {
    const values = data.map(
      (item) => Number(item.value) || 0
    );

    const sum =
      values.reduce(
        (acc, value) => acc + value,
        0
      ) || 1;

    const colors = [
      "#3b82f6",
      "#8b5cf6",
      "#06b6d4",
      "#22c55e",
      "#f59e0b",
    ];

    let current = 0;

    const gradientParts = data.map(
      (item, index) => {
        const value =
          Number(item.value) || 0;

        const start =
          (current / sum) * 360;

        current += value;

        const end =
          (current / sum) * 360;

        return `${colors[index]} ${start}deg ${end}deg`;
      }
    );

    const background =
      gradientParts.length
        ? `conic-gradient(${gradientParts.join(
            ", "
          )})`
        : "conic-gradient(#334155 0deg 360deg)";

    return (
      <div className="
        flex
        justify-center
        items-center
      ">

        <div
          className="
            relative
            w-[8rem] h-[8rem]
            rounded-full
            flex
            items-center
            justify-center
          "
          style={{
            background,
          }}
        >

          <div className="
            w-28 h-28
            rounded-full
            bg-slate-950
            border
            border-white/10
            flex
            flex-col
            items-center
            justify-center
            shadow-inner
          ">

            <span className="
              text-2xl
              font-bold
              text-white
            ">
              {Number(total || 0).toLocaleString()}
            </span>

            <span className="
              mt-1
              text-[11px]
              text-slate-500
            ">
              total
            </span>

          </div>

        </div>

      </div>
    );
  }


  // =====================================================
  // EMPTY ANALYTICS
  // =====================================================

  function EmptyAnalytics() {
    return (
      <div className="
        py-10
        text-center
        text-sm
        text-slate-500
      ">
        Aucune donnée disponible.
      </div>
    );
  }

  // =====================================================
  // DASHBOARD CARD
  // =====================================================

  function DashboardCard({
    title,
    value,
    icon: Icon,
  }) {
    return (
      <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-white/[0.04] backdrop-blur-xl p-5">

        <div className="flex items-start justify-between">

          <div>

            <p className="text-sm text-slate-400">
              {title}
            </p>

            <p className="mt-2 text-3xl font-bold text-white">
              {value}
            </p>

          </div>


          <div className="w-11 h-11 rounded-2xl bg-blue-500/10 flex items-center justify-center text-blue-400">
            <Icon size={20} />
          </div>

        </div>

      </div>
    );
  }


  // =====================================================
  // USER FILTER
  // =====================================================

  function UserFilter({
    value,
    onChange,
    options,
    label,
  }) {
    return (
      <div className="relative">

        <label className="
          block
          mb-2
          text-[11px]
          uppercase
          tracking-widest
          text-slate-600
          font-semibold
        ">
          {label}
        </label>

        <div className="relative">

          <select
            value={value}
            onChange={(event) =>
              onChange(event.target.value)
            }
            className="
              appearance-none
              w-full
              h-11
              px-4
              pr-10
              rounded-xl
              border
              border-white/10
              bg-black/20
              text-sm
              text-slate-300
              outline-none
              focus:border-blue-400/30
              transition
            "
          >

            {options.map((option) => (
              <option
                key={option}
                value={option}
                className="bg-slate-900"
              >
                {option}
              </option>
            ))}

          </select>

          <ChevronDown
            size={15}
            className="
              pointer-events-none
              absolute
              right-3
              top-1/2
              -translate-y-1/2
              text-slate-500
            "
          />

        </div>

      </div>
    );
  }


  // =====================================================
  // USER MINI STAT
  // =====================================================

  function UserMiniStat({
    label,
    value,
    icon: Icon,
  }) {
    return (
      <motion.div
        whileHover={{ y: -2 }}
        className="
          p-4
          rounded-2xl
          border
          border-white/10
          bg-white/[0.025]
        "
      >

        <div className="
          flex
          items-center
          justify-between
        ">

          <Icon
            size={17}
            className="text-blue-400"
          />

          <span className="
            text-xl
            font-bold
            text-white
          ">
            {value}
          </span>

        </div>

        <p className="
          mt-2
          text-xs
          text-slate-500
        ">
          {label}
        </p>

      </motion.div>
    );
  }


  // =====================================================
  // USER DETAIL ROW
  // =====================================================

  function UserDetailRow({
    label,
    value,
  }) {
    return (
      <div className="
        px-5
        py-4
        flex
        items-center
        justify-between
        border-b
        border-white/5
        last:border-b-0
      ">

        <span className="
          text-xs
          text-slate-500
        ">
          {label}
        </span>

        <span className="
          text-sm
          font-medium
          text-slate-200
        ">
          {value}
        </span>

      </div>
    );
  }

  // =====================================================
  // PLACEHOLDER
  // =====================================================

  function Placeholder({
    title,
    description,
    icon: Icon,
  }) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">

        <div className="text-center">

          <div className="mx-auto w-16 h-16 rounded-3xl bg-blue-500/10 border border-blue-500/10 flex items-center justify-center text-blue-400">

            <Icon size={28} />

          </div>


          <h2 className="mt-5 text-2xl font-bold text-white">
            {title}
          </h2>


          <p className="mt-2 max-w-md text-slate-400">
            {description}
          </p>

        </div>

      </div>
    );
  }

  // =====================================================
  // ADMIN EXERCISE PREVIEW
  // =====================================================

  function AdminExercisePreview({
    type,
    icon: Icon,
    color,
    exerciseFilters,
    updateExerciseFilter,
    loading,
    exercise,
    onEdit,
    language,
    level,
    question,
    answers = [],
    correctAnswer,
    listening = false,
    speaking = false,
    sentence,
    audioUrl,
    showFilters = true,
  }) {

    const colorConfig = {
      blue: {
        iconBg: "bg-blue-500/10",
        iconText: "text-blue-400",
        progress: "from-blue-500 to-cyan-400",
        button: "bg-blue-500 hover:bg-blue-400",
        selected:
          "border-blue-400/50 bg-blue-500/10 text-blue-300",
      },

      purple: {
        iconBg: "bg-purple-500/10",
        iconText: "text-purple-400",
        progress: "from-purple-500 to-pink-400",
        button: "bg-purple-500 hover:bg-purple-400",
        selected:
          "border-purple-400/50 bg-purple-500/10 text-purple-300",
      },

      cyan: {
        iconBg: "bg-cyan-500/10",
        iconText: "text-cyan-400",
        progress: "from-cyan-500 to-blue-400",
        button: "bg-cyan-500 hover:bg-cyan-400",
        selected:
          "border-cyan-400/50 bg-cyan-500/10 text-cyan-300",
      },

      emerald: {
        iconBg: "bg-emerald-500/10",
        iconText: "text-emerald-400",
        progress: "from-emerald-500 to-cyan-400",
        button: "bg-emerald-500 hover:bg-emerald-400",
        selected:
          "border-emerald-400/50 bg-emerald-500/10 text-emerald-300",
      },
    }[color] || {
      iconBg: "bg-blue-500/10",
      iconText: "text-blue-400",
      progress: "from-blue-500 to-cyan-400",
      button: "bg-blue-500 hover:bg-blue-400",
      selected:
        "border-blue-400/50 bg-blue-500/10 text-blue-300",
    };

    const currentFilters = exerciseFilters?.[type] || {
      language: "",
      level: "",
      search: "",
    };

    return (
      <div className="">

        {/* =================================================
            HEADER
        ================================================= */}
        {showFilters && (
          <div className="flex flex-col xl:flex-row xl:items-center gap-5 mb-8">

            {/* =================================================
                TITLE
            ================================================= */}

            <div className="flex items-center gap-3 shrink-0">

              <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${colorConfig.iconBg}`}>
                <Icon size={22} className={colorConfig.iconText}/>
              </div>

              <div>

                <h3 className="text-2xl font-bold text-white">
                  {type} Exercise
                </h3>

                <p className="text-sm text-slate-500">
                  Preview interactive {type.toLowerCase()} exercises.
                </p>

              </div>

            </div>


            {/* =================================================
              FILTERS
              IMPORTANT :
              Ces filtres sont TOUJOURS affichés.
              Ils ne dépendent PAS de exercise.
            ================================================= */}

            <div className="flex flex-col sm:flex-row gap-2 w-full xl:flex-1 xl:ml-auto">

              {/* =================================================
                  LANGUAGE
              ================================================= */}

              <select
                value={currentFilters.language}
                onChange={(e) =>
                  updateExerciseFilter(
                    type,
                    "language",
                    e.target.value
                  )
                }
                className="
                  h-10
                  px-3
                  rounded-xl
                  border
                  border-white/10
                  bg-slate-900/70
                  text-sm
                  text-slate-300
                  outline-none
                  focus:border-purple-400/40
                  transition
                  sm:min-w-[140px]
                "
              >

                <option value="">
                  All languages
                </option>

                <option value="English">
                  English
                </option>

                <option value="French">
                  French
                </option>

                <option value="Spanish">
                  Spanish
                </option>

                <option value="Chinese">
                  Chinese
                </option>

              </select>


              {/* =================================================
                  LEVEL
              ================================================= */}

              <select
                value={currentFilters.level}
                onChange={(e) =>
                  updateExerciseFilter(
                    type,
                    "level",
                    e.target.value
                  )
                }
                className="
                  h-10
                  px-3
                  rounded-xl
                  border
                  border-white/10
                  bg-slate-900/70
                  text-sm
                  text-slate-300
                  outline-none
                  focus:border-purple-400/40
                  transition
                  sm:min-w-[120px]
                "
              >

                <option value="">
                  All levels
                </option>

                <option value="A1">A1</option>
                <option value="A2">A2</option>
                <option value="B1">B1</option>
                <option value="B2">B2</option>
                <option value="C1">C1</option>
                <option value="C2">C2</option>

                <option value="HSK1">HSK1</option>
                <option value="HSK2">HSK2</option>
                <option value="HSK3">HSK3</option>
                <option value="HSK4">HSK4</option>
                <option value="HSK5">HSK5</option>
                <option value="HSK6">HSK6</option>

              </select>


              {/* =================================================
                  SEARCH
              ================================================= */}

              <div className="relative flex-1">

                <Search
                  size={16}
                  className="
                    absolute
                    left-3
                    top-1/2
                    -translate-y-1/2
                    text-slate-500
                  "
                />

                <input
                  type="text"
                  value={currentFilters.search}
                  onChange={(e) =>
                    updateExerciseFilter(
                      type,
                      "search",
                      e.target.value
                    )
                  }
                  placeholder={`Search ${type.toLowerCase()} exercises...`}
                  className="
                    w-full
                    h-10
                    pl-9
                    pr-3
                    rounded-xl
                    border
                    border-white/10
                    bg-slate-900/70
                    text-sm
                    text-white
                    placeholder:text-slate-600
                    outline-none
                    focus:border-purple-400/40
                    transition
                  "
                />

              </div>

            </div>

          </div>
        )}


        {/* =================================================
            CONTENT

            IMPORTANT :
            Cette partie est séparée des filtres.
            Même si exercise === null,
            les filtres restent affichés au-dessus.
        ================================================= */}


        {/* =================================================
            LOADING
        ================================================= */}

        {loading ? (

          <div className="p-8 rounded-2xl border border-white/10 bg-slate-900/40">

            <div className="flex items-center justify-center py-10 gap-3 text-slate-400">

              <div className="w-5 h-5 border-2 border-purple-400/30 border-t-purple-400 rounded-full animate-spin"/>

              <span className="text-sm">
                Loading {type.toLowerCase()} exercise...
              </span>

            </div>

          </div>


        ) : !exercise ? (

          /* =================================================
              NO EXERCISE

              LES FILTRES SONT DÉJÀ AFFICHÉS AU-DESSUS.
          ================================================= */

          <div className="p-8 rounded-2xl border border-white/10 bg-slate-900/40 text-center">

            <Search
              size={34}
              className="mx-auto text-slate-600 mb-4"
            />

            <h3 className="text-lg font-semibold text-white">
              No {type.toLowerCase()} exercise found
            </h3>

            <p className="text-sm text-slate-500 mt-2">
              Try changing your language, level or search.
            </p>

          </div>


        ) : speaking ? (

          /* =================================================
              SPEAKING
          ================================================= */

          <div className="text-center p-10 rounded-2xl border border-white/10 bg-slate-900/40">

            <p className={` text-xs ${colorConfig.iconText} uppercase tracking-widest font-semibold`}>
              {language && level ? `${language} ${level}` : "Language + Level"}
            </p>

            <p className="text-sm text-slate-500 mt-4">
              Repeat this sentence
            </p>

            <p className=" text-2xl sm:text-3xl font-semibold text-white mt-4">
              {sentence || "No sentence available."}
            </p>

            <button
              type="button"
              disabled={!audioUrl}
              onClick={() => {

                if (audioUrl) {
                  const audio = new Audio(audioUrl);
                  audio.play();
                }

              }}
              className={`
                mt-7
                w-16
                h-16
                rounded-full
                ${colorConfig.iconBg}
                border
                border-emerald-400/20
                ${colorConfig.iconText}
                hover:bg-emerald-500/20
                transition
                flex
                items-center
                justify-center
                mx-auto
                ${
                  !audioUrl
                    ? "opacity-50 cursor-not-allowed"
                    : ""
                }
              `}
            >

              <Volume2 size={24} />

            </button>

            <div className="mt-7">

              <button
                type="button"
                className={`
                  px-6
                  py-3
                  rounded-xl
                  font-semibold
                  ${colorConfig.iconBg}
                  ${colorConfig.iconText}
                  border
                  border-emerald-400/20
                  hover:bg-emerald-500/20
                  transition
                `}
              >
                Start speaking
              </button>

              {onEdit && (
                <button
                  type="button"
                  onClick={onEdit}
                  className="
                    mt-5
                    inline-flex
                    items-center
                    gap-2
                    px-5
                    py-2.5
                    rounded-xl
                    border
                    border-white/10
                    bg-white/5
                    hover:bg-white/10
                    text-slate-300
                    hover:text-white
                    transition
                    text-sm
                    font-semibold
                  "
                >
                  <Pencil size={15} />
                  Edit
                </button>
              )}

            </div>

            <p className="text-xs text-slate-600 mt-5">
              Speech recognition will be available
              in the learner interface.
            </p>

          </div>


        ) : (

          /* =================================================
              STANDARD EXERCISE
          ================================================= */

          <div className="p-6 rounded-2xl border border-white/10 bg-slate-900/40">

            {/* LANGUAGE + LEVEL */}

            <p
              className={`
                text-xs
                ${colorConfig.iconText}
                uppercase
                tracking-widest
                font-semibold
              `}
            >
              {language || "Unknown language"}
              {" "}
              {level || "Unknown level"}
            </p>


            {/* QUESTION */}

            <h4
              className="
                text-xl
                font-bold
                text-white
                mt-3
              "
            >
              {question || "No question available."}
            </h4>


            {/* LISTENING PLAYER */}

            {listening && (

              <div
                className="
                  flex
                  flex-col
                  items-center
                  justify-center
                  py-6
                "
              >

                <button
                  type="button"
                  onClick={() => {

                    if (audioUrl) {
                      const audio = new Audio(audioUrl);
                      audio.play();
                    }

                  }}
                  disabled={!audioUrl}
                  className={`
                    w-20
                    h-20
                    rounded-full
                    ${colorConfig.iconBg}
                    border
                    border-cyan-400/20
                    ${colorConfig.iconText}
                    hover:bg-cyan-500/20
                    transition
                    flex
                    items-center
                    justify-center
                    ${
                      !audioUrl
                        ? "opacity-50 cursor-not-allowed"
                        : ""
                    }
                  `}
                >

                  <Volume2 size={30} />

                </button>

                <p className="text-xs text-slate-500 mt-4">
                  {audioUrl
                    ? "Press the button to listen."
                    : "No audio available."
                  }
                </p>

              </div>

            )}


            {/* ANSWERS */}

            <div
              className="
                grid
                sm:grid-cols-2
                gap-3
                mt-6
              "
            >

              {answers.length > 0 ? (

                answers.map((answer, index) => {

                  const isCorrect =
                    answer === correctAnswer;

                  return (

                    <button
                      key={`${answer}-${index}`}
                      type="button"
                      className={`
                        p-4
                        rounded-xl
                        border
                        text-white
                        transition-all
                        ${
                          isCorrect
                            ? `
                              border-emerald-400/50
                              bg-emerald-500/10
                              text-emerald-300
                            `
                            : `
                              border-white/10
                              bg-white/5
                              text-white
                              hover:border-blue-400/30
                              hover:bg-white/10
                            `
                        }
                      `}
                    >
                      {answer}
                    </button>

                  );

                })

              ) : (

                <div
                  className="
                    sm:col-span-2
                    p-4
                    rounded-xl
                    border
                    border-white/10
                    bg-white/[0.03]
                    text-center
                  "
                >

                  <p className="text-sm text-slate-500">
                    No answers available.
                  </p>

                </div>

              )}

            </div>


            {/* ACTION */}

            <div className="flex justify-end gap-3 mt-6">
              <button
                type="button"
                onClick={onEdit}
                className="
                  inline-flex
                  items-center
                  gap-2
                  px-5
                  py-3
                  rounded-xl
                  border
                  border-white/10
                  bg-white/5
                  hover:bg-white/10
                  text-slate-300
                  hover:text-white
                  font-semibold
                  transition
                "
              >
                <Pencil size={17} />
                Edit
              </button>

              <button
                type="button"
                className={`
                  inline-flex
                  items-center
                  gap-2
                  px-6
                  py-3
                  rounded-xl
                  ${colorConfig.button}
                  text-white
                  font-semibold
                  transition
                `}
              >
                <CheckCircle2 size={17} />
                Preview exercise
              </button>
            </div>

          </div>

        )}

      </div>
    );
  }


  // =====================================================
  // FLUENTIA ADMIN PORTAL - LOGIN + OTP
  // =====================================================

  function AdminAccess({ onAuthenticated }) {
    const [step, setStep] = useState("login");
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [otp, setOtp] = useState("");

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
            password,
          }
        );

        if (response.data.requiresOTP) {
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

      setLoading(true);

      try {
        const response = await axios.post(
          "http://localhost:5000/api/fluentia/admin-auth/verify-otp",
          {
            email: email.trim().toLowerCase(),
            otp,
          }
        );

        const { token } = response.data;

        if (!token) {
          throw new Error("Token administrateur absent.");
        }

        sessionStorage.setItem("fluentiaAdminToken", token);

        onAuthenticated();

      } catch (err) {
        setError(
          err.response?.data?.message ||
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

          <div className="rounded-3xl border border-white/10 bg-white/[0.06] backdrop-blur-2xl p-7 shadow-2xl">

            <div className="mb-7">

              <p className="text-xs uppercase tracking-[0.2em] text-cyan-400 font-semibold mb-2">
                {step === "login"
                  ? "Administrator access"
                  : "Two-factor authentication"}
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
                      {showPassword
                        ? <EyeOff size={19} />
                        : <Eye size={19} />}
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


  // =====================================================
  // MAIN ADMIN DASHBOARD - AUTHENTICATION GUARD
  // =====================================================

  // =====================================================
  // ADMIN AUTHENTICATION GUARD
  // =====================================================

  function AdminDashboard() {
    const [authStatus, setAuthStatus] = useState("checking");
    const [showLogoutModal, setShowLogoutModal] = useState(false);
    const [notification, setNotification] = useState(null);
    const [isOnline, setIsOnline] = useState(
      typeof navigator !== "undefined" ? navigator.onLine : true
    );

    const showNotification = (type, message, title) => {
      setNotification({
        type,
        title:
          title ||
          ({
            success: "Success",
            error: "Error",
            warning: "Warning",
            info: "Information",
          }[type] || "Information"),
        message,
      });
    };

    const closeNotification = () => {
      setNotification(null);
    };
    useEffect(() => {
      const handleOffline = () => {
        setIsOnline(false);

        setNotification({
          type: "warning",
          title: "Connexion Internet interrompue",
          message:
            "Vous êtes hors ligne. Les actions nécessitant le serveur Fluentia sont temporairement bloquées.",
        });
      };

      const handleOnline = () => {
        setIsOnline(true);

        setNotification({
          type: "success",
          title: "Connexion rétablie",
          message:
            "Votre navigateur est de nouveau connecté. Vous pouvez reprendre vos actions.",
        });
      };

      const checkInitialConnection = () => {
        if (!navigator.onLine) {
          setIsOnline(false);

          setNotification({
            type: "warning",
            title: "Mode hors ligne",
            message:
              "Aucune connexion Internet détectée. Les actions nécessitant le serveur sont bloquées.",
          });
        }
      };

      window.addEventListener("offline", handleOffline);
      window.addEventListener("online", handleOnline);

      checkInitialConnection();

      return () => {
        window.removeEventListener("offline", handleOffline);
        window.removeEventListener("online", handleOnline);
      };
    }, []);
    const handleAdminLogout = () => {
      setShowLogoutModal(true);
    };
    const confirmAdminLogout = () => {
      sessionStorage.removeItem("fluentiaAdminToken");
      setShowLogoutModal(false);
      setAuthStatus("unauthenticated");
    };

    const cancelAdminLogout = () => {
      setShowLogoutModal(false);
    };

    useEffect(() => {
      let cancelled = false;

      const verifyAdminSession = async () => {
        const token = sessionStorage.getItem("fluentiaAdminToken");

        if (!token) {
          if (!cancelled) {
            setAuthStatus("unauthenticated");
          }
          return;
        }

        try {
          const response = await axios.get(
            "http://localhost:5000/api/fluentia/admin/stats",
            {
              headers: {
                Authorization: `Bearer ${token}`,
              },
            }
          );

          if (!response.data?.success) {
            throw new Error("Session administrateur invalide.");
          }

          if (!cancelled) {
            setAuthStatus("authenticated");
          }
        } catch (error) {
          const status = error.response?.status;

          // Token réellement invalide ou expiré
          if (status === 401 || status === 403) {
            sessionStorage.removeItem("fluentiaAdminToken");

            if (!cancelled) {
              setAuthStatus("unauthenticated");
            }

            return;
          }

          // Erreur réseau, serveur indisponible ou autre erreur
          // temporaire : ne pas supprimer le token Admin.
          if (!cancelled) {
            setAuthStatus("authenticated");
          }

          console.error(
            "Admin session verification failed:",
            error
          );
        }
      };

      verifyAdminSession();

      return () => {
        cancelled = true;
      };
    }, []);

    if (authStatus === "checking") {
      return (
        <div className="min-h-screen bg-slate-950 flex items-center justify-center text-white">
          <div className="text-center">
            <div className="w-10 h-10 border-4 border-cyan-400 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
            <p className="text-slate-400">
              Vérification de la session administrateur...
            </p>
          </div>
        </div>
      );
    }

    if (authStatus === "unauthenticated") {
      return (
        <Navigate
          to="/fluentia/adminPortal"
          replace
        />
      );
    }

    return (
      <>
        {!isOnline && (
          <div className="
            fixed
            bottom-5
            left-5
            right-5
            z-[9998]
            mx-auto
            max-w-3xl
            rounded-2xl
            border
            border-orange-400/30
            bg-orange-500/10
            backdrop-blur-xl
            shadow-2xl
            p-4
          ">
            <div className="flex items-start gap-3">
              <div className="
                flex
                h-10
                w-10
                shrink-0
                items-center
                justify-center
                rounded-xl
                bg-orange-500/15
                text-orange-400
                font-bold
              ">
                !
              </div>

              <div>
                <p className="text-sm font-semibold text-orange-300">
                  Mode hors ligne
                </p>

                <p className="mt-1 text-sm text-orange-200/80">
                  Internet est indisponible. Les requêtes vers le serveur Fluentia sont bloquées jusqu'au rétablissement de la connexion.
                </p>
              </div>
            </div>
          </div>
        )}
        {notification && (<AdminNotification notification={notification} onClose={closeNotification} />)}
        <AdminDashboardContent onLogout={handleAdminLogout} showNotification={showNotification} isOnline={isOnline} />

        {/* FLUENTIA ADMIN LOGOUT MODAL */}
        {showLogoutModal && (
          <div className="
            fixed inset-0 z-[9999]
            flex items-center justify-center
            bg-slate-950/80
            backdrop-blur-md
            p-4
          ">
            <div className="
              relative w-full max-w-md
              overflow-hidden rounded-3xl
              border border-white/10
              bg-slate-900
              shadow-2xl shadow-black/50
            ">

              <div className="
                h-1 w-full
                bg-gradient-to-r
                from-blue-500 via-indigo-500 to-purple-500
              " />

              <div className="p-7">

                <div className="
                  mx-auto mb-5 flex h-16 w-16
                  items-center justify-center
                  rounded-2xl
                  border border-red-400/20
                  bg-red-500/10
                ">
                  <LogOut size={28} className="text-red-400" />
                </div>

                <h2 className="text-center text-xl font-bold text-white">
                  Confirm Logout
                </h2>

                <p className="mt-3 text-center text-sm leading-6 text-slate-400">
                  Are you sure you want to log out of Fluentia Admin?
                </p>

                <p className="mt-2 text-center text-xs text-slate-500">
                  Your administrator session will be terminated.
                </p>

                <div className="mt-8 flex gap-3">

                  <button
                    type="button"
                    onClick={cancelAdminLogout}
                    className="
                      flex-1 rounded-xl
                      border border-white/10
                      bg-white/5 px-5 py-3
                      text-sm font-semibold text-slate-300
                      hover:bg-white/10 hover:text-white
                      transition-all
                    "
                  >
                    Cancel
                  </button>

                  <button
                    type="button"
                    onClick={confirmAdminLogout}
                    className="
                      flex-1 rounded-xl
                      bg-gradient-to-r from-red-500 to-rose-600
                      px-5 py-3 text-sm font-semibold text-white
                      hover:opacity-90 transition-all
                    "
                  >
                    Yes, log out
                  </button>

                </div>
              </div>
            </div>
          </div>
        )}
      </>
    );
  }

    export default AdminDashboard;
    // FIN
