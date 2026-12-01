// Home.jsx
import axios from 'axios';
import React, { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import Preloader from "../components/Preloader";
import SuggestionsAmis from "../components/SuggestionsAmis";
import TimeAgo from "../components/TimeAgo";
import Avatar3DEditorModal from "../components/Avatar3DEditorModal";
import { Swiper, SwiperSlide } from "swiper/react";
import { EffectCoverflow, Pagination } from "swiper/modules";
import "swiper/css";
import "swiper/css/effect-coverflow";
import "swiper/css/pagination";
import './Global.css';
import './Story.css';
import './Chatt.css';
import { useTheme } from "../components/ThemeContext";
import FloatingChat from '../components/FloatingChat';
import { AnimatePresence } from "framer-motion";
import { ChevronLeft, SlidersHorizontal, Camera, ThumbsUp, Heart, Laugh, Smile, Frown, Angry } from "lucide-react";
// import { LayoutPanelRight } from "lucide-react";
import { AiOutlineHome, AiOutlineSearch, AiOutlineMessage, AiOutlineBell, AiOutlineUser, AiOutlineEllipsis, AiOutlineHeart, AiOutlineComment, AiOutlineShareAlt, AiOutlineMoon, AiOutlineSun } from "react-icons/ai";

export default function GlassmorphismHome() {
  const [user, setUser] = useState(null);
  const [requests, setRequests] = useState([]);
  const [suggestions, setSuggestions] = useState([]);
  const [sending, setSending] = useState(null);
  const [posts, setPosts] = useState([]);
  const { darkMode, setDarkMode } = useTheme();
  const [showLoader, setShowLoader] = useState(false);
  const [openAvatarModal, setOpenAvatarModal] = useState(false);
  const navigate = useNavigate();

  const getAvatar = (u) => {
    if (u?.avatar) {
      return `http://localhost:5000/uploads/${u.avatar}?t=${Date.now()}`;
    } else if (u?.gender === "male") {
      return "http://localhost:5000/uploads/profil.png";
    } else if (u?.gender === "female") {
      return "http://localhost:5000/uploads/pdp.png";
    } else {
      return "http://localhost:5000/uploads/default.jfif";
    }
  };

  const sendRequest = async (id) => {
    const token = localStorage.getItem("token");
    setSending(id);
    try {
      const res = await axios.post(
        `http://localhost:5000/api/friendships/request/${id}`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      // remove from suggestions instantly
      setSuggestions((prev) => prev.filter((u) => u.id !== id));

      console.log(res.data.message);
    } catch (err) {
      console.error("ERROR:", err.response?.data?.message);
      alert(err.response?.data?.message);
    }
    setSending(null);
  };

  useEffect(() => {
    const token = localStorage.getItem("token");

    axios.get("http://localhost:5000/api/friendships/requests", {
      headers: { Authorization: `Bearer ${token}` }
    }).then(res => setRequests(res.data));
  }, []);

  const accept = async (id) => {
    const token = localStorage.getItem("token");

    await axios.put(
      `http://localhost:5000/api/friendships/accept/${id}`,
      {},
      { headers: { Authorization: `Bearer ${token}` } }
    );
    setRequests((prev) => prev.filter((r) => r.id !== id));
  };

  const decline = async (id) => {
    const token = localStorage.getItem("token");

    await axios.put(
      `http://localhost:5000/api/friendships/decline/${id}`,
      {},
      { headers: { Authorization: `Bearer ${token}` } }
    );
    setRequests((prev) => prev.filter((r) => r.id !== id));
  };

  useEffect(() => {
    const token = localStorage.getItem("token");

    axios.get("http://localhost:5000/api/friendships", {
      headers: { Authorization: `Bearer ${token}` }
    }).then(res => setFriends(res.data));
  }, []);

  useEffect(() => {
    const token = localStorage.getItem("token");

    axios
      .get("http://localhost:5000/api/friendships/suggestions", {
        headers: { Authorization: `Bearer ${token}` },
      })
      .then((res) => setSuggestions(res.data))
      .catch((err) => console.error(err));
  }, []);

  useEffect(() => {
    const token = localStorage.getItem("token"); // ✅ AJOUT ICI

    if (!token) return;

    axios
      .get("http://localhost:5000/api/users/me", {
        headers: { Authorization: `Bearer ${token}` },
      })
      .then((res) => setUser(res.data))
      .catch((err) => {
        console.error(err);
        if (err.response?.status === 401) {
          navigate("/login");
        }
      });
  }, [navigate]);

  const handleLogout = () => {
    setShowLogoutModal(false); // fermer modal

    setShowLoader(true); // 🔥 afficher loader
    localStorage.removeItem("token");
    setTimeout(() => {
      navigate("/login");
    }, 5000); // ⏳ 5 secondes
  };

  const glass = `bg-white/10 dark:bg-black/30 backdrop-blur-2xl border border-white/20 shadow-xl transition-all duration-500 text-global`;

  const [activeTab, setActiveTab] = useState("Status");
  const [openMenu, setOpenMenu] = useState(false);
  const [openPostMenu, setOpenPostMenu] = useState(null);
  const [openSelectedPostMenu, setOpenSelectedPostMenu] = useState(null);
  const menuRef = useRef();
  const sidebarRef = useRef(null);
  const [isSidebarScrolled, setIsSidebarScrolled] = useState(false);
  const [openProfileModal, setOpenProfileModal] = useState(false);

  useEffect(() => {
    const handleClickOutside = (e) => {
      // NAVBAR
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setOpenMenu(false);
      }
      // POSTS
      if (!e.target.closest(".post-menu")) {
        setOpenPostMenu(null);
        setOpenSelectedPostMenu(null);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const [showPrev, setShowPrev] = useState(false);
  const [openComments, setOpenComments] = useState({});
  const toggleComments = (postId) => {
    setOpenComments(prev => ({
      ...prev,
      [postId]: !prev[postId]
    }));
  };

  const [previews, setPreviews] = useState([]);
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [identifiedUsers, setIdentifiedUsers] = useState("");
  const [showFriendsList, setShowFriendsList] = useState(false);
  const [friends, setFriends] = useState([]);
  const [selectedFriends, setSelectedFriends] = useState([]);
  const [excludedFriends, setExcludedFriends] = useState([]);
  const [legend, setLegend] = useState("");
  const [content, setContent] = useState("");
  const [audience, setAudience] = useState("public");
  const [type, setType] = useState("text");
  // REF INPUT FILE
  const photoInputRef = useRef(null);

  // OUVRIR INPUT FILE
  const openPhotoInputRight = () => {
    photoInputRef.current?.click();
  };

  // HANDLE FILE CHANGE
  const handlePhotoChange = (e) => {
    const files = Array.from(e.target.files);

    const mapped = files.map((file) => ({
      file,
      url: URL.createObjectURL(file),
    }));

    setSelectedFiles((prev) => [...prev, ...files]);
    setPreviews((prev) => [...prev, ...mapped]);
  };

  // SELECTION AMIS
  const handleFriendSelection = (id, username) => {
    setSelectedFriends((prev) => {
      const exists = prev.find((f) => f.id === id);

      if (exists) {
        return prev.filter((f) => f.id !== id);
      } else {
        return [...prev, { id, username }];
      }
    });
  };

  const fetchPosts = async () => {
    const token = localStorage.getItem("token");

    try {
      const res = await axios.get("http://localhost:5000/api/posts", {
        headers: { Authorization: `Bearer ${token}` }
      });

      setPosts(res.data);
    } catch (err) {
      console.error("Erreur fetchPosts:", err);
    }
  };

  // POST
  const handlePost = async (e) => {
    e.preventDefault();

    const token = localStorage.getItem("token");

    const formData = new FormData();

    formData.append("content", content);
    formData.append("legend", legend);
    formData.append("audience", audience);
    formData.append("type", type);

    selectedFiles.forEach(file => {
      formData.append("files", file);
    });

    try {
      const res = await axios.post(
        "http://localhost:5000/api/posts",
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "multipart/form-data"
          }
        }
      );

      console.log(res.data);
      // 🔥 refresh du feed (sans reload page)
      await fetchPosts();

      // RESET
      setContent("");
      setLegend("");
      setSelectedFiles([]);
      setPreviews([]);

    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    const interval = setInterval(() => {
      fetchPosts();
    }, 5000); // toutes les 5s

    return () => clearInterval(interval);
  }, []);

  const [isStoryModalOpen, setIsStoryModalOpen] = useState(false);
  const [selectedImage, setSelectedImage] = useState(null);
  const [showStorySettings, setShowStorySettings] = useState(false);
  const [settingsScreen, setSettingsScreen] = useState("main");
  const [storyAudience, setStoryAudience] = useState("public");
  const [allowedFriends, setAllowedFriends] = useState([]);
  const [hiddenFriends, setHiddenFriends] = useState([]);
  const handlePublishStory = () => {
    const storyData = {
      files: selectedFiles,
      audience: storyAudience,
      allowedFriends,
      hiddenFriends,
    };

    console.log("STORY DATA:", storyData);

    // reset
    setSelectedFiles([]);
    setSelectedImage(null);
    setIsStoryModalOpen(false);
  };

  useEffect(() => {
    fetchPosts();
  }, []);

  useEffect(() => {
    return () => {
      selectedFiles.forEach(file => URL.revokeObjectURL(file));
    };
  }, [selectedFiles]);

  const [openNotifications, setOpenNotifications] = useState(false);
  const [openMessages, setOpenMessages] = useState(false);

  const notifRef = useRef();
  const msgRef = useRef();

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target)) {
        setOpenNotifications(false);
      }

      if (msgRef.current && !msgRef.current.contains(e.target)) {
        setOpenMessages(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // const [darkMode, setDarkMode] = useState(true);
  // useEffect(() => {
  //   const saved = localStorage.getItem("theme");
  //   if (saved === "dark") setDarkMode(true);
  // }, []);

  // useEffect(() => {
  //   if (darkMode) {
  //     document.documentElement.classList.add("dark");
  //   } else {
  //     document.documentElement.classList.remove("dark");
  //   }
  // }, [darkMode]);

  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [openChats, setOpenChats] = useState([]);
  const [isMobile, setIsMobile] = useState(false);

  const openChat = (user) => {
    setOpenChats((prev) => {
      // éviter doublon
      if (prev.find((c) => c.name === user.name)) return prev;
      return [...prev, user];
    });
  };

  const closeChat = (name) => {
    setOpenChats((prev) => prev.filter((c) => c.name !== name));
  };

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768); // md breakpoint
    };

    checkMobile(); // initial
    window.addEventListener("resize", checkMobile);

    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  const [minimizedChats, setMinimizedChats] = useState([]);

  // const GlassLogo = () => {
  //   return (
  //     <div className="flex items-center gap-3">
  //       <div className="w-10 h-10 rounded-2xl bg-white/10 backdrop-blur-xl border border-white/30 flex items-center justify-center shadow-xl relative overflow-hidden">
  //         <div className="absolute inset-0 bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 opacity-60"></div>
  //         <span className="relative text-white font-black text-lg">G</span>
  //       </div>

  //       <span className="text-white font-semibold tracking-wider">
  //         Glass<span className="text-cyan-300">UI</span>
  //       </span>
  //     </div>
  //   );
  // };

  const [stories, setStories] = useState([]);
  const [lightbox, setLightbox] = useState(null);
  const [lightboxItems, setLightboxItems] = useState([]);
  const [lightboxIndex, setLightboxIndex] = useState(0);
  const [progress, setProgress] = useState(0);
  const [activeReactionPost, setActiveReactionPost] = useState(null);
  const [selectedReaction, setSelectedReaction] = useState({});
  const pressTimer = useRef(null);

  const openLightbox = (story, index) => {
    setLightboxItems(stories); // ton tableau de stories
    setLightboxIndex(index);
    setLightbox(story);
  };

  const closeLightbox = () => {
    setLightbox(null);
    setLightboxItems([]);
    setLightboxIndex(0);
  };

  const goPrevStory = () => {
    const newIndex =
      (lightboxIndex - 1 + lightboxItems.length) % lightboxItems.length;

    setLightboxIndex(newIndex);
    setLightbox(lightboxItems[newIndex]);
    setProgress(0);
  };

  const goNextStory = () => {
    const newIndex = (lightboxIndex + 1) % lightboxItems.length;

    setLightboxIndex(newIndex);
    setLightbox(lightboxItems[newIndex]);
    setProgress(0);
  };

  useEffect(() => {
    const fakeStories = [1, 2, 3, 4, 5].map((id) => ({
      id,
      media: `https://i.pravatar.cc/500?img=${id}`,
    }));

    setStories(fakeStories);
  }, []);

  useEffect(() => {
    if (!lightbox) return;

    setProgress(0);

    const duration = 5000;
    const interval = 50;
    const step = 100 / (duration / interval);

    const timer = setInterval(() => {
      setProgress((prev) => {
        if (prev + step >= 100) {
          goNextStory();
          return 0;
        }
        return prev + step;
      });
    }, interval);

    return () => clearInterval(timer);
  }, [lightboxIndex, lightbox]);

  const [selectedPost, setSelectedPost] = useState(null);
  const notifications = [
    {
      id: 1,
      user: "Alice",
      content: "a aimé votre publication ❤️",
      time: "2 min",
      postId: 1,
      avatar: "https://i.pravatar.cc/40?img=1"
    },
    {
      id: 2,
      user: "John",
      content: "a commenté : Trop joli 😍",
      time: "5 min",
      postId: 2,
      avatar: "https://i.pravatar.cc/40?img=2"
    }
  ];
  const containerRef = useRef(null);
  const [isScrolled, setIsScrolled] = useState(false);
  useEffect(() => {
    const el = containerRef.current;

    if (!el) return; // ⛑️ protection essentielle

    const handleScroll = () => {
      setIsScrolled(el.scrollTop > 10);
    };

    el.addEventListener("scroll", handleScroll);

    return () => {
      el.removeEventListener("scroll", handleScroll);
    };
  }, [selectedPost]);
  const [openRightSidebar, setOpenRightSidebar] = useState(false);
  useEffect(() => {
    const el = sidebarRef.current;
    if (!el) return;

    const handleScroll = () => {
      setIsSidebarScrolled(el.scrollTop > 10);
    };

    el.addEventListener("scroll", handleScroll);

    return () => el.removeEventListener("scroll", handleScroll);
  }, []);
  const lastMessages = {
    "Rio Allane": { text: "Rio a envoyé une photo", isMe: false, time: "4 j" },
    "Paquita": { text: "Inn ko zan !", isMe: true, time: "2 h" },
    "Natacha": { text: "Inn zan no tenen'ndri ao 😄", isMe: true, time: "1 h" }
  };
  const reactions = [
    { type: "like", icon: ThumbsUp },
    { type: "love", icon: Heart },
    { type: "haha", icon: Laugh },
    { type: "wow", icon: Smile },
    { type: "sad", icon: Frown },
    { type: "angry", icon: Angry },
  ];

  const reactionColors = {
    like: "text-blue-500",
    love: "text-red-500",
    haha: "text-yellow-400",
    wow: "text-yellow-300",
    sad: "text-blue-300",
    angry: "text-orange-500",
  };

  // ra hover no apesaina i-afficher-na
  // const handleMouseEnter = (postId) => {
  //   if (!isMobile) setActiveReactionPost(postId);
  // };

  // const handleMouseLeave = () => {
  //   if (!isMobile) setActiveReactionPost(null);
  // };

  const toggleReactionMenu = (postId) => {
    setActiveReactionPost((prev) => (prev === postId ? null : postId));
  };

  // MOBILE LONG PRESS
  const handleTouchStart = (postId) => {
    pressTimer.current = setTimeout(() => {
      setActiveReactionPost(postId);
    }, 400); // long press delay
  };

  const handleTouchEnd = () => {
    clearTimeout(pressTimer.current);
  };

  // SELECT REACTION
  const selectReaction = (postId, reaction) => {
    setSelectedReaction((prev) => ({
      ...prev,
      [postId]: reaction,
    }));

    triggerBurst(reaction);
    setActiveReactionPost(null);
  };

  // --------------------------- //
  const [bursts, setBursts] = useState([]);

  const triggerBurst = (reaction) => {
    const items = Array.from({ length: 6 }).map(() => ({
      id: Math.random(),
      Icon: reaction.icon,
      type: reaction.type, // ✅ important
      x: Math.random() * 100 - 50,
      y: -Math.random() * 100,
    }));

    setBursts((prev) => [...prev, ...items]);

    setTimeout(() => {
      setBursts((prev) => prev.filter((b) => !items.includes(b)));
    }, 1000);
  };
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (!e.target.closest(".reaction-container")) {
        setActiveReactionPost(null);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const safeParse = (data) => {
    try {
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  };

  const formatTime = (timestamp) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div className={`min-h-screen transition-all duration-500 ease-in-out`}>
      {showLoader && <Preloader text="LOGGING OUT..." />}

      {isMobile && (
        <button
          onClick={() => setOpenRightSidebar(true)}
          className="fixed bottom-20 right-4 z-[100] bg-white/20 backdrop-blur-xl border border-white/20 p-4 rounded-full shadow-xl"
        >
          ☰
        </button>
      )}

      <div className={`fixed inset-0 md:inset-auto md:bottom-4 md:right-4 flex gap-3 md:z-50 items-end ${ openChats.length > 0 ? "z-[99]" : ""}`}>
        {openChats.map((chat, index) => (
          <FloatingChat
            key={index}
            chat={chat}
            glass={glass}
            minimized={minimizedChats.includes(chat.name)}
            onClose={closeChat}
            onMinimize={(name) =>
              setMinimizedChats((prev) =>
                prev.includes(name)
                  ? prev.filter((n) => n !== name)
                  : [...prev, name]
              )
            }
          />
        ))}
      </div>

      {/* BACKGROUND FIXED */}
      <div className="fixed inset-0 -z-10">
        <img
          src="https://images.unsplash.com/photo-1519125323398-675f0ddb6308"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 transition-all duration-700 bg-gradient-to-br from-indigo-600/70 via-purple-600/70 to-pink-600/70 dark:from-[rgb(9,0,153,0.7)] dark:via-[rgb(65,2,123,0.7)] dark:to-[rgb(115,0,51,0.7)]"/>
      </div>

      {/* <div className="fixed bottom-5 left-5 z-50 transition-all duration-300">
        <div className="bg-green-500/70 backdrop-blur-xl border border-white/20 px-4 py-3 rounded-xl shadow-xl flex items-center justify-between min-w-[280px]">

          <span>A simple success alert with solid color—check it out!</span>

          <button className="ml-4 font-bold hover:opacity-70 transition">
            ×
          </button>

        </div>
      </div> */}

      {/* NAVBAR FIXED */}
      <div className={`fixed top-4 left-1/2 -translate-x-1/2 w-[90%] max-w-5xl z-50 px-6 py-3 rounded-full flex justify-between items-center ${glass}`}>
        <h1 className="font-bold text-lg">GlassUI</h1>
        {/* <GlassLogo /> */}
        {/* <img src="http://localhost:5000/uploads/Lion.png" className="w-[40px] h-[40px] object-cover"/> */}
        <input placeholder="Search..." className="relative bg-transparent rounded-full border border-white/30 outline-none w-1/3 py-2 shadow-xl px-4"/>
        <div className="relative" ref={menuRef}>
          <img
            onClick={() => setOpenMenu(!openMenu)}
            src={getAvatar(user)}
            className="rounded-full border-2 border-white cursor-pointer w-[40px] h-[40px]"
          />

          {/* DROPDOWN */}
          {openMenu && (
            <motion.div
              initial={{ opacity: 0, y: -10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.95 }}
              transition={{ duration: 0.2 }}
              className="absolute right-0 mt-3 w-64 p-4 rounded-2xl bg-white/20 dark:bg-black/30 backdrop-blur-[80px] border border-white/20 shadow-[0_8px_32px_0_rgba(31,38,135,0.37)] text-global"
            >

              <div onClick={() => setOpenProfileModal(true)} className="flex items-center gap-3 mb-3 cursor-pointer">
                <img src={getAvatar(user)} className="rounded-full w-[40px] h-[40px]"/>
                <div>
                <p className="font-semibold">{user?.name}</p>
                  <p className="text-xs opacity-60">Voir profil</p>
                </div>
              </div>

              <div className="border-t border-white/20 my-2"></div>

              <button className="w-full text-left p-2 hover:bg-white/10 rounded-lg">
                Paramètres
              </button>

              <button className="w-full text-left p-2 hover:bg-white/10 rounded-lg">
                Aide
              </button>

              <button
                onClick={() => setShowLogoutModal(true)}
                className="w-full text-left p-2 hover:bg-red-500/30 rounded-lg"
              >
                Se déconnecter
              </button>
            </motion.div>
          )}
        </div>
      </div>

      <div className="flex pt-28">
        <aside className="fixed md:sticky bottom-0 md:top-28 left-0 w-full md:w-[24rem] h-auto md:h-fit z-50 flex md:flex-col md:p-6 md:gap-4 my-glass">
          <nav className={`flex md:flex-col justify-around md:justify-start items-center md:items-stretch w-full md:gap-4`}>
            {[
              { name: "Home", icon: AiOutlineHome },
              { name: "Explore", icon: AiOutlineSearch },
              { name: "Messages", icon: AiOutlineMessage, badge: "9+" },
              { name: "Notifications", icon: AiOutlineBell, badge: "9+" },
              { name: "Profile", icon: AiOutlineUser },
            ].map((item, i) => {

              const Icon = item.icon;

              return (
                <div key={i} className='relative'
                  ref={
                    item.name === "Messages"
                      ? msgRef
                      : item.name === "Notifications"
                      ? notifRef
                      : null
                  }>

                  <motion.div
                    whileHover={{ scale: 1.08 }}
                    onClick={() => {
                      if (item.name === "Messages") {
                        setOpenMessages(!openMessages);
                        setOpenNotifications(false);
                      }
                      if (item.name === "Notifications") {
                        setOpenNotifications(!openNotifications);
                        setOpenMessages(false);
                      }
                    }}
                    className={`flex flex-col md:flex-row items-center justify-center md:justify-between w-full md:w-auto rounded-xl cursor-pointer justify-between md:bg-white/3`}
                  >
                    <button className={`flex flex-col md:flex-row items-center md:gap-3 p-3 w-full rounded-xl bg-transparent md:dark:bg-black/30 md:backdrop-blur-3xl md:border md:border-white/20 md:shadow-xl`}>
                      <div className="relative">
                        <Icon className="w-6 h-6" />
                        {item.badge && (
                          <span className="absolute -top-2 -right-2 bg-red-500 text-[10px] px-1 rounded-full">
                            {item.badge}
                          </span>
                        )}
                      </div>

                      <span className="text-xs md:text-base text-left flex-1">
                        {item.name}
                      </span>
                    </button>
                  </motion.div>

                  {item.name === "Messages" && openMessages && (
                    <motion.div
                      initial={{ opacity: 0, x: -10, scale: 0.95 }}
                      animate={{ opacity: 1, x: 0, scale: 1 }}
                      className="absolute left-full md:top-0 ml-3 w-[300px] bottom-[4.5rem] md:bottom-auto right-1 dark:bg-black/50 bg-white/30 md:bg-white/10 md:dark:bg-black/30 backdrop-blur-2xl border border-white/20 rounded-2xl p-4 shadow-xl z-50">
                      <h2 className="mb-2 font-semibold">Discussions</h2>

                      {["Rio Allane", "Paquita", "Natacha"].map((user, i) => {
                        const msg = lastMessages[user];

                        return (
                          <div
                            key={i}
                            onClick={() =>
                              openChat({
                                name: user,
                                avatar: `https://i.pravatar.cc/40?img=${i}`,
                              })
                            }
                            className="flex items-center gap-3 p-2 hover:bg-white/10 rounded cursor-pointer"
                          >
                            {/* Avatar */}
                            <img
                              src={`https://i.pravatar.cc/40?img=${i}`}
                              className="w-10 h-10 rounded-full"
                            />

                            {/* Texte */}
                            <div className="flex flex-col flex-1 overflow-hidden">

                              {/* Nom + heure */}
                              <div className="flex justify-between items-center">
                                <span className="text-sm font-semibold">{user}</span>
                                <span className="text-xs opacity-60">
                                  {msg?.time}
                                </span>
                              </div>

                              {/* Dernier message */}
                              <span className="text-xs opacity-70 truncate">
                                {msg?.isMe ? "Vous: " : ""}
                                {msg?.text}
                                {msg?.text || "Aucun message"}
                              </span>

                            </div>
                          </div>
                        );
                      })}
                      <div className="text-center mt-3 text-blue-400 cursor-pointer">
                        Voir Messenger
                      </div>
                    </motion.div>
                  )}

                  {item.name === "Notifications" && openNotifications && (
                    <motion.div
                      initial={{ opacity: 0, x: -10, scale: 0.95 }}
                      animate={{ opacity: 1, x: 0, scale: 1 }}
                      className="absolute md:left-full md:top-0 ml-3 w-[300px] bottom-[4.5rem] md:bottom-auto right-1 bg-white/10 dark:bg-black/50 bg-white/30 md:bg-white/10 md:dark:bg-black/30 backdrop-blur-2xl border border-white/20 rounded-2xl p-4 shadow-xl z-50">
                      <h2 className="mb-2 font-semibold">Notifications</h2>

                      {notifications.map((notif) => (
                        <div
                          key={notif.id}
                          onClick={() => {
                            setSelectedPost(notif.postId);
                            setOpenNotifications(false);
                            setTimeout(() => {
                              setSelectedPost(notif.postId);
                            }, 150);
                          }}
                          className="flex gap-3 p-2 hover:bg-white/10 rounded cursor-pointer"
                        >
                          <img src={notif.avatar} className="w-8 h-8 rounded-full" />
                          <div>
                            <p className="text-sm">
                              <strong>{notif.user}</strong> {notif.content}
                            </p>
                            <span className="text-xs opacity-60">{notif.time}</span>
                          </div>
                        </div>
                      ))}
                    </motion.div>
                  )}

                </div>
              );
            })}

            <button
              onClick={() => setDarkMode(!darkMode)}
              className="flex flex-col md:flex-row items-center justify-center md:justify-start md:gap-3 text-sm mt-0 p-2 md:p-3 rounded-xl md:bg-white/10 md:dark:bg-black/30 md:backdrop-blur-2xl md:border md:border-white/20 hover:bg-white/10 transition-all duration-300"
            >
              {darkMode ? (
                <>
                  <AiOutlineSun className="w-6 h-6" />
                  <span className="text-xs md:text-base text-left flex-1">Light Mode</span>
                </>
              ) : (
                <>
                  <AiOutlineMoon className="w-6 h-6" />
                  <span className="text-xs md:text-base text-left flex-1">Dark Mode</span>
                </>
              )}
            </button>
          </nav>
        </aside>

        {/* MAIN */}
        <main className="flex-1 p-6 max-w-[40rem] mx-auto">
          {/* 3D SLIDER */}
          <div className="mb-6">
            <Swiper
              effect={"coverflow"}
              grabCursor={true}
              centeredSlides={true}
              slidesPerView={"auto"}
              spaceBetween={0}
              loop={true}
              modules={[EffectCoverflow, Pagination]}
              pagination={{ clickable: true }}
              coverflowEffect={{
                rotate: 20,
                stretch: 0,
                depth: 120,
                modifier: 1,
                slideShadows: false,
              }}
              breakpoints={{
                320: { slidesPerView: 2 },
                768: { slidesPerView: 3 },
              }}
              className="mySwiper"
            >
              {stories.map((story, index) => (
                <SwiperSlide key={story.id} className="!w-[200px]">
                  <div onClick={() => openLightbox(story, index)} className={`${glass} rounded-2xl overflow-hidden text-center cursor-pointer`}>
                    <div className="story-media-box">
                      <img src={story.media} className="w-full h-56 object-cover rounded-xl mb-3 story-media" alt=""/>
                      <div className="story-overlay">
                        <img src={story.media} alt="" className="story-avatar"/>
                        <span className="story-username">Kendyh</span>
                      </div>
                    </div>
                  </div>
                </SwiperSlide>
              ))}
            </Swiper>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className={`p-4 rounded-2xl mb-6 flex items-center gap-4 ${glass}`}
          >
            {/* PROFILE */}
            <img src={getAvatar(user)} className="w-12 h-12 rounded-full border-2 border-white"/>

            {/* INPUT */}
            <input
              type="text"
              placeholder="Share something amazing..."
              className="relative flex-1 px-4 py-3 rounded-full bg-transparent border border-white/20 outline-none placeholder-white/60"
            />

            {/* BUTTON */}
            <motion.button
              whileTap={{ scale: 0.9 }}
              onClick={() => setIsStoryModalOpen(true)}
              className="px-5 py-2 rounded-full bg-white/20 hover:bg-white/30 transition"
            >
              Story
            </motion.button>
          </motion.div>

          {/* 🔥 CAS 1 : aucun post → suggestions en haut */}
          {posts.length === 0 && (
            <SuggestionsAmis
              suggestions={suggestions}
              getAvatar={getAvatar}
              sendRequest={sendRequest}
              sending={sending}
              showPrev={showPrev}
              setShowPrev={setShowPrev}
            />
          )}

          {/* POSTS + SUGGESTIONS */} {/* 🔥 CAS 2 : posts existants */}
          {posts.map((post, index) => {
            const reaction = selectedReaction[post.id];
            const SelectedIcon = reaction?.icon;
            const media = post.media || [];
            return (
            <React.Fragment key={post.id}>

              {/* POST */}
              <motion.div
                initial={{ opacity: 0, y: 40 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: post * 0.1 }}
                className={`p-5 mb-6 rounded-2xl ${glass}`}
              >
                <div className="flex justify-between gap-3 mb-4">
                  <div className="flex items-center gap-3 mb-4">
                    <img src={getAvatar(post)} className="w-10 h-10 rounded-full"/>
                    <div>
                      <p className="font-semibold">{post.username}</p>
                      {/* <p className="text-xs opacity-70">{formatTime(post.created_at)}</p> */}
                      <p className="text-xs opacity-70"><TimeAgo date={post.createdAt || post.created_at || post.date} /></p>
                    </div>
                  </div>
                  <div className="relative post-menu">
                    <AiOutlineEllipsis
                      className="w-6 h-6 cursor-pointer"
                      onClick={() => setOpenPostMenu(openPostMenu === post.id ? null : post.id)}
                    />
                    {openPostMenu === post.id && (
                      <motion.div
                        initial={{ opacity: 0, y: -10, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: -10, scale: 0.95 }}
                        transition={{ duration: 0.2 }}
                        className="absolute right-0 mt-2 w-40 p-2 rounded-xl bg-white/20 backdrop-blur-2xl border border-white/20 shadow-lg"
                      >
                        <button className="w-full text-left py-1 hover:bg-white/10 rounded-lg">Edit</button>
                        <button className="w-full text-left py-1 hover:bg-white/10 rounded-lg">Delete</button>
                      </motion.div>
                    )}
                  </div>
                </div>

                <p className="mb-4">
                  {post.type === "update_profile" ? (
                    <>
                      <strong>{post.username}</strong> a mis à jour sa photo de profil
                    </>
                  ) : (
                    post.legend
                  )}
                </p>

                <div className="relative w-full h-60 rounded-xl overflow-hidden mb-4">
                <div className="grid grid-cols-4 auto-rows-[90px] gap-2 mb-4 rounded-xl overflow-hidden">
                  {media.map((m, i) => {

                    // 🎯 tailles dynamiques (pattern mosaïque)
                    const sizes = [
                      "col-span-2 row-span-2", // grande
                      "col-span-2 row-span-1", // horizontale
                      "col-span-1 row-span-1", // petite
                      "col-span-1 row-span-2", // verticale
                      "col-span-2 row-span-1",
                      "col-span-1 row-span-1",
                    ];

                    const sizeClass = sizes[i % sizes.length];

                    return (
                      <div
                        key={i}
                        className={`relative group ${sizeClass} rounded-xl overflow-hidden`}
                      >
                        {m.type === "image" ? (
                          <img
                            src={`http://localhost:5000/uploads/posts/${m.url}`}
                            className="w-full h-full object-cover transition duration-300 group-hover:scale-105"
                          />
                        ) : (
                          <video
                            src={`http://localhost:5000/uploads/posts/${m.url}`}
                            className="w-full h-full object-cover"
                          />
                        )}

                        {/* 🎬 overlay video */}
                        {m.type === "video" && (
                          <div className="absolute inset-0 flex items-center justify-center bg-black/30">
                            ▶
                          </div>
                        )}

                        {/* 🔥 effet 3D */}
                        <div className="absolute inset-0 rounded-xl shadow-lg group-hover:shadow-2xl transition" />
                      </div>
                    );
                  })}
                </div>
                  {/* {(post.media || []).map((m, i) => (
                    m.type === "image" ? (
                      <img
                        key={i}
                        src={`http://localhost:5000/uploads/posts/${m.url}`}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <video
                        key={i}
                        src={`http://localhost:5000/uploads/posts/${m.url}`}
                        controls
                        className="w-full h-full object-cover"
                      />
                    )
                  ))} */}
                  {post.content && (
                    <p className="">
                      {post.content}
                    </p>
                  )}
                  {post.type === "update_profile" && (
                    <div className="flex flex-col items-center">

                      <div className="relative">
                        <img
                          src={`http://localhost:5000/uploads/${post.avatar}`}
                          className="w-[14rem] h-[14rem] rounded-full object-cover border-4 border-white/20 shadow-lg"
                        />
                      </div>

                    </div>
                  )}
                  {bursts.map((b) => {
                    const Icon = b.Icon;
                    const color = reactionColors[b.type];

                    return (
                      <motion.div
                        key={b.id}
                        initial={{ opacity: 1, scale: 0.5, x: 0, y: 0 }}
                        animate={{ opacity: 0, scale: 1.5, x: b.x, y: b.y }}
                        transition={{ duration: 0.8 }}
                        className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-2xl pointer-events-none"
                      >
                        <Icon className={`w-6 h-6 ${color}`} />
                      </motion.div>
                    );
                  })}
                </div>

                <div className="flex justify-between items-center text-sm mt-3">
                  {/* Raha hover no ampesaina i-acfficher-na ny MENU REACTIONS : onMouseEnter={() => handleMouseEnter(post)} onMouseLeave={handleMouseLeave} */}
                  <div className="relative reaction-container" onTouchStart={() => handleTouchStart(post.id)} onTouchEnd={handleTouchEnd}>
                    <button onClick={() => toggleReactionMenu(post.id)} className="flex items-center gap-1 px-3 py-1 rounded-full hover:bg-white/20">
                      {SelectedIcon ? (
                        <SelectedIcon className={`w-5 h-5 ${reactionColors[reaction.type]}`} />
                      ) : (
                        <AiOutlineHeart className="w-5 h-5" />
                      )}

                      <span className={reaction ? reactionColors[reaction.type] : ""}>
                        {reaction?.type || "Like"}
                      </span>
                    </button>

                    {/* MENU REACTIONS */}
                    <AnimatePresence>
                      {activeReactionPost === post && (
                        <motion.div
                          initial={{ opacity: 0, y: 20, scale: 0.8 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          exit={{ opacity: 0, y: 20, scale: 0.8 }}
                          transition={{ type: "spring", stiffness: 300 }}
                          className="absolute bottom-8 left-0 flex gap-2 px-3 py-2 rounded-full bg-white/10 backdrop-blur-xl border border-white/20 shadow-xl"
                        >
                          {reactions.map((r) => {
                            const Icon = r.icon;

                            return (
                              <motion.button
                                key={r.type}
                                whileHover={{ scale: 1.4, y: -10 }}
                                whileTap={{ scale: 1.2 }}
                                onClick={() => selectReaction(post, r)}
                                className="p-2 rounded-full hover:bg-white/10 transition text-2xl"
                              >
                                <Icon className={`w-5 h-5 ${reactionColors[r.type]}`} />
                              </motion.button>
                            );
                          })}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                  <button onClick={() => toggleComments(post.id)} className="flex items-center gap-1 px-3 py-1 rounded-full hover:bg-white/20">
                    <AiOutlineComment className="w-5 h-5" /> Comment
                  </button>
                  <button className="flex items-center gap-1 px-3 py-1 rounded-full hover:bg-white/20">
                    <AiOutlineShareAlt className="w-5 h-5" /> Share
                  </button>
                </div>
                {openComments[post.id] && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mt-4 p-4 rounded-xl bg-white/10 backdrop-blur-xl border border-white/20"
                  >
                    {/* COMMENTAIRES STATIQUES */}
                    <div className="space-y-3">

                      {/* COMMENT 1 */}
                      <div className="flex gap-3">
                        <img
                          src="https://i.pravatar.cc/40?img=10"
                          className="w-8 h-8 rounded-full"
                        />
                        <div>
                          <p className="text-sm font-semibold">Alice</p>
                          <p className="text-xs opacity-80">Super design 🔥</p>
                        </div>
                      </div>

                      {/* COMMENT 2 */}
                      <div className="flex gap-3">
                        <img
                          src="https://i.pravatar.cc/40?img=11"
                          className="w-8 h-8 rounded-full"
                        />
                        <div>
                          <p className="text-sm font-semibold">John</p>
                          <p className="text-xs opacity-80">J’aime bien ce style glass 👌</p>
                        </div>
                      </div>

                    </div>

                    {/* INPUT */}
                    <div className="flex gap-2 mt-4">
                      <input
                        type="text"
                        placeholder="Write a comment..."
                        className="flex-1 px-3 py-2 rounded-full bg-transparent border border-white/20 outline-none text-sm"
                      />
                      <button className="px-3 py-1 bg-white/20 rounded-full">
                        Send
                      </button>
                    </div>
                  </motion.div>
                )}
              </motion.div>

              {/* 🔥 SUGGESTIONS (comme Facebook) HALT*/}
              {/* 🔥 Suggestions après le 2ème post */}
              {((posts.length === 1 && index === 0) ||
                (posts.length > 1 && index === 1)) && (
                <SuggestionsAmis
                  suggestions={suggestions}
                  getAvatar={getAvatar}
                  sendRequest={sendRequest}
                  sending={sending}
                  showPrev={showPrev}
                  setShowPrev={setShowPrev}
                />
              )}

            </React.Fragment>
          )})}
        </main>

        {/* RIGHT SIDEBAR (TABS UI) */}
        <AnimatePresence>
          {(openRightSidebar || !isMobile) && (
            <>
              {/* OVERLAY (mobile only) */}
              {isMobile && openRightSidebar && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  onClick={() => setOpenRightSidebar(false)}
                  className="fixed inset-0 bg-black/40 z-[99]"
                />
              )}

              {/* SIDEBAR */}
              <motion.div
                initial={isMobile ? { x: "100%" } : false}
                animate={isMobile ? { x: 0 } : { x: 0 }}
                exit={isMobile ? { x: "100%" } : {}}
                transition={{ type: "spring", stiffness: 260, damping: 25 }}
                className={`
                  ${isMobile
                    ? "fixed top-0 right-0 h-full w-full z-[100] p-4"
                    : "hidden lg:block sticky top-28 self-start w-[30rem] h-[calc(100vh-8rem)] p-6"
                  }
                `}
              >
                <div ref={sidebarRef} className={`${glass} p-5 rounded-2xl h-full overflow-y-auto [&::-webkit-scrollbar]:w-0`}>
                  <div className={`sticky top-0 transition-all duration-300 ${isSidebarScrolled ? "bg-gradient-to-b from-white/20 to-white/10 backdrop-blur-2xl border-b border-white/20 shadow-lg z-50 pt-4 px-4 rounded-t-2xl": ""}`}>
                    {/* Header */}
                    <div className="flex justify-between items-center mb-4">
                      {isMobile && (
                        <button onClick={() => setOpenRightSidebar(false)}><ChevronLeft size={30} /></button>
                      )}
                      <h2 className="text-xl font-semibold">Sidebar</h2>
                      {/* <LayoutPanelRight className="w-5 h-5 cursor-pointer" /> */}
                      <span className="text-xl cursor-pointer"><SlidersHorizontal className="w-5 h-5 cursor-pointer" /></span>
                    </div>

                    {/* Search */}
                    <div className="mb-4">
                      <input
                        placeholder="Search..."
                        className="w-full px-4 py-2 rounded-full bg-transparent border border-white/30 outline-none shadow-xl"
                      />
                    </div>

                    {/* TABS */}
                    <div className="flex justify-between text-sm mb-3 border-b border-white/30">
                      {["Status", "Requests", "Post"].map((tab) => (
                        <button
                          key={tab}
                          onClick={() => setActiveTab(tab)}
                          className={`flex-1 pb-1 ${
                            activeTab === tab
                              ? "border-b-2 border-cyan-400 font-semibold"
                              : "opacity-60"
                          }`}
                        >
                          {tab}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* CONTENT */}
                  <div className="mt-4 space-y-4">
                    {activeTab === "Status" && (
                      <>
                        {friends.length === 0 ? (
                          <p className="text-center opacity-60">Aucun ami pour le moment</p>
                        ) : (
                          friends.map((friend) => (
                            <div key={friend.id} className="flex items-center gap-3">
                              <div className="relative">
                                <img src={getAvatar(friend)} className="rounded-full w-10 h-10 object-cover"/>

                                {/* 🔥 STATUS (fake pour le moment) */}
                                <span className="absolute bottom-0 right-0 flex h-3 w-3">
                                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                                  <span className="relative inline-flex rounded-full h-3 w-3 bg-green-500 border-2 border-white"></span>
                                </span>
                              </div>

                              <div>
                                <p className="font-semibold">{friend.name}</p>
                                <p className="text-xs opacity-60">Actif il y a 1min</p>
                              </div>
                            </div>
                          ))
                        )}
                      </>
                    )}

                    {activeTab === "Requests" && (
                      <>
                        {requests.map((req) => (
                          <div key={req.id} className={`${glass} p-4 rounded-xl`}>
                            <div className="flex items-center gap-3 mb-3">
                              {/* <img src={`https://i.pravatar.cc/40?img=${req}`} className="rounded-full" /> */}
                              <img src={getAvatar(req)} className="rounded-full w-10 h-10"/>
                              <div>
                                <p className="font-semibold">{req.name}</p>
                                <p className="text-xs opacity-60">Wants to connect</p>
                              </div>
                            </div>
                            <div className="flex gap-3">
                              <button onClick={() => accept(req.id)} className="flex-1 py-1 rounded-full border border-white/30 hover:bg-white/20">
                                Accept
                              </button>
                              <button onClick={() => decline(req.id)} className="flex-1 py-1 rounded-full border border-white/30 hover:bg-white/20">
                                Decline
                              </button>
                            </div>
                          </div>
                        ))}
                      </>
                    )}

                    {activeTab === "Post" && (
                      <div className={`${glass} p-4 rounded-xl`}>

                        {/* PREVIEW FILES */}
                        <div className="flex gap-2 flex-wrap mb-3 bg-white/10 p-2 rounded">
                          {previews?.map((p, index) => {
                            const { file, url } = p;

                            return (
                              <div key={index} className="relative">
                                {file.type.startsWith("image/") && (
                                  <img src={url} className="w-14 h-14 object-cover rounded" />
                                )}

                                {file.type.startsWith("video/") && (
                                  <video src={url} controls className="w-20 rounded" />
                                )}

                                {file.type === "application/pdf" && (
                                  <embed src={url} type="application/pdf" width="80" height="100" />
                                )}

                                {!file.type.startsWith("image/") &&
                                  !file.type.startsWith("video/") &&
                                  file.type !== "application/pdf" && (
                                    <span className="text-xs">📄 {file.name}</span>
                                  )}

                                <button
                                  onClick={() => {
                                    const updated = [...selectedFiles];
                                    updated.splice(index, 1);
                                    setSelectedFiles(updated);
                                  }}
                                  className="absolute -top-1 -right-1 bg-red-500 w-5 h-5 rounded-full text-xs"
                                >
                                  ×
                                </button>
                              </div>
                            );
                          })}
                        </div>

                        {/* FORM */}
                        <form onSubmit={handlePost} className="flex flex-col gap-3">

                          {/* HEADER */}
                          <div className="flex justify-between items-center">
                            <h2 className="font-semibold">Créer</h2>
                            <button type="button" onClick={openPhotoInputRight}>
                              <Camera className="w-4 h-4 text-white" />
                            </button>
                          </div>

                          {/* IDENTIFIER */}
                          <input
                            value={identifiedUsers}
                            onFocus={() => setShowFriendsList(true)}
                            onChange={(e) => setIdentifiedUsers(e.target.value)}
                            placeholder="Identifier des personnes"
                            className="px-3 py-2 rounded bg-transparent border border-white/20 text-sm"
                          />

                          {/* FRIEND LIST */}
                          {showFriendsList && (
                            <div className="bg-white text-black p-2 rounded max-h-32 overflow-y-auto">
                              {friends
                                ?.filter(f => !excludedFriends.includes(f.id))
                                .map(friend => (
                                  <label key={friend.id} className="block text-sm">
                                    <input
                                      type="checkbox"
                                      checked={selectedFriends.some(f => f.id === friend.id)}
                                      onChange={() =>
                                        handleFriendSelection(friend.id, friend.username)
                                      }
                                      className="mr-2"
                                    />
                                    {friend.username}
                                  </label>
                                ))}
                            </div>
                          )}

                          {/* LEGEND */}
                          <input
                            value={legend}
                            onChange={(e) => setLegend(e.target.value)}
                            placeholder="Legend"
                            className="px-3 py-2 rounded bg-transparent border border-white/20 text-sm"
                          />

                          {/* CONTENT */}
                          <input
                            value={content}
                            onChange={(e) => setContent(e.target.value)}
                            placeholder="Text"
                            className="px-3 py-2 rounded bg-transparent border border-white/20 text-sm"
                          />

                          {/* AUDIENCE */}
                          <select
                            value={audience}
                            onChange={(e) => setAudience(e.target.value)}
                            className="px-3 py-2 rounded bg-transparent border border-white/20 text-sm"
                          >
                            <option value="public">Public</option>
                            <option value="friends">Amis</option>
                            <option value="friends_except">Amis sauf...</option>
                          </select>

                          {/* TYPE */}
                          <select
                            value={type}
                            onChange={(e) => setType(e.target.value)}
                            className="px-3 py-2 rounded bg-transparent border border-white/20 text-sm"
                          >
                            <option value="text">Text</option>
                            <option value="photo">Photo</option>
                            <option value="video">Vidéo</option>
                          </select>

                          {/* FILE INPUT */}
                          {type !== "text" && (
                            <input
                              type="file"
                              ref={photoInputRef}
                              multiple
                              onChange={handlePhotoChange}
                              className="hidden"
                            />
                          )}

                          {/* BUTTON */}
                          <button
                            type="submit"
                            className="mt-2 bg-blue-500/70 hover:bg-blue-500 rounded-full py-2 text-sm"
                          >
                            Publish
                          </button>
                        </form>
                      </div>
                    )}
                  </div>
                </div>
              </motion.div>
            </>
          )}
        </AnimatePresence>
      </div>

      <AnimatePresence>
        {selectedPost && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/70 backdrop-blur-xl flex justify-center items-center z-[999]"
          >
            <motion.div
              initial={{ scale: 0.85, y: 50 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.85, y: 50 }}
              ref={containerRef}
              className={`w-[650px] md:max-h-[90vh] overflow-y-auto scroll-smooth [&::-webkit-scrollbar]:w-0 p-6 rounded-2xl bg-white/10 backdrop-blur-2xl border border-white/20
              ${isMobile ? "absolute top-0 bottom-0 left-0 right-0 w-full rounded-none" : ""}`}
            >
              <div className={`flex justify-between gap-3 mb-4 sticky top-0 transition-all duration-300 ${ isScrolled ? "p-3 bg-white/10 backdrop-blur-2xl rounded-xl shadow-lg" : ""}`}>
                <div className="flex items-center gap-3 mb-4">
                  <button onClick={() => setSelectedPost(null)} className="text-xl">
                    <ChevronLeft size={30} />
                  </button>
                  <img
                    src={`https://i.pravatar.cc/40?img=${selectedPost}`}
                    className="rounded-full"
                  />
                  <div>
                    <p className="font-semibold">User {selectedPost}</p>
                    <p className="text-xs opacity-70">2 hours ago</p>
                  </div>
                </div>
                <div className="relative post-menu">
                  <AiOutlineEllipsis
                    className="w-6 h-6 cursor-pointer"
                    onClick={() => setOpenSelectedPostMenu(openPostMenu === selectedPost ? null : selectedPost)}
                  />
                  {openSelectedPostMenu === selectedPost && (
                    <motion.div
                      initial={{ opacity: 0, y: -10, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -10, scale: 0.95 }}
                      transition={{ duration: 0.2 }}
                      className="absolute right-0 mt-2 w-40 p-2 rounded-xl bg-white/20 backdrop-blur-2xl border border-white/20 shadow-lg"
                    >
                      <button className="w-full text-left py-1 hover:bg-white/10 rounded-lg">Edit</button>
                      <button className="w-full text-left py-1 hover:bg-white/10 rounded-lg">Delete</button>
                    </motion.div>
                  )}
                </div>
              </div>

              {/* <p className="mb-4">{post.content}</p> */}

              <div className="w-full h-60 rounded-xl overflow-hidden mb-4">
                <div className="relative w-full h-60 rounded-xl overflow-hidden mb-4">
                  <img src={`https://picsum.photos/600/300?random=${selectedPost}`} className="w-full h-full object-cover"/>
                  {bursts.map((b) => {
                    const Icon = b.Icon;
                    const color = reactionColors[b.type];

                    return (
                      <motion.div
                        key={b.id}
                        initial={{ opacity: 1, scale: 0.5, x: 0, y: 0 }}
                        animate={{ opacity: 0, scale: 1.5, x: b.x, y: b.y }}
                        transition={{ duration: 0.8 }}
                        className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none"
                      >
                        <Icon className={`w-6 h-6 ${color}`} />
                      </motion.div>
                    );
                  })}
                </div>
              </div>

              <div className="flex justify-between items-center text-sm mt-3">
                <div className="relative reaction-container" onTouchStart={() => handleTouchStart(selectedPost)} onTouchEnd={handleTouchEnd}>
                  <button onClick={() => toggleReactionMenu(selectedPost)}className="flex items-center gap-1 px-3 py-1 rounded-full hover:bg-white/20">
                    {selectedReaction[selectedPost]?.icon ? (
                      (() => {
                        const Icon = selectedReaction[selectedPost].icon;
                        return (
                          <Icon
                            className={`w-5 h-5 ${reactionColors[selectedReaction[selectedPost].type]}`}
                          />
                        );
                      })()
                    ) : (
                      <AiOutlineHeart className="w-5 h-5" />
                    )}

                    <span
                      className={
                        selectedReaction[selectedPost]
                          ? reactionColors[selectedReaction[selectedPost].type]
                          : ""
                      }
                    >
                      {selectedReaction[selectedPost]?.type || "Like"}
                    </span>
                  </button>

                  {/* MENU */}
                  <AnimatePresence>
                    {activeReactionPost === selectedPost && (
                      <motion.div
                        initial={{ opacity: 0, y: 20, scale: 0.8 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 20, scale: 0.8 }}
                        transition={{ type: "spring", stiffness: 300 }}
                        className="absolute bottom-8 left-0 flex gap-2 px-3 py-2 rounded-full bg-white/10 backdrop-blur-xl border border-white/20 shadow-xl"
                      >
                        {reactions.map((r) => {
                          const Icon = r.icon;

                          return (
                            <motion.button
                              key={r.type}
                              whileHover={{ scale: 1.4, y: -10 }}
                              whileTap={{ scale: 1.2 }}
                              onClick={() => selectReaction(selectedPost, r)}
                              className="p-2 rounded-full hover:bg-white/10 transition"
                            >
                              <Icon className={`w-5 h-5 ${reactionColors[r.type]}`} />
                            </motion.button>
                          );
                        })}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
                <button onClick={() => toggleComments(selectedPost)} className="flex items-center gap-1 px-3 py-1 rounded-full hover:bg-white/20">
                  <AiOutlineComment className="w-5 h-5" /> Comment
                </button>
                <button className="flex items-center gap-1 px-3 py-1 rounded-full hover:bg-white/20">
                  <AiOutlineShareAlt className="w-5 h-5" /> Share
                </button>
              </div>
              {openComments[selectedPost] && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-4 p-4 rounded-xl bg-white/10 backdrop-blur-xl border border-white/20"
                >
                  {/* COMMENTAIRES STATIQUES */}
                  <div className="space-y-3">

                    {/* COMMENT 1 */}
                    <div className="flex gap-3">
                      <img
                        src="https://i.pravatar.cc/40?img=10"
                        className="w-8 h-8 rounded-full"
                      />
                      <div>
                        <p className="text-sm font-semibold">Alice</p>
                        <p className="text-xs opacity-80">Super design 🔥</p>
                      </div>
                    </div>

                    {/* COMMENT 2 */}
                    <div className="flex gap-3">
                      <img
                        src="https://i.pravatar.cc/40?img=11"
                        className="w-8 h-8 rounded-full"
                      />
                      <div>
                        <p className="text-sm font-semibold">John</p>
                        <p className="text-xs opacity-80">J’aime bien ce style glass 👌</p>
                      </div>
                    </div>

                    {/* COMMENT 3 */}
                    <div className="flex gap-3">
                      <img
                        src="https://i.pravatar.cc/40?img=12"
                        className="w-8 h-8 rounded-full"
                      />
                      <div>
                        <p className="text-sm font-semibold">Reinhart</p>
                        <p className="text-xs opacity-80">I love this glass style 👌</p>
                      </div>
                    </div>

                  </div>

                  {/* INPUT */}
                  <div className="flex gap-2 mt-4">
                    <input
                      type="text"
                      placeholder="Write a comment..."
                      className="flex-1 px-3 py-2 rounded-full bg-transparent border border-white/20 outline-none text-sm"
                    />
                    <button className="px-3 py-1 bg-white/20 rounded-full">
                      Send
                    </button>
                  </div>
                </motion.div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {lightbox && (
        <div
          onClick={closeLightbox}
          className="fixed inset-0 bg-black/90 flex items-center justify-center z-[9999]"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-w-[40%] max-h-[90%]"
          >

            {lightboxItems.length > 1 && (
              <button
                onClick={goPrevStory}
                className="absolute -left-14 top-1/2 text-4xl text-white"
              >
                ‹
              </button>
            )}

            {/* PROGRESS BAR */}
            <div className="absolute -top-3 left-0 w-full h-1 bg-white/30 rounded">
              <div
                style={{ width: `${progress}%` }}
                className="h-full bg-white transition-all duration-50"
              />
            </div>

            {/* IMAGE */}
            <img
              src={lightbox.media}
              className="max-h-[90vh] rounded-xl"
            />

            {lightboxItems.length > 1 && (
              <button
                onClick={goNextStory}
                className="absolute -right-14 top-1/2 text-4xl text-white"
              >
                ›
              </button>
            )}

            <button
              onClick={closeLightbox}
              className="absolute -top-10 right-0 text-3xl text-white"
            >
              ×
            </button>

          </div>
        </div>
      )}

      {/* STORY MODAL PRO */}
      {isStoryModalOpen && (
        <div
          className="fixed inset-0 bg-white/10 backdrop-blur-xl z-50 flex items-center justify-center dark:bg-black/30"
          onClick={(e) => {
            if (e.target.classList.contains("modal-bg")) {
              setIsStoryModalOpen(false);
              setSelectedImage(null);
            }
          }}
        >
          <div className="modal-bg absolute inset-0"></div>

          <div className="w-[375px] h-[95vh] bg-white/10 backdrop-blur-xl rounded-[25px] overflow-hidden relative">

            <div className="relative w-full h-full text-global">

              {/* SCREEN 1 */}
              <div
                className={`absolute w-full h-full transition-all duration-300 ${
                  !selectedImage ? "left-0" : "-left-full"
                }`}
              >
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  hidden
                  ref={photoInputRef}
                  onChange={(e) => {
                    const files = Array.from(e.target.files);
                    setSelectedFiles((prev) => [...prev, ...files]);
                  }}
                />

                <div className="grid grid-cols-3 gap-2 p-4 mt-2">

                  {/* BOUTON + */}
                  <div
                    onClick={() => photoInputRef.current.click()}
                    className="h-[90px] flex items-center justify-center text-2xl rounded-xl cursor-pointer bg-white/10 backdrop-blur-xl"
                  >
                    +
                  </div>

                  {/* IMAGES */}
                  {selectedFiles.map((file, index) => {
                    const url = URL.createObjectURL(file);
                    return (
                      <div
                        key={index}
                        onClick={() => setSelectedImage(url)}
                        className="h-[90px] rounded-xl overflow-hidden cursor-pointer bg-white/10 backdrop-blur-xl"
                      >
                        <img
                          src={url}
                          className="w-full h-full object-cover"
                        />
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* SCREEN 2 */}
              <div
                className={`absolute w-full h-full transition-all duration-300 ${
                  selectedImage ? "left-0" : "left-full"
                }`}
              >
                {/* TOPBAR */}
                <div className="flex justify-between p-4">
                  <div
                    onClick={() => setSelectedImage(null)}
                    className="w-10 h-10 flex items-center justify-center rounded-full cursor-pointer bg-transparent rounded-full border border-white/30 outline-none w-1/3 py-2 shadow-xl px-4"
                  >
                    ←
                  </div>

                  <div
                    onClick={() => setIsStoryModalOpen(false)}
                    className="w-10 h-10 flex items-center justify-center rounded-full cursor-pointer bg-transparent rounded-full border border-white/30 outline-none w-1/3 py-2 shadow-xl px-4"
                  >
                    ✕
                  </div>
                </div>

                {/* PREVIEW */}
                <div className="h-[70%] mx-4 rounded-3xl overflow-hidden bg-transparent shadow-xl">
                  {selectedImage && (
                    <img
                      src={selectedImage}
                      className="w-full h-full object-cover"
                    />
                  )}
                </div>

                {/* ICONS */}
                <div className="absolute right-3 top-24 flex flex-col gap-4">
                  {["😊", "T", "✂", "🔊", "@", "✨"].map((icon, i) => (
                    <div
                      key={i}
                      className="w-11 h-11 flex items-center justify-center rounded-full cursor-pointer bg-white/20 backdrop-blur-[80px] rounded-full border border-white/30 outline-none w-1/3 py-2 shadow-xl px-4"
                    >
                      {icon}
                    </div>
                  ))}
                </div>

                {/* BOTTOM BAR */}
                <div className="absolute bottom-5 w-full flex justify-between px-5">
                  <div className="w-11 h-11 flex items-center justify-center rounded-full cursor-pointer bg-white/20 backdrop-blur-[80px] rounded-full border border-white/30 outline-none w-1/3 py-2 shadow-xl px-4">
                    ⚙
                  </div>

                  <div
                    onClick={handlePublishStory}
                    className="px-6 py-3 rounded-full font-bold cursor-pointer bg-transparent rounded-full border border-white/30 outline-none w-1/3 py-2 shadow-xl px-4"
                  >
                    Partager
                  </div>
                </div>
              </div>

            </div>
          </div>
        </div>
      )}

      <AnimatePresence>
        {openProfileModal && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[999] flex items-center justify-center bg-black/70 backdrop-blur-2xl"
        >

          {/* CARD */}
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            transition={{ type: "spring", stiffness: 120 }}
            className="fixed inset-0 md:inset-auto w-auto h-auto md:w-[95%] max-w-6xl md:h-[90vh] rounded-3xl overflow-hidden md:relative
            bg-gradient-to-br from-[#0f0c29] via-[#1a1235] to-[#0f0c29]
            border border-purple-500/20 shadow-[0_0_120px_rgba(168,85,247,0.35)] flex"
            onMouseMove={(e) => {
              const rect = e.currentTarget.getBoundingClientRect();
              const x = e.clientX - rect.left;
              const y = e.clientY - rect.top;

              const rotateX = (y / rect.height - 0.5) * -10;
              const rotateY = (x / rect.width - 0.5) * 10;

              e.currentTarget.style.transform = `rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = "rotateX(0) rotateY(0)";
            }}
          >

            {/* MAIN */}
            <div className="flex-1 flex flex-col overflow-y-auto scroll-smooth [&::-webkit-scrollbar]:w-0">

              {/* HEADER stoop  */}
              <div className="relative">

              {/* HEADER IMAGE */}
              <div className="h-72">
                <img
                  src="https://images.unsplash.com/photo-1500530855697-b586d89ba3ee"
                  className="absolute inset-0 w-full h-full object-cover [mask-image:linear-gradient(to_bottom,black_40%,transparent_100%)]"
                />
              </div>

              {/* PROFILE CARD */}
              <div className="absolute top-0 p-6">
                <div className="flex md:flex-row gap-6">

                  {/* AVATAR */}
                  <div>
                    <div className="relative">
                      <img src={getAvatar(user)} className="w-28 h-28 md:w-32 md:h-32 rounded-full border-4 border-purple-500 shadow-2xl object-cover"/>

                      {/* ICON CAMERA */}
                      <button onClick={() => setOpenAvatarModal(true)} className="absolute bottom-0 right-1 bg-purple-600 hover:bg-purple-700 p-2 rounded-full shadow-lg transition">
                        <Camera className="w-4 h-4 text-white" />
                      </button>
                    </div>
                  </div>

                  {/* INFO */}
                  <div className="flex-1 text-white">

                    <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                      <div>
                        <h2 className="text-2xl md:text-3xl font-bold flex items-center gap-2">
                        {user?.name}
                        </h2>
                        <p className="text-white/60">@lunamoris</p>

                        <p className="text-sm text-white/70 mt-2">
                          Digital Artist & 3D Designer
                        </p>
                        <p className="text-sm text-white/70">
                          Tokyo, Japan
                        </p>
                      </div>
                    </div>

                    {/* STATS */}
                    <div className="flex gap-8 mt-5 text-white text-sm">
                      <span className="flex flex-col">
                        <b className="text-lg">128</b> Posts
                      </span>
                      <span className="flex flex-col">
                        <b className="text-lg">24.6K</b> Followers
                      </span>
                      <span className="flex flex-col">
                        <b className="text-lg">312</b> Following
                      </span>
                    </div>

                    {/* BUTTONS */}
                    <div className="flex gap-3 mt-4">
                      <button className="px-6 py-2 rounded-full bg-purple-600 hover:bg-purple-700 transition text-white">
                        Follow
                      </button>
                      <button className="px-6 py-2 rounded-full bg-white/10 hover:bg-white/20 transition text-white">
                        Message
                      </button>
                    </div>

                  </div>
                </div>
              </div>
            </div>

              {/* CONTENT */}
              <div className="flex gap-6 px-8 pb-4">
                {/* LEFT */}
                <div className="flex-1">

                    {/* GALLERY */}
                    <div className="grid grid-cols-3 gap-4 mt-6">
                        {[1,2,3,4,5,6].map((i)=>(
                        <div key={i} className="h-[4rem] md:h-32 rounded-xl overflow-hidden">
                            <img
                            src={`https://picsum.photos/400/400?random=${i}`}
                            className="w-full h-full object-cover hover:scale-110 transition"
                            />
                        </div>
                        ))}
                    </div>

                    {/* POSTS */}
                    <div className="mt-6">
                        <div className="flex justify-between text-white">
                        <h3 className="mb-3">Recent Posts</h3>
                        <span>View all</span>
                        </div>
                        <div className="grid grid-cols-3 gap-4">
                        {[7,8,9].map(i=>(
                            <div key={i} className="h-[4rem] md:h-32 rounded-xl overflow-hidden bg-white/5">
                            <img
                                src={`https://picsum.photos/400/300?random=${i}`}
                                className="w-full h-full object-cover"
                            />
                            </div>
                        ))}
                        </div>
                    </div>

                </div>

                {/* RIGHT PANEL */}
                <div className="w-80 space-y-4 mt-6">

                <div className="p-4 rounded-xl bg-white/5 border border-white/10 text-white">
                <h3 className="mb-2">About Me</h3>

                <p className="text-sm text-white/70 mb-4">
                    Creating digital worlds and futuristic UI experiences.
                </p>

                <div className="space-y-2 text-sm text-white/60">
                    <div className="flex justify-between">
                    <span>Email</span>
                    <span className="text-white">luna.moris@email.com</span>
                    </div>

                    <div className="flex justify-between">
                    <span>Website</span>
                    <span className="text-purple-400">www.lunamoris.art</span>
                    </div>

                    <div className="flex justify-between">
                    <span>Joined</span>
                    <span className="text-white">March 2022</span>
                    </div>
                </div>
                </div>

                <div className="p-4 rounded-xl bg-white/5 border border-white/10 text-white">
                    <h3 className="mb-2">Skills</h3>
                    <div className="flex flex-wrap gap-2">
                    {["3D Design", "Digital Painting", "UI/UX", "Concept Art", "Blender","Animation"].map(s=>(
                        <span key={s} className="px-3 py-1 rounded-full bg-purple-600/30 text-xs">
                        {s}
                        </span>
                    ))}
                    </div>
                </div>

                <div className="p-4 rounded-xl bg-white/5 border border-white/10 text-white">
                    <div className="flex justify-between">
                    <h3 className="mb-2">Top Friends</h3>
                    <span>View all</span>
                    </div>
                    <div className="flex gap-2">
                    {[1,2,3,4].map(i=>(
                        <img key={i} src={`https://i.pravatar.cc/40?img=${i}`} className="rounded-full"/>
                    ))}
                    </div>
                </div>

                </div>
              </div>
            </div>

            {/* CLOSE */}
            <button
              onClick={() => setOpenProfileModal(false)}
              className="absolute top-5 right-5 text-white text-xl bg-white/10 px-3 py-1 rounded-full"
            >
              ✕
            </button>

          </motion.div>
        </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {openAvatarModal && (
          <Avatar3DEditorModal open={openAvatarModal} onClose={() => setOpenAvatarModal(false)} onUpdateUser={(updatedUser) => {setUser(updatedUser);}}/>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showLogoutModal && (
          <div className="fixed inset-0 z-[999] flex items-center justify-center">

            {/* BACKDROP */}
            <div
              onClick={() => setShowLogoutModal(false)}
              className="absolute inset-0 bg-black/50 backdrop-blur-sm"
            />

            {/* MODAL */}
            <motion.div
              initial={{ opacity: 0, scale: 0.8, y: 30 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.8, y: 30 }}
              transition={{ duration: 0.3 }}
              className="relative z-10 w-[90%] max-w-md p-6 rounded-2xl bg-white/10 dark:bg-black/40 backdrop-blur-2xl border border-white/20 shadow-2xl text-global"
            >

              {/* ICON */}
              <div className="flex justify-center mb-4">
                <div className="w-14 h-14 flex items-center justify-center rounded-full bg-red-500/20 text-red-400 text-2xl">
                  ⚠️
                </div>
              </div>

              {/* TEXT */}
              <h2 className="text-center text-xl font-semibold mb-2">
                Confirmer la déconnexion
              </h2>
              <p className="text-center text-sm opacity-70 mb-6">
                Êtes-vous sûr de vouloir vous déconnecter ?
              </p>

              {/* ACTIONS */}
              <div className="flex gap-3">

                {/* CANCEL */}
                <button
                  onClick={() => setShowLogoutModal(false)}
                  className="flex-1 py-2 rounded-full border border-white/30 hover:bg-white/10 transitio"
                >
                  Annuler
                </button>

                {/* CONFIRM */}
                <button
                  onClick={handleLogout}
                  className="flex-1 py-2 rounded-full bg-red-500/70 hover:bg-red-500 transitio"
                >
                  Oui
                </button>

              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
// ALTO Affichage photo ou video en mosaîque