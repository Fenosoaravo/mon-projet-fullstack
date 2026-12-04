// Home.jsx:
import axios from 'axios';
import React, { useState, useRef, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { motion } from "framer-motion";
import socket from "../socket";
import Preloader from "../components/Preloader";
import Notification from "../components/Notification";
import SuggestionsAmis from "../components/SuggestionsAmis";
import CommentItem from "../components/CommentItem";
import TimeAgo from "../components/TimeAgo";
import Avatar3DEditorModal from "../components/Avatar3DEditorModal";
import CoverPhotoModal from "../components/CoverPhotoModal";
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
import { ChevronLeft, SlidersHorizontal, Camera, ThumbsUp, Heart, Laugh, Smile, Frown, Angry, Menu } from "lucide-react";
// import { LayoutPanelRight } from "lucide-react";
import { AiOutlineHome, AiOutlineSearch, AiOutlineMessage, AiOutlineBell, AiOutlineUser, AiOutlineEllipsis, AiOutlineHeart, AiOutlineComment, AiOutlineShareAlt, AiOutlineMoon, AiOutlineSun } from "react-icons/ai";

export default function GlassmorphismHome() {
  // const socket = io("http://localhost:5000");
  const [lastMessages, setLastMessages] = useState([]);
  const [skills, setSkills] = useState([]);
  const [newSkill, setNewSkill] = useState("");
  const [skillsLoading, setSkillsLoading] = useState(false);
  const [editingSkills, setEditingSkills] = useState(false);
  const [friendsCount, setFriendsCount] = useState(0);
  const [popup, setPopup] = useState(null);
  const [openCoverModal, setOpenCoverModal] = useState(false);
  const [selectedCoverFile, setSelectedCoverFile] = useState(null);
  const [coverPreview, setCoverPreview] = useState(null);
  const coverInputRef = useRef(null);
  const [coverLoading, setCoverLoading] = useState(false);
  const [searchValue, setSearchValue] = useState("");
  const [showExcludeList, setShowExcludeList] = useState(false);
  const excludeRef = useRef(null);
  const [notifications, setNotifications] = useState([]);
  const [notificationCount, setNotificationCount] = useState(0);
  const [notification, setNotification] = useState({type: "", message: "",});
  const [reactionMenu, setReactionMenu] = useState(null);
  const [optionsMenu, setOptionsMenu] = useState(null);
  const [comments, setComments] = useState({});
  const [commentInputs, setCommentInputs] = useState({});
  const [postLightbox, setPostLightbox] = useState(false);
  const [postLightboxItems, setPostLightboxItems] = useState([]);
  const [postLightboxIndex, setPostLightboxIndex] = useState(0);
  const [selectedPostId, setSelectedPostId] = useState(null);
  const [openReactionDetails, setOpenReactionDetails] = useState(false);
  const [selectedReactionPost, setSelectedReactionPost] = useState(null);
  const [reactionUsers, setReactionUsers] = useState([]);
  const [reactionTab, setReactionTab] = useState("all");
  const [reactionCounts, setReactionCounts] = useState({});
  const [expandedPosts, setExpandedPosts] = useState({});
  const [postError, setPostError] = useState("");
  const [user, setUser] = useState(null);
  const [requests, setRequests] = useState([]);
  const [suggestions, setSuggestions] = useState([]);
  const [sending, setSending] = useState(null);
  const [posts, setPosts] = useState([]);
  const { darkMode, setDarkMode } = useTheme();
  const [showLoader, setShowLoader] = useState(false);
  const [openAvatarModal, setOpenAvatarModal] = useState(false);
  const [onlineUsers, setOnlineUsers] = useState([]);
  const [lastSeen, setLastSeen] = useState({});
  const [identifiedUsers, setIdentifiedUsers] = useState([]);
  const [showFriendsList, setShowFriendsList] = useState(false);
  const [searchFriend, setSearchFriend] = useState("");
  const [friends, setFriends] = useState([]);
  const navigate = useNavigate();
  const { token: secureLinkToken } = useParams();

  // ==========================================
  // HOME - INTERNET CONNECTION DETECTOR
  // ==========================================

  const [isOnline, setIsOnline] = useState(navigator.onLine);

  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      showNotification("success", "Connexion Internet rétablie.");
    };

    const handleOffline = () => {
      setIsOnline(false);
      showNotification(
        "warning",
        "Connexion Internet perdue. Vérifiez votre réseau."
      );
    };

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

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

  socket.on("user-online", ({ userId }) => {

    setOnlineUsers(prev => {

        if (prev.includes(userId))
            return prev;

        return [...prev, userId];

    });

  });

  socket.on("user-offline", ({ userId, lastSeen }) => {

    setOnlineUsers(prev =>
        prev.filter(id => id !== userId)
    );

    setLastSeen(prev => ({
        ...prev,
        [userId]: lastSeen
    }));

  });

  // useEffect(() => {
  //   if (notification.message) {
  //     console.log(
  //       "NOTIFICATION UI ACTIVE:",
  //       notification.type,
  //       notification.message
  //     );
  //   }
  // }, [notification]);

  useEffect(() => {
    document.title = "Flux";
  }, []);

  useEffect(() => {
    if (!user?.id) return;

    // socket.emit("joinRoom", user.id);
    socket.emit("joinRoom", {userId: user.id});

    socket.on("receiveMessage", (msg) => {
      console.log("MESSAGE RECU :", msg);
    });

    return () => {
      socket.off("receiveMessage");
    };
  }, [user?.id]);

  useEffect(() => {

    socket.on("online-users", (users) => {

        setOnlineUsers(users);

    });

    return () => {

        socket.off("online-users");

    };

  }, []);

  useEffect(() => {

    if (!user?.id) return;

    const interval = setInterval(() => {

        socket.emit("heartbeat");

    }, 25000);

    return () => clearInterval(interval);

  }, [user]);

  const unreadMessagesCount = Object.values(lastMessages || {}).filter(
    (msg) => msg && !msg.isMe && !msg.isRead
  ).length;

  useEffect(() => {
    if (!user?.id) return;

    axios
  .get(`http://localhost:5000/api/box/last-messages/${user.id}`)
  .then((res) => {

    const messagesMap = {};

    res.data.forEach((msg) => {
      messagesMap[msg.friend_id] = {
        text: msg.mp,
        files: msg.files,
        time: new Date(msg.sent_at).toLocaleTimeString(),
        // time: new Date(msg.sent_at).toISOString(),
        sent_at: msg.sent_at,
        isRead: msg.is_read,
        isMe: msg.sender_id === user.id
      };
    });

    setLastMessages(messagesMap);

  })
  .catch((err) => {
    console.error("ERROR DATA:", err.response?.data);
  });

  }, [user]);

  // const getLastMessagePreview = (msg, friendName) => {
  //   if (!msg) return "Aucun message";

  //   // texte
  //   if (msg.text?.trim()) {
  //     return `${msg.isMe ? "Vous: " : ""}${msg.text}`;
  //   }

  //   // fichiers
  //   const files = msg.files || [];

  //   if (files.length > 0) {
  //     const sender = msg.isMe ? "Vous avez envoyé" : `${friendName} a envoyé`;

  //     const images = files.filter(f => f.type?.startsWith("image/"));
  //     const videos = files.filter(f => f.type?.startsWith("video/"));
  //     const audios = files.filter(f => f.type?.startsWith("audio/"));
  //     const pdfs = files.filter(f => f.type === "application/pdf");

  //     if (images.length) {
  //       return images.length === 1
  //         ? `${sender} une photo`
  //         : `${sender} ${images.length} photos`;
  //     }

  //     if (videos.length) {
  //       return videos.length === 1
  //         ? `${sender} une vidéo`
  //         : `${sender} ${videos.length} vidéos`;
  //     }

  //     if (audios.length) {
  //       return `${sender} un message vocal`;
  //     }

  //     if (pdfs.length) {
  //       return `${sender} un fichier PDF`;
  //     }

  //     return `${sender} un fichier`;
  //   }

  //   return "Aucun message";
  // };
  const getLastMessagePreview = (msg, friendName) => {
    if (!msg) return "Aucun message";

    // Normaliser les fichiers
    const normalizeFiles = (files) => {
      if (!files) return [];

      if (Array.isArray(files)) return files;

      if (typeof files === "string") {
        try {
          return JSON.parse(files);
        } catch {
          return [];
        }
      }

      return [];
    };

    const files = normalizeFiles(msg.files);

    // Texte
    if (msg.text?.trim()) {
      return `${msg.isMe ? "Vous: " : ""}${msg.text}`;
    }

    // Fichiers
    if (files.length > 0) {
      const sender = msg.isMe
        ? "Vous avez envoyé"
        : `${friendName} a envoyé`;

      const images = files.filter((f) => {
        if (typeof f === "string") {
          return /\.(jpg|jpeg|png|gif|webp|bmp|svg)$/i.test(f);
        }

        return (
          f.type?.startsWith("image/") ||
          f.mimetype?.startsWith("image/")
        );
      });

      const videos = files.filter((f) => {
        if (typeof f === "string") {
          return /\.(mp4|mov|avi|mkv|webm)$/i.test(f);
        }

        return (
          f.type?.startsWith("video/") ||
          f.mimetype?.startsWith("video/")
        );
      });

      const audios = files.filter((f) => {
        if (typeof f === "string") {
          return /\.(mp3|wav|ogg|m4a)$/i.test(f);
        }

        return (
          f.type?.startsWith("audio/") ||
          f.mimetype?.startsWith("audio/")
        );
      });

      const pdfs = files.filter((f) => {
        if (typeof f === "string") {
          return /\.pdf$/i.test(f);
        }

        return (
          f.type === "application/pdf" ||
          f.mimetype === "application/pdf"
        );
      });

      if (images.length) {
        return images.length === 1
          ? `${sender} une photo`
          : `${sender} ${images.length} photos`;
      }

      if (videos.length) {
        return videos.length === 1
          ? `${sender} une vidéo`
          : `${sender} ${videos.length} vidéos`;
      }

      if (audios.length) {
        return `${sender} un message vocal`;
      }

      if (pdfs.length) {
        return `${sender} un fichier PDF`;
      }

      return `${sender} un fichier`;
    }

    return "Aucun message";
  };

  useEffect(() => {
    if (!user?.id) return;

    const handleReceiveMessage = (newMessage) => {

      const friendId =
        newMessage.sender_id === user.id
          ? newMessage.receiver_id
          : newMessage.sender_id;

      setLastMessages((prev) => ({
        ...prev,
        [friendId]: {
          text: newMessage.mp,
          files: newMessage.files,
          sent_at: newMessage.sent_at,
          isRead: false,
          isMe: newMessage.sender_id === user.id
        }
      }));
    };

    socket.on("receiveMessage", handleReceiveMessage);

    return () => {
      socket.off("receiveMessage", handleReceiveMessage);
    };
  }, [user?.id]);

  const fetchSkills = async () => {

    try {

      if (!user?.id) return;

      const res = await axios.get(
        `http://localhost:5000/api/skills/${user.id}`
      );

      setSkills(res.data);

    } catch (err) {

      console.error(err);

    }

  };
  useEffect(() => {

    if (user?.id) {
      fetchSkills();
    }

  }, [user]);
  const handleAddSkill = async () => {

    if (!newSkill.trim()) return;

    try {

      setSkillsLoading(true);

      await axios.post(
        "http://localhost:5000/api/skills",
        {
          user_id: user.id,
          skill: newSkill,
        }
      );

      setNewSkill("");

      await fetchSkills();

      setNotification({
        type: "success",
        message: "Skill ajoutée",
      });

    } catch (err) {

      console.error(err);

      setNotification({
        type: "error",
        message: "Erreur skill",
      });

    } finally {

      setSkillsLoading(false);

    }

  };
  const handleDeleteSkill = async (id) => {

    try {

      await axios.delete(
        `http://localhost:5000/api/skills/${id}`
      );

      setSkills((prev) =>
        prev.filter((s) => s.id !== id)
      );

    } catch (err) {

      console.error(err);

    }

  };

  const [about, setAbout] = useState({
    citizen: "",
    private_email: "",
    job: "",
    school: "",
    relationship_status: "single",
    infoline: "",
    bio: "",
  });

  const [editingAbout, setEditingAbout] = useState(false);
  const [aboutLoading, setAboutLoading] = useState(false);
  const fetchAbout = async () => {

    try {

      if (!user?.id) return;

      const res = await axios.get(
        `http://localhost:5000/api/about/${user.id}`
      );

      setAbout(res.data);

    } catch (err) {
      console.error(err);
    }

  };
  useEffect(() => {

    if (user?.id) {
      fetchAbout();
    }

  }, [user]);
  const handleSaveAbout = async () => {

    try {

      setAboutLoading(true);

      await axios.post(
        "http://localhost:5000/api/about",
        {
          user_id: user.id,
          citizen: about.citizen,
          private_email: about.private_email,
          job: about.job,
          school: about.school,
          relationship_status: about.relationship_status,
          infoline: about.infoline,
          bio: about.bio,
        }
      );

      setNotification({
        type: "success",
        message: "About mis à jour",
      });

      setEditingAbout(false);

      setTimeout(() => {
        setNotification({
          type: "",
          message: "",
        });
      }, 3000);

    } catch (err) {

      console.error(err);

      setNotification({
        type: "error",
        message: "Erreur About",
      });

    } finally {

      setAboutLoading(false);

    }

  };

  const fetchFriendsCount = async () => {
    try {

      if (!user?.id) return;

      const res = await axios.get(
        `http://localhost:5000/api/friendships/count/${user.id}`
      );

      setFriendsCount(res.data.total);

    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {

    if (user?.id) {
      fetchFriendsCount();
    }

  }, [user]);

  const openCoverInput = () => {
    coverInputRef.current?.click();
  };

  const handleCoverChange = (e) => {

    const file = e.target.files[0];

    if (!file) return;

    // stocker fichier
    setSelectedCoverFile(file);

    // preview image
    const previewUrl = URL.createObjectURL(file);

    setCoverPreview(previewUrl);

    // ouvrir modal
    setOpenCoverModal(true);
  };

  const confirmCoverUpload = async () => {

    if (!selectedCoverFile) return;

    try {

      setCoverLoading(true);

      const formData = new FormData();

      formData.append("cover", selectedCoverFile);

      const res = await axios.put(
        `http://localhost:5000/api/users/cover`,
        formData,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
            "Content-Type": "multipart/form-data",
          },
        }
      );

      // ✅ update local user
      setUser((prev) => ({
        ...prev,
        cover_photo: res.data.cover_photo,
      }));

      // ✅ refresh feed
      await fetchPosts();

      // 🔥 notifier les amis
      if (friends.length > 0) {

        for (const friend of friends) {

          // éviter soi-même
          if (friend.id === user.id) continue;

          await axios.post(
            "http://localhost:5000/api/notifications",
            {
              user_id: friend.id, // 🔥 ami qui reçoit
              sender_id: user.id, // 🔥 celui qui change cover
              type: "cover_update",
              content: "a mis à jour sa photo de couverture.",
            }
          );

        }

      }

      setNotification({
        type: "success",
        message: "Photo de couverture mise à jour",
      });

      // 🔥 fermer modal
      setOpenCoverModal(false);

      // 🔥 reset
      setSelectedCoverFile(null);
      setCoverPreview(null);

      setTimeout(() => {
        setNotification({
          type: "",
          message: "",
        });
      }, 3000);

    } catch (err) {

      console.error(err);

      setNotification({
        type: "error",
        message: "Erreur upload couverture",
      });

    } finally {

      setCoverLoading(false);

    }
  };

  const fetchNotifications = async () => {
    try {

      if (!user?.id) return;

      const res = await axios.get(
        `http://localhost:5000/api/notifications/${user.id}`
      );

      setNotifications(res.data);

      // unread count
      const unread = res.data.filter(
        (n) => !n.is_read
      ).length;

      setNotificationCount(unread);

    } catch (err) {
      console.error("NOTIF ERROR:", err);
    }
  };

  const fetchStories = async () => {

    if (!user?.id) return;

    try {

      const res = await axios.get(
        `http://localhost:5000/api/stories/${user.id}`
      );

      setStories(res.data);

    } catch (err) {
      console.error(err);
    }
  };

  const buildCommentTree = (comments) => {
    const map = {};
    const roots = [];

    comments.forEach((c) => {
      map[c.id] = {
        ...c,
        replies: [],
      };
    });

    comments.forEach((c) => {
      if (c.parent_id) {
        map[c.parent_id]?.replies.push(map[c.id]);
      } else {
        roots.push(map[c.id]);
      }
    });

    return roots;
  };
  const [replyInputs, setReplyInputs] = useState({});
  const [replyingTo, setReplyingTo] = useState(null);
  const toggleReply = (commentId) => {
      setReplyingTo((prev) =>
        prev === commentId ? null : commentId
      );
    };
  const handleReply = async (
  postId,
  parentId
  ) => {

  const text = replyInputs[parentId];

  if (!text?.trim()) return;

  try {

      await axios.post(
      "http://localhost:5000/api/comments/reply",
      {
          content: text,
          userId: user.id,
          postId,
          parentId,
      }
      );
      // 🔥 trouver le commentaire parent
    let parentComment = null;

    const postComments = comments[postId] || [];

    const findComment = (list) => {
      for (const c of list) {

        if (c.id === parentId) {
          parentComment = c;
          return;
        }

        if (c.replies?.length) {
          findComment(c.replies);
        }
      }
    };

    findComment(postComments);

    // ✅ éviter notif sur soi-même
    if (
      parentComment &&
      parentComment.user_id !== user.id
    ) {

      // ✅ notification reply
      await axios.post(
        "http://localhost:5000/api/notifications",
        {
          user_id: parentComment.user_id, // 🔥 auteur du commentaire
          sender_id: user.id, // 🔥 celui qui répond
          post_id: postId,
          type: "reply",
          content: "a répondu à votre commentaire",
        }
      );

    }

      setReplyInputs((prev) => ({
      ...prev,
      [parentId]: "",
      }));

      await fetchComments(postId);

  } catch (err) {
      console.error(err);
  }
  };
  const storyReactions = [
    {
      type: "like",
      icon: ThumbsUp,
      color: "text-blue-500",
    },
    {
      type: "heart",
      icon: Heart,
      color: "text-red-500",
    },
    {
      type: "laugh",
      icon: Laugh,
      color: "text-yellow-400",
    },
  ];
  const commentReactions = [
    {
      type: "like",
      icon: ThumbsUp,
      color: "text-blue-500"
    },
    {
      type: "heart",
      icon: Heart,
      color: "text-red-500"
    },
    {
      type: "laugh",
      icon: Laugh,
      color: "text-yellow-400"
    },
  ];
  const reactStory = async (story, reaction) => {

    try {

      // ✅ envoyer réaction story
      await axios.post(
        `http://localhost:5000/api/story-react/${story.id}`,
        {
          userId: user.id,
          reaction: reaction.type,
        }
      );

      // ✅ éviter notif sur soi-même
      if (story.user_id !== user.id) {

        let content = "";

        // 🔥 message selon réaction
        if (reaction.type === "like") {
          content = "a aimé votre story";
        }

        if (reaction.type === "heart") {
          content = "a adoré votre story";
        }

        if (reaction.type === "laugh") {
          content = "a réagi à votre story";
        }

        // ✅ créer notification
        await axios.post(
          "http://localhost:5000/api/notifications",
          {
            user_id: story.user_id, // 🔥 propriétaire de la story
            sender_id: user.id, // 🔥 celui qui réagit
            story_id: story.id,
            type: "story_like",
            content,
          }
        );

      }

      // ✅ notification locale
      setNotification({
        type: "success",
        message: "Réaction envoyée",
      });

      setTimeout(() => {
        setNotification({
          type: "",
          message: "",
        });
      }, 3000);

      // refresh notifications
      fetchNotifications();

    } catch (err) {
      console.error(err);
    }
  };
  const reactComment = async (
    commentId,
    reaction,
    postId
  ) => {

    try {

      await axios.post(
        `http://localhost:5000/api/reactCom/${commentId}`,
        {
          userId: user.id,
          reaction,
        }
      );

      // await fetchComments(selectedPostId);
      // refresh immédiat
      await fetchComments(postId);

    } catch (err) {
      console.error(err);
    }
  };

  const fetchComments = async (postId) => {
    try {
      const res = await axios.get(
        `http://localhost:5000/api/comments/${postId}`,
        {
          params: {
            userId: user.id,
          },
        }
      );

      setComments((prev) => ({
        ...prev,
        [postId]: res.data,
      }));
    } catch (err) {
      console.error(err);
    }
  };

  const openPostLightbox = (media, index = 0) => {
    setPostLightboxItems(media);
    setPostLightboxIndex(index);
    setPostLightbox(true);
  };

  const closePostLightbox = () => {
    setPostLightbox(false);
    setPostLightboxItems([]);
    setPostLightboxIndex(0);
  };

  const nextPostMedia = () => {
    setPostLightboxIndex((prev) =>
      prev === postLightboxItems.length - 1 ? 0 : prev + 1
    );
  };

  const prevPostMedia = () => {
    setPostLightboxIndex((prev) =>
      prev === 0 ? postLightboxItems.length - 1 : prev - 1
    );
  };

  const fetchReactionDetails = async (postId) => {
    try {
      setSelectedPostId(postId);
      const res = await axios.get(
        `http://localhost:5000/api/react/details/${postId}`
      );

      setReactionUsers(res.data);
      setSelectedReactionPost(postId);
      setOpenReactionDetails(true);
      setReactionTab("all");
    } catch (err) {
      console.error(err);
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
      // ✅ créer notification
      await axios.post(
        "http://localhost:5000/api/notifications",
        {
          user_id: id, // 🔥 celui qui reçoit
          sender_id: user.id, // 🔥 celui qui envoie
          type: "friend_request",
          content: "vous a envoyé une demande d’amis",
        }
      );
      // remove from suggestions instantly
      setSuggestions((prev) => prev.filter((u) => u.id !== id));
      // ✅ notification locale UI
      setNotification({
        type: "success",
        message: "Demande d’amis envoyée",
      });
      // auto remove
      setTimeout(() => {
        setNotification({
          type: "",
          message: "",
        });
      }, 3000);
      // ✅ refresh notifications
      fetchNotifications();

      // console.log(res.data.message);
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

  // const accept = async (id) => {
  //   const token = localStorage.getItem("token");

  //   await axios.put(
  //     `http://localhost:5000/api/friendships/accept/${id}`,
  //     {},
  //     { headers: { Authorization: `Bearer ${token}` } }
  //   );
  //   setRequests((prev) => prev.filter((r) => r.request_id !== id));
  // };
  const accept = async (id, senderId) => {
    const token = localStorage.getItem("token");

    try {

      // ✅ accepter la demande
      await axios.put(
        `http://localhost:5000/api/friendships/accept/${id}`,
        {},
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      // ✅ créer notification pour celui qui a envoyé la demande
      await axios.post(
        "http://localhost:5000/api/notifications",
        {
          user_id: senderId, // 🔥 RECEIVER = celui qui a envoyé la demande
          sender_id: user.id, // 🔥 celui qui accepte
          type: "friend_accept",
          content: "a accepté votre demande d’amis",
        }
      );

      // ✅ refresh UI
      setRequests((prev) =>
        prev.filter((r) => r.request_id !== id)
      );

      // ✅ notification locale
      setNotification({
        type: "success",
        message: "Demande acceptée",
      });

      setTimeout(() => {
        setNotification({
          type: "",
          message: "",
        });
      }, 3000);

      // ✅ refresh notifications
      fetchNotifications();

    } catch (err) {
      console.error(err);
    }
  };

  const decline = async (id, senderId) => {
    const token = localStorage.getItem("token");
    try {
    await axios.put(
      `http://localhost:5000/api/friendships/decline/${id}`,
      {},
      { headers: { Authorization: `Bearer ${token}` } }
    );
    // ✅ créer notification
    await axios.post(
      "http://localhost:5000/api/notifications",
      {
        user_id: senderId, // 🔥 celui qui a envoyé la demande
        sender_id: user.id, // 🔥 celui qui refuse
        type: "friend_decline",
        content: "a refusé votre demande d’amis",
      }
    );
    setRequests((prev) => prev.filter((r) => r.request_id !== id));
    // ✅ notification locale
    setNotification({
      type: "error",
      message: "Demande refusée",
    });

    setTimeout(() => {
      setNotification({
        type: "",
        message: "",
      });
    }, 3000);

    // ✅ refresh notifications
    fetchNotifications();
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    const token = localStorage.getItem("token");

    axios.get("http://localhost:5000/api/friendships", {
      headers: { Authorization: `Bearer ${token}` }
    }).then(res => {
      console.log(res.data);
      setFriends(res.data);
  }); // stoop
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

  // useEffect(() => {
  //   const token = localStorage.getItem("token"); // ✅ AJOUT ICI

  //   if (!token) return;

  //   axios
  //     .get("http://localhost:5000/api/users/me", {
  //       headers: { Authorization: `Bearer ${token}` },
  //     })
  //     .then((res) => setUser(res.data))
  //     .catch((err) => {
  //       console.error(err);
  //       if (err.response?.status === 401) {
  //         navigate("/login");
  //       }
  //     });
  // }, [navigate]);

  // ==========================================
  // HOME - FETCH CONNECTED USER / SECURE LINK
  // ==========================================

  useEffect(() => {
    let cancelled = false;

    const loadHomeUser = async () => {
      if (!navigator.onLine) {
        setIsOnline(false);

        showNotification(
          "warning",
          "Connexion Internet requise pour charger votre compte."
        );

        return;
      }

      try {
        let token =
          localStorage.getItem("token") ||
          sessionStorage.getItem("token");

        // ==========================================
        // VALIDATE SECURE FLUX URL
        // ==========================================

        if (secureLinkToken) {
          const secureResponse = await axios.get(
            `http://localhost:5000/api/auth/secure-link/${encodeURIComponent(secureLinkToken)}`
          );

          if (cancelled) return;

          token = secureResponse.data.token;

          if (!token) {
            throw new Error("Token de session absent.");
          }

          // Conserver le JWT dans le stockage utilisé
          // par l'application
          if (localStorage.getItem("token")) {
            localStorage.setItem("token", token);
          } else {
            sessionStorage.setItem("token", token);
          }

          // Retirer le token sécurisé de l'URL
          // navigate("/flux", { replace: true });
        }

        // ==========================================
        // VERIFY AUTHENTICATION
        // ==========================================

        if (!token) {
          navigate("/login");
          return;
        }

        // ==========================================
        // FETCH CONNECTED USER
        // ==========================================

        const res = await axios.get(
          "http://localhost:5000/api/users/me",
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        if (cancelled) return;

        setUser(res.data);

      } catch (err) {
        if (cancelled) return;

        if (
          err.response?.status === 401 ||
          err.response?.status === 404
        ) {
          localStorage.removeItem("token");
          sessionStorage.removeItem("token");

          showNotification(
            "error",
            "Lien sécurisé invalide, expiré ou session non valide."
          );

          navigate("/login");
          return;
        }

        showNotification(
          "error",
          err.response
            ? "Erreur lors du chargement de votre profil."
            : "Impossible de joindre le serveur."
        );
      }
    };

    loadHomeUser();

    return () => {
      cancelled = true;
    };

  }, [navigate, secureLinkToken]);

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
    const closeExcludeList = (e) => {
      if (
        excludeRef.current &&
        !excludeRef.current.contains(e.target)
      ) {
        setShowExcludeList(false);
      }
    };

    document.addEventListener("mousedown", closeExcludeList);

    return () => {
      document.removeEventListener("mousedown", closeExcludeList);
    };
  }, []);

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
  const toggleComments = async (postId) => {
    const isOpen = openComments[postId];

    setOpenComments((prev) => ({
      ...prev,
      [postId]: !prev[postId],
    }));

    if (!isOpen) {
      await fetchComments(postId);
    }
  };
  const handleComment = async (postId) => {
    const text = commentInputs[postId];

    if (!text?.trim()) return;

    try {
      await axios.post(
        "http://localhost:5000/api/comments",
        {
          content: text,
          userId: user.id,
          postId,
        }
      );
      // 🔥 récupérer le post concerné
      const currentPost = posts.find(
        (p) => p.id === postId
      );
      // ✅ éviter notif sur soi-même
      if (
        currentPost &&
        currentPost.user_id !== user.id
      ) {

        // ✅ notification commentaire
        await axios.post(
          "http://localhost:5000/api/notifications",
          {
            user_id: currentPost.user_id, // 🔥 propriétaire du post
            sender_id: user.id, // 🔥 celui qui commente
            post_id: postId,
            type: "comment",
            content: "a commenté votre publication",
          }
        );

      }

      setCommentInputs((prev) => ({
        ...prev,
        [postId]: "",
      }));

      await fetchComments(postId);

    } catch (err) {
      console.error(err);
    }
  };

  const deleteComment = async (
    commentId,
    postId
  ) => {

    try {

      await axios.delete(
        `http://localhost:5000/api/comments/${commentId}`,
        {
          data: {
            userId: user.id,
          },
        }
      );

      // ✅ notification suppression
      showNotification(
        "success",
        "Commentaire supprimé !"
      );

      await fetchComments(postId);

    } catch (err) {
      console.error(err);
      showNotification(
        "error",
        "Erreur suppression commentaire"
      );
    }
  };
  // const showNotification = (type, message) => {

  //   setNotification({
  //     type,
  //     message,
  //   });

  //   setTimeout(() => {
  //     setNotification({
  //       type: "",
  //       message: "",
  //     });
  //   }, 3000);

  // };

  // ==========================================
  // GLOBAL HOME NOTIFICATION SYSTEM
  // ==========================================

  const showNotification = (type, message) => {
    if (!message) return;

    setNotification({
      type,
      message,
    });

    window.setTimeout(() => {
      setNotification((prev) => {
        // Ne pas effacer une notification plus récente
        if (prev.message === message) {
          return {
            type: "",
            message: "",
          };
        }

        return prev;
      });
    }, 3500);
  };
  // ==========================================
  // HOME - AUTHENTICATION + INTERNET GUARD
  // ==========================================

  const getHomeToken = () => {
    return (
      localStorage.getItem("token") ||
      sessionStorage.getItem("token")
    );
  };

  const requireHomeAuth = () => {
    // 1. Vérifier la connexion Internet
    if (!navigator.onLine) {
      setIsOnline(false);

      showNotification(
        "warning",
        "Connexion Internet requise pour continuer."
      );

      return false;
    }

    // 2. Vérifier le token
    const token = getHomeToken();

    if (!token) {
      showNotification(
        "error",
        "Vous devez être connecté pour continuer."
      );

      navigate("/login");
      return false;
    }

    // 3. Vérifier l'utilisateur
    if (!user?.id) {
      showNotification(
        "warning",
        "Votre compte est en cours de vérification."
      );

      return false;
    }

    return true;
  };

  const [editingComment, setEditingComment] = useState(null);
  const [editInput, setEditInput] = useState("");
  const editComment = async (
    commentId,
    postId
  ) => {

    if (!editInput.trim()) return;

    try {

      await axios.put(
        `http://localhost:5000/api/comments/${commentId}`,
        {
          content: editInput,
          userId: user.id,
        }
      );

      setEditingComment(null);
      setEditInput("");

      // ✅ notification modification
      showNotification(
        "success",
        "Commentaire modifié !"
      );

      await fetchComments(postId);

    } catch (err) {
      console.error(err);
      showNotification(
        "error",
        "Erreur modification commentaire"
      );
    }
  };
  const hideComment = async (
    commentId,
    postId
  ) => {

    try {

      await axios.post(
        `http://localhost:5000/api/comments/hide/${commentId}`,
        {
          userId: user.id,
        }
      );

      await fetchComments(postId);

    } catch (err) {
      console.error(err);
    }
  };
  const reportComment = async (
    commentId
  ) => {

    try {

      await axios.post(
        `http://localhost:5000/api/comments/report/${commentId}`,
        {
          userId: user.id,
          reason: "Contenu inapproprié",
        }
      );

    } catch (err) {
      console.error(err);
    }
  };

  const [previews, setPreviews] = useState([]);
  const [selectedFiles, setSelectedFiles] = useState([]);

  const filteredFriends = friends.filter((friend) =>
    friend.name.toLowerCase().includes(searchValue.toLowerCase())
  );
  // const filteredFriends = friends.filter((friend) =>
  //   friend.name
  //       .toLowerCase()
  //       .includes(searchFriend.toLowerCase())
  // );

  const filteredRequests = requests.filter((req) =>
    req.name.toLowerCase().includes(searchValue.toLowerCase())
  );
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
  const handleFriendSelection = (id, name) => {
    setIdentifiedUsers((prev) => {
      const exists = prev.find((f) => f.id === id);

      if (exists) {
        return prev.filter((f) => f.id !== id);
      } else {
        return [...prev, { id, name }];
      }
    });
  };

  const fetchPosts = async () => {
    const token = localStorage.getItem("token");
    if (!token) {
      console.log("Aucun token trouvé");
      navigate("/login");
      return;
    }
    try {
      const res = await axios.get("http://localhost:5000/api/posts", {
        headers: { Authorization: `Bearer ${token}` }
      });

      setPosts(res.data);
      res.data.forEach((post) => {
        fetchReactions(post.id);
      });
    } catch (err) {
      console.error("Erreur fetchPosts:", err);
      if (err.response?.status === 401) {
        localStorage.removeItem("token");
        navigate("/login");
      }
    }
  };

  // POST
  const handlePost = async (e) => {
    e.preventDefault();

    // Vérification
    const noText = !content?.trim();
    const noFiles = selectedFiles.length === 0;

    // if (noText && noFiles) {
    //   alert("Veuillez ajouter un texte ou un fichier avant de publier.");
    //   return;
    // }

    if (noText && noFiles) {
      setPostError("Veuillez ajouter un texte ou un fichier avant de publier.");

      // setTimeout(() => {
      //   setPostError("");
      // }, 3000);

      return;
    }

    const token = localStorage.getItem("token");

    const formData = new FormData();

    formData.append("content", content);
    formData.append("legend", legend);
    formData.append("audience", audience);
    formData.append("type", type);
    formData.append("identifiedUsers", JSON.stringify(identifiedUsers));
    formData.append("excludedUsers", JSON.stringify(excludedFriends.map(f => f.id)));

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

      // console.log(res.data);

      // ✅ Notification succès
      setNotification({
        type: "success",
        message: "Publication publiée avec succès",
      });

      // 🔥 auto remove après 4 secondes
      setTimeout(() => {
        setNotification({
          type: "",
          message: "",
        });
      }, 4000);

      // 🔥 ID DU POST CRÉÉ
      const createdPostId = res.data.postId || res.data.id;

      // ===============================
      // NOTIFICATION IDENTIFICATION
      // ===============================
      if (identifiedUsers.length > 0) {

        for (const friend of identifiedUsers) {

          await axios.post(
            "http://localhost:5000/api/notifications",
            {
              user_id: friend.id,
              sender_id: user.id,
              post_id: createdPostId,
              type: "mention",
              content: `vous a identifié dans une publication.`,
              // content: `${user.name} vous a identifié dans une publication.`,
            }
          );

        }

      }

      // ===============================
      // NOTIFICATION NOUVELLE PUBLICATION
      // ===============================
      if (friends.length > 0) {

        for (const friend of friends) {

          // 🔥 éviter de notifier soi-même
          if (friend.id === user.id) continue;

          // 🔥 amis exclusion
          const isExcluded = excludedFriends.some(
            (f) => f.id === friend.id
          );

          if (isExcluded) continue;

          // 🔥 vérifier si déjà identifié
          const isIdentified = identifiedUsers.some(
            (u) => u.id === friend.id
          );

          // 🔥 si identifié → NE PAS envoyer notif post
          if (isIdentified) continue;

          await axios.post(
            "http://localhost:5000/api/notifications",
            {
              user_id: friend.id,
              sender_id: user.id,
              post_id: createdPostId,
              type: "post",
              content: `a publié une nouvelle publication.`,
              // content: `${user.name} a publié une nouvelle publication.`,
            }
          );

        }

      }

      // 🔥 refresh du feed (sans reload page)
      await fetchPosts();

      // RESET
      setContent("");
      setLegend("");
      setSelectedFiles([]);
      setPreviews([]);
      setIdentifiedUsers([]);
      setExcludedFriends([]);
      setSearchFriend("");
      setShowFriendsList(false);
      setShowExcludeList(false);

    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    const close = (e) => {
      if (!e.target.closest(".friend-selector")) {
        setShowFriendsList(false);
      }
    };

    document.addEventListener("mousedown", close);

    return () => {
      document.removeEventListener("mousedown", close);
    };
  }, []);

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
  const handlePublishStory = async () => {

    if (!selectedFiles.length) return;

    try {

      const formData = new FormData();

      formData.append("userId", user.id);

      formData.append(
        "audience",
        storyAudience || "public"
      );

      formData.append(
        "allowed_users",
        allowedFriends.join(",")
      );

      formData.append(
        "hidden_users",
        hiddenFriends.join(",")
      );

      formData.append(
        "media",
        selectedFiles[0]
      );

      const res = await axios.post(
        "http://localhost:5000/api/stories",
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        }
      );

      // 🔥 récupérer ID story créée
      const createdStoryId =
        res.data.storyId || res.data.id;

      // ===============================
      // 🔔 NOTIFICATION STORY
      // “Jean a ajouté une story”
      // ===============================
      if (friends.length > 0) {

        for (const friend of friends) {

          // éviter soi-même
          if (friend.id === user.id) continue;

          await axios.post(
            "http://localhost:5000/api/notifications",
            {
              user_id: friend.id, // 🔥 ami qui reçoit
              sender_id: user.id, // 🔥 auteur story
              story_id: createdStoryId,
              type: "story",
              content: "a ajouté une story.",
            }
          );

        }

      }

      await fetchStories();

      // RESET
      setIdentifiedUsers([]);
      setSelectedFiles([]);
      setSelectedImage(null);
      setIsStoryModalOpen(false);

    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    const token = localStorage.getItem("token");

    if (token) {
      fetchPosts();
    } else {
      navigate("/login");
    }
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
  const [isTablet, setIsTablet] = useState(false);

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
    const checkScreenSize = () => {
      const width = window.innerWidth;

      setIsMobile(width < 768);
      setIsTablet(width >= 768 && width < 1024);
    };

    checkScreenSize();

    window.addEventListener("resize", checkScreenSize);

    return () => window.removeEventListener("resize", checkScreenSize);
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

  const openLightbox = async (story, index) => {
    setLightboxItems(stories); // ton tableau de stories
    setLightboxIndex(index);
    setLightbox(story);
    try {

      // ✅ éviter notif sur sa propre story
      if (story.user_id !== user.id) {

        // ===============================
        // 🔥 enregistrer vue story
        // ===============================
        await axios.post(
          `http://localhost:5000/api/story-view/${story.id}`,
          {
            viewerId: user.id,
          }
        );

        // ===============================
        // 🔔 notification vue story
        // “Marie a vu votre story”
        // ===============================
        await axios.post(
          "http://localhost:5000/api/notifications",
          {
            user_id: story.user_id, // 🔥 propriétaire story
            sender_id: user.id, // 🔥 viewer
            story_id: story.id,
            type: "story_view",
            content: "a vu votre story.",
          }
        );

      }

    } catch (err) {
      console.error(err);
    }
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

    if (user?.id) {
      fetchNotifications();
      fetchStories();
    }

  }, [user]);

  useEffect(() => {

    if (!user?.id) return;

    const interval = setInterval(() => {
      fetchNotifications();
    }, 5000);

    return () => clearInterval(interval);

  }, [user]);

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
  // const lastMessages = {
  //   "Rio Allane": { text: "Rio a envoyé une photo", isMe: false, time: "4 j" },
  //   "Paquita": { text: "No messages yet." },
  //   "Natacha": { text: "Inn zan no tenen'ndri ao 😄", isMe: true, time: "1 h" }
  // };
  // const reactions = [
  //   { type: "like", icon: ThumbsUp },
  //   { type: "love", icon: Heart },
  //   { type: "haha", icon: Laugh },
  //   { type: "wow", icon: Smile },
  //   { type: "sad", icon: Frown },
  //   { type: "angry", icon: Angry },
  // ];

  const reactions = [
    { type: "like", icon: ThumbsUp },
    { type: "heart", icon: Heart },
    { type: "angry", icon: Angry },
  ];

  // const reactionColors = {
  //   like: "text-blue-500",
  //   love: "text-red-500",
  //   haha: "text-yellow-400",
  //   wow: "text-yellow-300",
  //   sad: "text-blue-300",
  //   angry: "text-orange-500",
  // };

  const reactionColors = {
    like: "text-blue-500",
    heart: "text-red-500",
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
  const selectReaction = async (post, reaction) => {
    try {
      await axios.post(
        `http://localhost:5000/api/react/${post.id}`,
        {
          userId: user.id,
          reaction: reaction.type,
        }
      );
      // ✅ éviter notification sur soi-même
      if (post.user_id !== user.id) {

        // 🔥 message selon réaction
        let content = "";

        if (reaction.type === "like") {
          content = "a aimé votre publication";
        }

        if (reaction.type === "heart") {
          content = "a adoré votre publication";
        }

        if (reaction.type === "angry") {
          content = "a réagi à votre publication";
        }

        // ✅ créer notification
        await axios.post(
          "http://localhost:5000/api/notifications",
          {
            user_id: post.user_id, // 🔥 propriétaire du post
            sender_id: user.id, // 🔥 celui qui réagit
            post_id: post.id,
            type: "post_like",
            content,
          }
        );

      }

      setSelectedReaction((prev) => ({
        ...prev,
        [post.id]: reaction,
      }));

      triggerBurst(reaction);

      setActiveReactionPost(null);

      fetchReactions(post.id);
    } catch (err) {
      console.error(err);
    }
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

  // const formatTime = (timestamp) => {
  //   const date = new Date(timestamp);
  //   return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  // };

  const handleExcludeFriend = (id, name) => {
    setExcludedFriends((prev) => {
      const exists = prev.find((f) => f.id === id);

      if (exists) {
        return prev.filter((f) => f.id !== id);
      } else {
        return [...prev, { id, name }];
      }
    });
  };

  const fetchReactions = async (postId) => {
    try {
      const res = await axios.get(
        `http://localhost:5000/api/react/${postId}`
      );

      setReactionCounts((prev) => ({
        ...prev,
        [postId]: {
          likeCount: Number(res.data.likeCount || 0),
          heartCount: Number(res.data.heartCount || 0),
          angryCount: Number(res.data.angryCount || 0),
        },
      }));
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className={`min-h-screen transition-all duration-500 ease-in-out`}>
      {notification.message && (
        <Notification type={notification.type} message={notification.message} onClose={() => setNotification({ type: "", message: "" })}/>
      )}
      {showLoader && <Preloader text="LOGGING OUT..." />}

      {(isMobile || isTablet) && (
        <button
          onClick={() => setOpenRightSidebar(true)}
          className="fixed bottom-20 right-4 z-[100] w-10 h-10 bg-white/20 backdrop-blur-xl border border-white/20 p-2 rounded-full shadow-xl"
        >
          <Menu size={21} />
        </button>
      )}

      <div className={`fixed inset-0 md:inset-auto md:bottom-4 md:right-4 flex gap-3 md:z-50 items-end ${ openChats.length > 0 ? "z-[9999]" : ""}`}>
        {openChats.map((chat) => (
          <FloatingChat
            key={chat.id}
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
        {/* <h1 className="font-bold text-lg">GlassUI</h1> */}
        {/* <GlassLogo /> */}
        {/* <img src="http://localhost:5000/uploads/Lion.png" className="w-[40px] h-[40px] object-cover"/> */}
        <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="flex items-center gap-3">
          {/* FLUENTIA 3D LOGO */}
          <div className="w-11 h-11 flex items-center justify-center shrink-0">
            <img
              src={`${
                process.env.REACT_APP_API_URL || "http://localhost:5000"
              }/uploads/Illustration3D/Emblème F néon en verre gélifié-1.png`}
              alt="Flux Logo"
              className="w-14 h-14 object-contain drop-shadow-[0_0_12px_rgba(0,180,255,0.35)]"
              draggable={false}
            />
          </div>

          {/* BRAND NAME */}
          <div>
            <h1 className="text-xl font-bold tracking-tight">Flux</h1>

            <p className="text-[10px] text-slate-400 uppercase tracking-[0.25em]">
              connect
            </p>
          </div>
        </motion.div>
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
              { name: "Messages", icon: AiOutlineMessage, badge: unreadMessagesCount > 0 ? unreadMessagesCount : null, },
              { name: "Notifications", icon: AiOutlineBell, badge: notificationCount > 0 ? notificationCount : null, },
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
                      if (item.name === "Explore") {
                        if (!requireHomeAuth()) return;
                        window.open("/fluentia", "_blank", "noopener,noreferrer");
                        return;
                      }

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

                      {friends.map((friend, i) => {
                        const msg = lastMessages[friend.id]; // ou friend.name si tu utilises le nom

                        return (
                          <div
                            key={friend.id}
                            onClick={() =>
                              openChat({
                                id: friend.id,
                                name: friend.name,
                                avatar: getAvatar(friend),
                              })
                            }
                            className="flex items-center gap-3 p-2 hover:bg-white/10 rounded cursor-pointer"
                          >
                            {/* Avatar */}
                            <img src={getAvatar(friend)} className="w-10 h-10 rounded-full" alt={friend.name} />

                            {/* Texte */}
                            <div className="flex flex-col flex-1 overflow-hidden">

                              {/* Nom + heure */}
                              <div className="flex justify-between items-center">
                                <span className="text-sm font-semibold">
                                  {friend.name}
                                </span>

                                <span className="text-xs opacity-60">
                                  {/* {msg?.time || ""} */}
                                  {/* {msg?.time && <TimeAgo date={msg.time} />} */}
                                  {/* <TimeAgo date={msg.sent_at} /> */}
                                  {msg?.sent_at && <TimeAgo date={msg.sent_at} />}
                                </span>
                              </div>

                              {/* Dernier message */}
                              <span className="text-xs opacity-70 truncate">
                                {getLastMessagePreview(msg, friend.name)}
                              </span>
                              {/* <span className="text-xs opacity-70 truncate">
                                {msg?.text
                                  ? `${msg.isMe ? "Vous: " : ""}${msg.text}`
                                  : "Aucun message"}
                              </span> */}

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

                      <div className='max-h-[14rem] overflow-y-auto [&::-webkit-scrollbar]:w-0'>
                        {notifications.length > 0 ? (
                        notifications.map((notif) => (
                          <div
                          key={notif.id}
                          onClick={async () => {

                            try {

                              // mark as read
                              await axios.put(
                                `http://localhost:5000/api/notifications/${notif.id}/read`
                              );

                              fetchNotifications();

                            } catch (err) {
                              console.error(err);
                            }

                            if (notif.type === "story_like") {

                              const story = stories.find(
                                (s) => s.id === notif.story_id
                              );

                              if (story) {
                                setLightbox(story);
                              }

                            }

                            setSelectedPost(notif.post_id);

                            setOpenNotifications(false);

                          }}
                          className={`
                            flex gap-3 p-2 rounded cursor-pointer transition
                            hover:bg-white/10
                            ${!notif.is_read ? "bg-white/10" : ""}
                          `}
                        >
                          <img src={getAvatar(notif)} className="w-8 h-8 rounded-full object-cover"/>

                          <div className="flex-1">

                          <p className="text-sm">

                          {notif.type === "cover_update" ? (
                            <>
                              <strong>
                                {notif.sender_name || "Utilisateur"}
                              </strong>{" "}
                              a mis à jour sa photo de couverture.
                            </>
                          ) : notif.type === "story" ? (
                            <>
                              <strong>
                                {notif.sender_name || "Utilisateur"}
                              </strong>{" "}
                              a ajouté une story.
                            </>
                          ) : notif.type === "story_view" ? (
                            <>
                              <strong>
                                {notif.sender_name || "Utilisateur"}
                              </strong>{" "}
                              a vu votre story.
                            </>
                          ) : (
                            <>
                              <strong>
                                {notif.sender_name || "Utilisateur"}
                              </strong>{" "}
                              {notif.content}
                            </>
                          )}

                          </p>

                            <span className="text-xs opacity-60">
                              {/* {new Date(notif.created_at).toLocaleString()} */}
                              <TimeAgo date={notif.createdAt || notif.created_at || notif.date} />
                            </span>

                          </div>

                          </div>
                        ))
                        ) : (
                          <p className="text-sm opacity-60">
                            Aucune notification
                          </p>
                        )}
                      </div>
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
              // grabCursor={true}
              centeredSlides={true}
              slidesPerView={"auto"}
              spaceBetween={0}
              // loop={true}
              loop={stories.length >= 5}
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
                      <img src={`http://localhost:5000/uploads/stories/${story.media}`} className="w-full h-56 object-cover rounded-xl mb-3 story-media" alt=""/>
                      <div className="story-overlay">
                        <img src={getAvatar(story)} alt="" className="story-avatar"/>
                        <span className="story-username">{story.username}</span>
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
            const postReactions = reactionCounts[post.id] || {};
            const totalReactions =
              (postReactions.likeCount || 0) +
              (postReactions.heartCount || 0) +
              (postReactions.angryCount || 0);
            return (
            <React.Fragment key={post.id}>

              {/* POST */}
              <motion.div
                initial={{ opacity: 0, y: 40 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className={`p-5 mb-6 rounded-2xl ${glass}`}
              >
                <div className="flex justify-between gap-3 mb-4">
                  <div className="flex items-center gap-3 mb-4">
                    <img src={getAvatar(post)} className="w-10 h-10 rounded-full"/>
                    <div>
                      <p className="font-semibold">{post.username}</p>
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
                  ) : post.type === "update_cover" ? (
                    <>
                      <strong>{post.username}</strong> a mis à jour sa photo de couverture
                    </>
                  ) : (
                    post.legend
                  )}
                  {post.identified_users?.map((user) => (
                    <span key={user.id} className="font-bold">
                      &nbsp;@{user.name}
                    </span>
                  ))}
                </p>

                <div className="relative w-full rounded-xl overflow-hidden mb-4">
                  {/* 1 MEDIA */}
                  {media.length === 1 && (
                    <div className="w-full max-h-[24rem] overflow-hidden">
                      {media[0].type === "image" ? (
                        <img
                          src={`http://localhost:5000/uploads/posts/${media[0].url}`} onClick={() => openPostLightbox(media, 0)}
                          className="w-full max-h-[24rem] object-cover object-center cursor-pointer"
                        />
                      ) : (
                        <video
                          src={`http://localhost:5000/uploads/posts/${media[0].url}`} onClick={() => openPostLightbox(media, 0)}
                          controls
                          className="w-full max-h-[24rem] object-cover cursor-pointer"
                        />
                      )}
                    </div>
                  )}

                  {/* 2 MEDIAS */}
                  {media.length === 2 && (
                    <div className="grid grid-cols-2 gap-[2px] h-[24rem]">
                      {media.map((m, i) => (
                        <div key={i} className="overflow-hidden">
                          {m.type === "image" ? (
                            <img
                              src={`http://localhost:5000/uploads/posts/${m.url}`} onClick={() => openPostLightbox(media, i)}
                              className="w-full h-full object-cover cursor-pointer hover:scale-105 transition duration-300"
                            />
                          ) : (
                            <video
                              src={`http://localhost:5000/uploads/posts/${m.url}`} onClick={() => openPostLightbox(media, i)}
                              controls
                              className="w-full h-full object-cover cursor-pointer"
                            />
                          )}
                        </div>
                      ))}
                    </div>
                  )}

                  {/* 3 MEDIAS */}
                  {media.length === 3 && (
                    <div className="grid grid-cols-2 gap-[2px] h-[24rem]">

                      {/* grande image gauche */}
                      <div className="h-[24rem] overflow-hidden">
                        {media[0].type === "image" ? (
                          <img
                            src={`http://localhost:5000/uploads/posts/${media[0].url}`} onClick={() => openPostLightbox(media, 0)}
                            className="w-full h-full object-cover cursor-pointer hover:scale-105 transition duration-300"
                          />
                        ) : (
                          <video
                            src={`http://localhost:5000/uploads/posts/${media[0].url}`} onClick={() => openPostLightbox(media, 0)}
                            controls
                            className="w-full h-full object-cover cursor-pointer"
                          />
                        )}
                      </div>

                      {/* droite */}
                      <div className="grid grid-rows-2 gap-[2px] max-h-[24rem]">

                        <div className="overflow-hidden">
                          {media[1].type === "image" ? (
                            <img
                              src={`http://localhost:5000/uploads/posts/${media[1].url}`} onClick={() => openPostLightbox(media, 1)}
                              className="w-full h-full object-cover cursor-pointer hover:scale-105 transition duration-300"
                            />
                          ) : (
                            <video
                              src={`http://localhost:5000/uploads/posts/${media[1].url}`} onClick={() => openPostLightbox(media, 1)}
                              controls
                              className="w-full h-full object-cover cursor-pointer"
                            />
                          )}
                        </div>

                        <div className="overflow-hidden">
                          {media[2].type === "image" ? (
                            <img
                              src={`http://localhost:5000/uploads/posts/${media[2].url}`} onClick={() => openPostLightbox(media, 2)}
                              className="w-full h-full object-cover cursor-pointer hover:scale-105 transition duration-300"
                            />
                          ) : (
                            <video
                              src={`http://localhost:5000/uploads/posts/${media[2].url}`} onClick={() => openPostLightbox(media, 2)}
                              controls
                              className="w-full h-full object-cover cursor-pointer"
                            />
                          )}
                        </div>

                      </div>
                    </div>
                  )}

                  {/* 4+ MEDIAS */}
                  {media.length >= 4 && (
                    <div className="grid grid-cols-2 gap-[2px] h-[24rem]">
                      {media.slice(0, 4).map((m, i) => (
                        <div key={i} className="relative overflow-hidden">

                          {m.type === "image" ? (
                            <img
                              src={`http://localhost:5000/uploads/posts/${m.url}`} onClick={() => openPostLightbox(media, i)}
                              className="w-full h-full object-cover cursor-pointer hover:scale-105 transition duration-300"
                            />
                          ) : (
                            <video
                              src={`http://localhost:5000/uploads/posts/${m.url}`} onClick={() => openPostLightbox(media, i)}
                              className="w-full h-full object-cover cursor-pointer"
                            />
                          )}

                          {/* overlay */}
                          {i === 3 && media.length > 4 && (
                            <div onClick={() => openPostLightbox(media, i)} className="absolute inset-0 bg-black/60 flex items-center justify-center text-white text-3xl font-bold cursor-pointer">
                              +{media.length - 4}
                            </div>
                          )}

                        </div>
                      ))}
                    </div>
                  )}
                  {post.content && (
                    <div>
                      <p className="whitespace-pre-wrap break-words">
                        {expandedPosts[post.id]
                          ? post.content
                          : post.content.length > 400
                            ? `${post.content.slice(0, 400)}...`
                            : post.content}
                      </p>

                      {post.content.length > 400 && (
                        <button
                          onClick={() =>
                            setExpandedPosts((prev) => ({
                              ...prev,
                              [post.id]: !prev[post.id],
                            }))
                          }
                          className="text-blue-400 text-sm mt-1 hover:underline"
                        >
                          {expandedPosts[post.id]
                            ? "Voir moins"
                            : "Voir plus"}
                        </button>
                      )}
                    </div>
                  )}
                  {post.type === "update_profile" && (
                    <div className="flex flex-col items-center">

                      <div className="relative">
                        <img
                          src={`http://localhost:5000/uploads/${post.avatar}`} onClick={() =>
                            openPostLightbox([
                              {
                                type: "image",
                                url: post.avatar,
                                isProfile: true,
                              },
                            ])
                          }
                          className="w-[14rem] h-[14rem] rounded-full object-cover border-4 border-white/20 shadow-lg cursor-pointer"
                        />
                      </div>

                    </div>
                  )}
                  {post.type === "update_cover" && (
                    <div className="flex flex-col items-center">

                      <div
                        className="relative w-full max-w-[38rem] h-[18rem] overflow-hidden rounded-3xl border border-white/20 shadow-2xl bg-black/20">
                        {/* Cover Image */}
                        <img src={`http://localhost:5000/uploads/couverture/${post.cover_photo}?t=${Date.now()}`} onClick={() =>
                          openPostLightbox([
                            {
                              type: "image",
                              url: post.cover_photo,
                              isCover: true,
                            },
                          ])
                        } alt="cover" className="w-full h-full object-cover cursor-pointer"/>
                        {/* Badge */}
                        <div
                          className="absolute bottom-4 left-4 px-4 py-2 rounded-2xl bg-black/40 backdrop-blur-xl border border-white/10 text-white text-sm font-medium">
                          Nouvelle photo de couverture
                        </div>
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
                  <div className="flex justify-between items-center">
                    {/* Raha hover no ampesaina i-acfficher-na ny MENU REACTIONS : onMouseEnter={() => handleMouseEnter(post)} onMouseLeave={handleMouseLeave} */}
                    <div className="relative reaction-container" onTouchStart={() => handleTouchStart(post.id)} onTouchEnd={handleTouchEnd}>
                      <button onClick={() => toggleReactionMenu(post.id)} className="flex items-center gap-1 px-3 py-1 rounded-full hover:bg-white/20">
                        {SelectedIcon ? (
                          <SelectedIcon className={`w-5 h-5 ${reactionColors[reaction.type]}`} />
                        ) : (
                          <ThumbsUp className="w-4 h-4" />
                        )}

                        <span className={reaction ? reactionColors[reaction.type] : ""}>
                          {reaction?.type || "Like"}
                        </span>
                      </button>

                      {/* MENU REACTIONS */}
                      <AnimatePresence>
                        {activeReactionPost === post.id && (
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
                  <div className="flex items-center gap-3">
                    {/* TOTAL REACTIONS */}
                    <div onClick={() => fetchReactionDetails(post.id)} className="flex items-center gap-1 text-sm opacity-80 cursor-pointer hover:opacity-100 transition">

                      {totalReactions > 0 && (
                        <>
                          <span>{totalReactions}</span>

                          <div className="flex -space-x-2">

                            {postReactions.likeCount > 0 && (
                              <div className="w-5 h-5 flex items-center justify-center text-white text-[10px]">
                                <ThumbsUp className="w-4 h-4 text-blue-500" />
                              </div>
                            )}

                            {postReactions.heartCount > 0 && (
                              <div className="w-5 h-5 flex items-center justify-center text-white text-[10px]">
                                <AiOutlineHeart className="w-5 h-5 text-red-500" />
                              </div>
                            )}

                            {postReactions.angryCount > 0 && (
                              <div className="w-5 h-5 flex items-center justify-center text-white text-[10px]">
                                <Angry className="w-4 h-4 text-orange-500" />
                              </div>
                            )}

                          </div>
                        </>
                      )}

                    </div>

                  </div>
                </div>
                {openComments[post.id] && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mt-4 p-4 rounded-xl bg-white/10 backdrop-blur-xl border border-white/20 max-h-[26rem] overflow-y-auto [&::-webkit-scrollbar]:w-0"
                  >
                    <div className="space-y-3">

                    {buildCommentTree(comments[post.id] || []).map((comment) => (
                      <CommentItem
                      key={comment.id}
                      comment={comment}
                      postId={post.id}

                      level={0}
                      getAvatar={getAvatar}
                      toggleReply={toggleReply}
                      replyingTo={replyingTo}
                      user={user}
                      replyInputs={replyInputs}
                      setReplyInputs={setReplyInputs}
                      handleReply={handleReply}
                      reactComment={reactComment}

                      reactionMenu={reactionMenu}
                      setReactionMenu={setReactionMenu}

                      optionsMenu={optionsMenu}
                      setOptionsMenu={setOptionsMenu}

                      fetchComments={fetchComments}
                      deleteComment={deleteComment}
                      hideComment={hideComment}
                      reportComment={reportComment}

                      editingComment={editingComment}
                      setEditingComment={setEditingComment}

                      editInput={editInput}
                      setEditInput={setEditInput}

                      editComment={editComment}
                    />
                    ))}

                    </div>

                    {/* INPUT */}
                    <div className="flex gap-2 mt-4 sticky bottom-0">
                      <input
                        type="text"
                        placeholder="Write a comment..."
                        value={commentInputs[post.id] || ""}
                        onChange={(e) =>
                          setCommentInputs((prev) => ({
                            ...prev,
                            [post.id]: e.target.value,
                          }))
                        }
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            handleComment(post.id);
                          }
                        }}
                        className="flex-1 px-3 py-2 rounded-full bg-white/10 dark:bg-black/30 backdrop-blur-2xl shadow-xl border border-white/20 outline-none text-sm"
                      />
                      <button onClick={() => handleComment(post.id)} className="px-3 py-1 bg-white/20 rounded-full">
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
          {(openRightSidebar || (!isMobile && !isTablet)) && (
            <>
              {/* OVERLAY (mobile only) */}
              {(isMobile || isTablet) && openRightSidebar && (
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
                initial={(isMobile || isTablet) ? { x: "100%" } : false}
                animate={{ x: 0 }}
                exit={(isMobile || isTablet) ? { x: "100%" } : {}}
                transition={{ type: "spring", stiffness: 260, damping: 25 }}
                className={`
                  ${(isMobile || isTablet)
                    ? "fixed top-0 right-0 h-full w-full z-[100] p-4"
                    : "hidden lg:block sticky top-28 self-start w-[30rem] h-[calc(100vh-8rem)] p-6"
                  }
                `}
              >
                <div ref={sidebarRef} className={`${glass} p-5 rounded-2xl h-full overflow-y-auto [&::-webkit-scrollbar]:w-0`}>
                  <div className={`sticky top-0 transition-all duration-300 ${isSidebarScrolled ? "bg-gradient-to-b from-white/20 to-white/10 backdrop-blur-2xl border-b border-white/20 shadow-lg z-50 pt-4 px-4 rounded-t-2xl": ""}`}>
                    {/* Header */}
                    <div className="flex justify-between items-center mb-4">
                      {(isMobile || isTablet) && (
                        <button onClick={() => setOpenRightSidebar(false)}><ChevronLeft size={30} /></button>
                      )}
                      <h2 className="text-xl font-semibold">Sidebar</h2>
                      {/* <LayoutPanelRight className="w-5 h-5 cursor-pointer" /> */}
                      <span className="text-xl cursor-pointer"><SlidersHorizontal className="w-5 h-5 cursor-pointer" /></span>
                    </div>

                    {/* Search */}
                    {activeTab !== "Post" && (
                      <div className="mb-4">
                        <input
                          type="text"
                          value={searchValue}
                          onChange={(e) => setSearchValue(e.target.value)}
                          placeholder={
                            activeTab === "Status"
                              ? "Rechercher un ami..."
                              : "Rechercher une demande..."
                          }
                          className="w-full px-4 py-2 rounded-full bg-transparent border border-white/30 outline-none shadow-xl"
                        />
                      </div>
                    )}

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
                          filteredFriends.map((friend) => (
                            <div key={friend.id} className="flex items-center gap-3">
                              <div className="relative">
                                <img src={getAvatar(friend)} className="rounded-full w-10 h-10 object-cover"/>

                                {/* 🔥 STATUS (fake pour le moment) */}
                                {/* <span className="absolute bottom-0 right-0 flex h-3 w-3">
                                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                                  <span className="relative inline-flex rounded-full h-3 w-3 bg-green-500 border-2 border-white"></span>
                                </span> */}
                                {/* 🔥 VRAI STATUS ONLINE / OFFLINE */}
                                {onlineUsers.includes(friend.id) || friend.is_online ? (
                                    <span className="absolute bottom-0 right-0 flex h-3 w-3">
                                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                                      <span className="relative inline-flex rounded-full h-3 w-3 bg-green-500 border-2 border-white"></span>
                                    </span>
                                  ) : (
                                    <span className="absolute bottom-0 right-0 flex h-3 w-3">
                                      <span className="relative inline-flex rounded-full h-3 w-3 bg-red-500 border-2 border-white"></span>
                                    </span>
                                  )}
                              </div>

                              <div>
                                <p className="font-semibold">{friend.name}</p>
                                {/* <p className="text-xs opacity-60"> ilActif y a 1min</p> */}
                                {onlineUsers.includes(friend.id) || friend.is_online ? (
                                    <p className="text-green-500 text-xs">
                                        En ligne
                                    </p>
                                ) : (
                                    <p className="text-xs opacity-60">
                                        Actif il y a <TimeAgo date={friend.last_seen ?? null} />
                                    </p>
                                )}
                              </div>
                            </div>
                          ))
                        )}
                      </>
                    )}

                    {activeTab === "Requests" && (
                      <>
                        {requests.length === 0 ? (
                            <p className="text-center opacity-60">Aucun demande pour le moment</p>
                          ) : (
                            filteredRequests.map((req) => (
                            <div key={req.request_id} className={`${glass} p-4 rounded-xl`}>
                              <div className="flex items-center gap-3 mb-3">
                                {/* <img src={`https://i.pravatar.cc/40?img=${req}`} className="rounded-full" /> */}
                                <img src={getAvatar(req)} className="rounded-full w-10 h-10"/>
                                <div>
                                  <p className="font-semibold">{req.name}</p>
                                  <p className="text-xs opacity-60">Wants to connect</p>
                                </div>
                              </div>
                              <div className="flex gap-3">
                                <button onClick={() => accept(req.request_id, req.user_id)} className="flex-1 py-1 rounded-full border border-white/30 hover:bg-white/20">
                                  Accept
                                </button>
                                <button onClick={() => decline(req.request_id, req.user_id)} className="flex-1 py-1 rounded-full border border-white/30 hover:bg-white/20">
                                  Decline
                                </button>
                              </div>
                            </div>
                          ))
                        )}
                      </>
                    )}

                    {activeTab === "Post" && (
                      <div className={`${glass} p-4 rounded-xl`}>
                        {/* NOTIFICATION */}
                        {postError && (
                              <div className="animate-pulse bg-red-500/20 border border-red-400/30 text-red-200 px-4 py-3 rounded-xl text-sm flex items-center gap-2">

                                <span className="text-lg">⚠️</span>

                                <div className="flex-1">
                                  <p className="font-medium">Publication impossible</p>
                                  <p className="text-xs opacity-80">
                                    {postError}
                                  </p>
                                </div>
                                <button
                                  type="button"
                                  onClick={() => setPostError("")}
                                  className="text-red-200 hover:text-white transition text-sm"
                                >
                                  ✕
                                </button>
                              </div>
                        )}
                        {/* PREVIEW FILES */}
                        {previews?.length > 0 && (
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
                        )}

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
                          <div className="friend-selector">
                            <div className="relative">

                              <input
                                value={searchFriend}
                                onFocus={() => setShowFriendsList(true)}
                                onChange={(e) => setSearchFriend(e.target.value)}
                                placeholder="Identifier des personnes"
                                className="w-full px-3 py-2 rounded bg-transparent border border-white/20 text-sm"
                              />

                              {/* USERS SELECTED */}
                              {identifiedUsers.length > 0 && (
                                <div className="flex flex-wrap gap-2 mt-2">
                                  {identifiedUsers.map((u) => (
                                    <div
                                      key={u.id}
                                      className="bg-blue-500/30 px-2 py-1 rounded-full text-xs flex items-center gap-2"
                                    >
                                      {u.name}

                                      <button
                                        type="button"
                                        onClick={() =>
                                          setIdentifiedUsers((prev) =>
                                            prev.filter((f) => f.id !== u.id)
                                          )
                                        }
                                        className="text-red-300"
                                      >
                                        ×
                                      </button>
                                    </div>
                                  ))}
                                </div>
                              )}

                              {/* FRIEND LIST */}
                              {showFriendsList && (
                                <div className={`${glass} absolute z-50 mt-2 w-full bg-white text-black rounded-xl shadow-lg max-h-52 overflow-y-auto`}>

                                  {friends
                                    ?.filter((f) =>
                                    (f?.name || "")
                                        .toLowerCase()
                                        .includes((searchFriend || "").toLowerCase())
                                    )
                                    .map((friend) => {
                                      const selected = identifiedUsers.some(
                                        (u) => u.id === friend.id
                                      );

                                      return (
                                        <div
                                          key={friend.id}
                                          onClick={() =>
                                            handleFriendSelection(friend.id, friend.name)
                                          }
                                          className={`px-3 py-2 cursor-pointer hover:bg-gray-100 flex items-center justify-between ${
                                            selected ? "bg-blue-100" : ""
                                          }`}
                                        >
                                          <span>{friend.name}</span>

                                          {selected && (
                                            <span className="text-blue-500 font-bold">
                                              ✓
                                            </span>
                                          )}
                                        </div>
                                      );
                                    })}

                                </div>
                              )}
                            </div>
                          </div>

                          {/* FRIEND LIST */}
                          {/* {showFriendsList && (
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
                          )} */}

                          {/* LEGEND */}
                          <input
                            value={legend}
                            onChange={(e) => setLegend(e.target.value)}
                            placeholder="Legend"
                            className="px-3 py-2 rounded bg-transparent border border-white/20 text-sm"
                          />

                          {/* CONTENT */}
                          {type === "text" && (
                            <input
                              value={content}
                              onChange={(e) => setContent(e.target.value)}
                              placeholder="Text"
                              className="px-3 py-2 rounded bg-transparent border border-white/20 text-sm"
                            />
                          )}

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
                          {audience === "friends_except" && (
                            <div className="friend-selector" ref={excludeRef}>
                              <div className="relative">

                                <input
                                  value={searchFriend}
                                  onFocus={() => setShowExcludeList(true)}
                                  onChange={(e) => setSearchFriend(e.target.value)}
                                  placeholder="Exclure des amis..."
                                  className="w-full px-3 py-2 rounded bg-transparent border border-white/20 text-sm"
                                />

                                {/* SELECTED */}
                                {excludedFriends.length > 0 && (
                                  <div className="flex flex-wrap gap-2 mt-2">
                                    {excludedFriends.map((u) => (
                                      <div
                                        key={u.id}
                                        className="bg-red-500/30 px-2 py-1 rounded-full text-xs flex items-center gap-2"
                                      >
                                        {u.name}

                                        <button
                                          type="button"
                                          onClick={() =>
                                            setExcludedFriends((prev) =>
                                              prev.filter((f) => f.id !== u.id)
                                            )
                                          }
                                        >
                                          ×
                                        </button>
                                      </div>
                                    ))}
                                  </div>
                                )}

                                {/* FRIEND LIST */}
                                {showExcludeList && (
                                  <div className={`${glass} mt-2 rounded-xl max-h-52 overflow-y-auto`}>
                                    {friends
                                      ?.filter((f) =>
                                        (f?.name || "")
                                          .toLowerCase()
                                          .includes((searchFriend || "").toLowerCase())
                                      )
                                      .map((friend) => {
                                      const selected = excludedFriends.some(
                                        (u) => u.id === friend.id
                                      );

                                      return (
                                        <div
                                          key={friend.id}
                                          onClick={() =>
                                            handleExcludeFriend(friend.id, friend.name)
                                          }
                                          className={`px-3 py-2 cursor-pointer flex justify-between ${
                                            selected ? "bg-red-200 text-black" : ""
                                          }`}
                                        >
                                          <span>{friend.name}</span>

                                          {selected && <span>✓</span>}
                                        </div>
                                      );
                                    })}
                                  </div>
                                )}
                              </div>
                            </div>
                          )}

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

      {/* <AnimatePresence>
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

              <p className="mb-4">{post.content}</p>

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

              <div className="flex items-center gap-4 mb-2 text-sm opacity-80">

                <div className="flex items-center gap-1">
                  <ThumbsUp className="w-4 h-4 text-blue-500" />
                  {reactionCounts[post.id]?.likeCount || 0}
                </div>

                <div className="flex items-center gap-1">
                  <Heart className="w-4 h-4 text-red-500" />
                  {reactionCounts[post.id]?.heartCount || 0}
                </div>

                <div className="flex items-center gap-1">
                  <Angry className="w-4 h-4 text-orange-500" />
                  {reactionCounts[post.id]?.angryCount || 0}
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
                  <div className="space-y-3">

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
      </AnimatePresence> */}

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
            <img src={`http://localhost:5000/uploads/stories/${lightbox.media}`} className="max-h-[90vh] rounded-xl"/>

            {lightboxItems.length > 1 && (
              <button
                onClick={goNextStory}
                className="absolute -right-14 top-1/2 text-4xl text-white"
              >
                ›
              </button>
            )}

            <div className="absolute bottom-24 left-1/2 -translate-x-1/2 flex gap-3 z-50">

            {storyReactions.map((reaction, index) => {

              const Icon = reaction.icon;

              return (
                <motion.button
                  key={index}
                  whileTap={{ scale: 0.85 }}
                  whileHover={{ scale: 1.15 }}
                  onClick={() => reactStory(lightbox, reaction)}
                  className="w-12 h-12 rounded-full bg-white/20 backdrop-blur-xl border border-white/20 flex items-center justify-center"
                >
                  <Icon className={`w-6 h-6 ${reaction.color}`} />
                </motion.button>
              );
            })}

            </div>

            <button
              onClick={closeLightbox}
              className="absolute -top-10 right-0 text-3xl text-white"
            >
              ×
            </button>

          </div>
        </div>
      )}

      {postLightbox && (
        <div
          onClick={closePostLightbox}
          className="fixed inset-0 bg-black/95 flex items-center justify-center z-[99999]"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full h-full flex items-center justify-center"
          >

            {/* CLOSE */}
            <button
              onClick={closePostLightbox}
              className="absolute top-5 right-5 text-white text-5xl z-50"
            >
              ×
            </button>

            {/* PREV */}
            {postLightboxItems.length > 1 && (
              <button
                onClick={prevPostMedia}
                className="absolute left-5 text-white text-6xl z-50"
              >
                ‹
              </button>
            )}

            {/* MEDIA */}
            {postLightboxItems[postLightboxIndex]?.type === "image" ? (
              <img
                src={
                  postLightboxItems[postLightboxIndex]?.isProfile
                    ? `http://localhost:5000/uploads/${postLightboxItems[postLightboxIndex].url}`
                    : postLightboxItems[postLightboxIndex]?.isCover
                    ? `http://localhost:5000/uploads/couverture/${postLightboxItems[postLightboxIndex].url}`
                    : `http://localhost:5000/uploads/posts/${postLightboxItems[postLightboxIndex].url}`
                }
                className="w-full h-full md:max-w-[95%] md:max-h-[95vh] object-contain rounded-xl"
              />
            ) : (
              <video
                src={`http://localhost:5000/uploads/posts/${postLightboxItems[postLightboxIndex].url}`}
                controls
                autoPlay
                className="w-full h-full md:max-w-[95%] md:max-h-[95vh] object-contain rounded-xl"
              />
            )}

            {/* NEXT */}
            {postLightboxItems.length > 1 && (
              <button
                onClick={nextPostMedia}
                className="absolute right-5 text-white text-6xl z-50"
              >
                ›
              </button>
            )}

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
                  <div onClick={() => setShowStorySettings(!showStorySettings)} className="w-11 h-11 flex items-center justify-center rounded-full cursor-pointer bg-white/20 backdrop-blur-[80px] rounded-full border border-white/30 outline-none w-1/3 py-2 shadow-xl px-4">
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

              <div className={`story-settings-sheet ${showStorySettings ? "active" : ""}`}>

            <div className="story-settings-container">

              {/* HEADER */}
              <div className="story-settings-header">

                <button
                  onClick={() => {
                    setShowStorySettings(false);
                    setSettingsScreen("main");
                  }}
                >
                  Annuler
                </button>

                <h3>Story settings</h3>

                <button
                  onClick={() => setShowStorySettings(false)}
                >
                  Enregistrer
                </button>

              </div>

              {/* MAIN */}
              {settingsScreen === "main" && (

                <div className="story-settings-body">

                  <h4>Qui peut voir votre story ?</h4>

                  {/* PUBLIC */}
                  <div
                    className={`story-option ${
                      storyAudience === "public"
                        ? "active"
                        : ""
                    }`}
                    onClick={() => {
                      setStoryAudience("public");
                    }}
                  >
                    🌍 Public

                    <p>
                      N'importe qui sur Facebook ou Messenger
                    </p>
                  </div>

                  {/* FRIENDS */}
                  <div
                    className={`story-option ${
                      storyAudience === "friends"
                        ? "active"
                        : ""
                    }`}
                    onClick={() => {
                      setStoryAudience("friends");
                    }}
                  >
                    👥 Ami(e)s

                    <p>
                      Vos amis Facebook uniquement
                    </p>
                  </div>

                  {/* CUSTOM */}
                  <div
                    className={`story-option ${
                      storyAudience === "custom"
                        ? "active"
                        : ""
                    }`}
                    onClick={() => {
                      setStoryAudience("custom");
                      setSettingsScreen("custom");
                    }}
                  >
                    ⚙ Personnalisé

                    <p>
                      Choisir qui peut voir votre story
                    </p>
                  </div>

                  {/* HIDE */}
                  <div
                    className={`story-option ${
                      storyAudience === "hide"
                        ? "active"
                        : ""
                    }`}
                    onClick={() => {
                      setStoryAudience("hide");
                      setSettingsScreen("hide");
                    }}
                  >
                    🚫 Masquer la story pour

                    <p>
                      Choisir les amis à masquer
                    </p>
                  </div>

                </div>
              )}

              {/* CUSTOM SCREEN */}
              {settingsScreen === "custom" && (

                <div className="friends-screen">

                  <div className="friends-header">

                    <span
                      onClick={() => setSettingsScreen("main")}
                      style={{ cursor: "pointer" }}
                    >
                      ←
                    </span>

                    <h3>Choisir les amis</h3>

                  </div>

                  <div className="friends-list">

                    {friends.map((friend) => (

                      <label
                        key={friend.id}
                        className="friend-item"
                      >

                        <img
                          src={getAvatar(friend)}
                          alt=""
                          className="friend-avatar"
                        />

                        <span>
                          {friend.username}
                        </span>

                        <input
                          type="checkbox"
                          checked={allowedFriends.includes(friend.id)}
                          onChange={() => {

                            setAllowedFriends((prev) =>

                              prev.includes(friend.id)
                                ? prev.filter(
                                    (id) => id !== friend.id
                                  )
                                : [...prev, friend.id]
                            );
                          }}
                        />

                      </label>

                    ))}

                  </div>

                </div>
              )}

              {/* HIDE SCREEN */}
              {settingsScreen === "hide" && (

                <div className="friends-screen">

                  <div className="friends-header">

                    <span
                      onClick={() => setSettingsScreen("main")}
                      style={{ cursor: "pointer" }}
                    >
                      ←
                    </span>

                    <h3>Masquer la story pour</h3>

                  </div>

                  <div className="friends-list">

                    {friends.map((friend) => (

                      <label
                        key={friend.id}
                        className="friend-item"
                      >

                        <img
                          src={getAvatar(friend)}
                          alt=""
                          className="friend-avatar"
                        />

                        <span>
                          {friend.username}
                        </span>

                        <input
                          type="checkbox"
                          checked={hiddenFriends.includes(friend.id)}
                          onChange={() => {

                            setHiddenFriends((prev) =>

                              prev.includes(friend.id)
                                ? prev.filter(
                                    (id) => id !== friend.id
                                  )
                                : [...prev, friend.id]
                            );
                          }}
                        />

                      </label>

                    ))}

                  </div>

                </div>
              )}

            </div>

          </div>

            </div>
          </div>
        </div>
      )}

      <AnimatePresence>
        {openReactionDetails && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[9999] bg-black/50 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => setOpenReactionDetails(false)}
          >
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.8, opacity: 0 }}
              transition={{ type: "spring", stiffness: 300 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md rounded-2xl bg-white/30 dark:bg-black/40 backdrop-blur-2xl border border-white/20 shadow-2xl overflow-hidden"
            >

              {/* HEADER */}
              <div className="flex items-center justify-between px-5 py-4 border-b border-white/10">
                <h2 className="text-lg font-semibold text-white">
                  Réactions
                </h2>

                <button
                  onClick={() => setOpenReactionDetails(false)}
                  className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white"
                >
                  ✕
                </button>
              </div>

              {/* TABS */}
              <div className="flex items-center gap-4 px-4 py-3 border-b border-white/10 overflow-x-auto">

                <button
                  onClick={() => setReactionTab("all")}
                  className={`px-3 py-1 rounded-full text-sm ${
                    reactionTab === "all"
                      ? "bg-blue-500 text-white"
                      : "bg-white/10 text-white"
                  }`}
                >
                  Toutes {
                    (reactionCounts[selectedPostId]?.likeCount || 0) +
                    (reactionCounts[selectedPostId]?.heartCount || 0) +
                    (reactionCounts[selectedPostId]?.angryCount || 0)
                  }
                </button>

                <button
                  onClick={() => setReactionTab("like")}
                  className={`px-3 py-1 rounded-full text-sm flex items-center gap-1 ${
                    reactionTab === "like"
                      ? "bg-blue-500/50 text-white"
                      : "bg-white/10 text-white"
                  }`}
                >
                  <ThumbsUp className="w-4 h-4 text-blue-500" /> {reactionCounts[selectedPostId]?.likeCount || 0}
                </button>

                <button
                  onClick={() => setReactionTab("heart")}
                  className={`px-3 py-1 rounded-full text-sm flex items-center gap-1 ${
                    reactionTab === "heart"
                      ? "bg-red-500/50 text-white"
                      : "bg-white/10 text-white"
                  }`}
                >
                  <AiOutlineHeart className="w-5 h-5 text-red-500" /> {reactionCounts[selectedPostId]?.heartCount || 0}
                </button>

                <button
                  onClick={() => setReactionTab("angry")}
                  className={`px-3 py-1 rounded-full text-sm flex items-center gap-1 ${
                    reactionTab === "angry"
                      ? "bg-orange-500/50 text-white"
                      : "bg-white/10 text-white"
                  }`}
                >
                  <Angry className="w-4 h-4 text-orange-500" /> {reactionCounts[selectedPostId]?.angryCount || 0}
                </button>

              </div>

              {/* USERS */}
              <div className="max-h-[28rem] overflow-y-auto scroll-smooth [&::-webkit-scrollbar]:w-0">

                {reactionUsers
                  .filter((u) =>
                    reactionTab === "all"
                      ? true
                      : u.reaction === reactionTab
                  )
                  .map((u) => (
                    <div
                      key={u.id}
                      className="flex items-center justify-between px-4 py-3 hover:bg-white/5 transition"
                    >

                      <div className="flex items-center gap-3">

                        <div className="relative">
                          <img
                            src={getAvatar(u)}
                            className="w-12 h-12 rounded-full object-cover"
                          />

                          <div className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full flex items-center justify-center text-[10px] bg-[#1c1c1d]">
                            {u.reaction === "like" && (<ThumbsUp className="w-4 h-4 text-blue-500 inline" />)}
                            {u.reaction === "heart" && (<AiOutlineHeart className="w-5 h-5 text-red-500 inline" />)}
                            {u.reaction === "angry" && (<Angry className="w-4 h-4 text-orange-500 inline" />)}
                          </div>
                        </div>

                        <div>
                          <p className="font-semibold text-white">
                            {u.username}
                          </p>

                          {u.mutualFriends > 0 && (
                            <p className="text-xs text-gray-400">
                              {u.mutualFriends} ami(e)s en commun
                            </p>
                          )}
                        </div>

                      </div>

                      <button className="px-4 py-2 rounded-lg bg-white/10 hover:bg-white/20 text-white text-sm">
                        Message
                      </button>

                    </div>
                  ))}

              </div>

            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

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
                {/* <img
                  src="https://images.unsplash.com/photo-1500530855697-b586d89ba3ee"
                  className="absolute inset-0 w-full h-full object-cover [mask-image:linear-gradient(to_bottom,black_40%,transparent_100%)]"
                /> */}
                <img
                  src={
                    user?.cover_photo
                      ? `http://localhost:5000/uploads/couverture/${user.cover_photo}?t=${Date.now()}`
                      : "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee"
                  }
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
                          {about.bio || "Aucune bio"}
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
                      <div>

                        <input type="file" accept="image/*" ref={coverInputRef} onChange={handleCoverChange} hidden/>

                        <button
                          onClick={openCoverInput}
                          className="bg-black/40 hover:bg-black/60 backdrop-blur-xl border border-white/20 p-3 rounded-full text-white transition"
                        >
                          {coverLoading ? (
                            <span className="text-sm">
                              ...
                            </span>
                          ) : (
                            <Camera className="w-5 h-5" />
                          )}
                        </button>

                      </div>
                    </div>

                  </div>
                </div>
              </div>
            </div>

              {/* CONTENT */}
              <div className="flex gap-6 px-8 pb-4">
                {/* LEFT */}
                <div className="flex-1">

                    {/* The six last STORY */}
                    <div className="grid grid-cols-3 gap-4 mt-6">
                    {stories.filter((story) => story.user_id === user?.id).length === 0 ? (
                        <div className="col-span-3 text-center text-white/50 py-6">
                          Aucune story
                        </div>
                      ) : (
                        stories
                          .filter((story) => story.user_id === user?.id)
                          .slice(0, 6)
                          .map((story) => (
                            <div
                              key={story.id}
                              className="h-[4rem] md:h-32 rounded-xl overflow-hidden bg-white/5"
                            >
                              <img
                                src={`http://localhost:5000/uploads/stories/${story.media}`}
                                alt=""
                                className="w-full h-full object-cover hover:scale-110 transition duration-500"
                              />
                            </div>
                          ))
                      )}
                    </div>

                    {/* The three last POSTS */}
                    <div className="mt-6">
                      <div className="flex justify-between text-white">
                        <h3 className="mb-3">Recent Posts</h3>

                        <span
                          className="cursor-pointer hover:text-purple-400 transition"
                          onClick={() => navigate("/posts")}
                        >
                          View all
                        </span>
                      </div>

                      <div className="grid grid-cols-3 gap-4">
                        {posts.filter((p) => p.user_id === user?.id).length === 0 ? (
                          <div className="col-span-3 text-center text-white/50 py-6">
                            Aucun post
                          </div>
                        ) : (
                          posts
                            .filter((post) => post.user_id === user?.id)
                            .slice(0, 3)
                            .map((post) => {
                              const firstMedia = post.media?.[0];

                              return (
                                <div
                                  key={post.id}
                                  className="h-[4rem] md:h-32 rounded-xl overflow-hidden bg-white/5"
                                >
                                  {firstMedia ? (
                                    firstMedia.type === "video" ? (
                                      <video
                                        src={`http://localhost:5000/uploads/posts/${firstMedia.url}`}
                                        className="w-full h-full object-cover"
                                        muted
                                      />
                                    ) : (
                                      <img
                                        src={`http://localhost:5000/uploads/posts/${firstMedia.url}`}
                                        alt=""
                                        className="w-full h-full object-cover hover:scale-110 transition duration-500"
                                      />
                                    )
                                  ) : (
                                    <div className="w-full h-full flex items-center justify-center text-white/40 text-sm">
                                      Aucun média
                                    </div>
                                  )}
                                </div>
                              );
                            })
                        )}
                      </div>
                    </div>

                </div>

                {/* RIGHT PANEL */}
                <div className="w-80 space-y-4 mt-6">

                {/* <div className="p-4 rounded-xl bg-white/5 border border-white/10 text-white">
                <h3 className="mb-2">About Me</h3>

                <p className="text-sm text-white/70 mb-4">
                    Creating digital worlds and futuristic UI experiences.
                </p>

                <div className="space-y-2 text-sm text-white/60">
                    <div className="flex justify-between">
                    <span>Email</span>
                    <span className="text-white">{about.private_email || "Aucun(e)"}</span>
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
                </div> */}
                <div className="p-4 rounded-2xl bg-white/5 border border-white/10 text-white backdrop-blur-xl">

                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold">
                    About Me
                  </h3>

                  <button
                    onClick={() =>
                      setEditingAbout(!editingAbout)
                    }
                    className="text-xs px-3 py-1 rounded-full bg-purple-500/20 hover:bg-purple-500/40 transition"
                  >
                    {editingAbout ? "Cancel" : "Edit"}
                  </button>
                </div>

                {!editingAbout ? (

                  <>
                    <p className="text-sm text-white/70 mb-4">
                      {about.bio || "Aucune bio"}
                    </p>

                    <div className="space-y-3 text-sm">

                      <div className="flex justify-between gap-4">
                        <span className="text-white/50">
                          Email
                        </span>

                        <span className="text-white text-right truncate">
                          {about.private_email || "Aucun(e)"}
                        </span>
                      </div>

                      <div className="flex justify-between gap-4">
                        <span className="text-white/50">
                          Citizen
                        </span>

                        <span className="text-white">
                          {about.citizen || "Aucun(e)"}
                        </span>
                      </div>

                      <div className="flex justify-between gap-4">
                        <span className="text-white/50">
                          Job
                        </span>

                        <span className="text-white">
                          {about.job || "Aucun(e)"}
                        </span>
                      </div>

                      <div className="flex justify-between gap-4">
                        <span className="text-white/50">
                          School
                        </span>

                        <span className="text-white">
                          {about.school || "Aucun(e)"}
                        </span>
                      </div>

                      <div className="flex justify-between gap-4">
                        <span className="text-white/50">
                          Relationship
                        </span>

                        <span className="text-white">
                          {about.relationship_status?.replace("_", " ")}
                        </span>
                      </div>

                      <div className="flex justify-between gap-4">
                        <span className="text-white/50">
                          Phone
                        </span>

                        <span className="text-white">
                          {about.infoline || "Aucune"}
                        </span>
                      </div>

                    </div>
                  </>

                ) : (

                  <div className="space-y-3">

                    <input
                      type="text"
                      placeholder="Citizen"
                      value={about.citizen}
                      onChange={(e) =>
                        setAbout({
                          ...about,
                          citizen: e.target.value,
                        })
                      }
                      className="w-full px-4 py-2 rounded-xl bg-white/10 border border-white/10 outline-none"
                    />

                    <input
                      type="email"
                      placeholder="Private Email"
                      value={about.private_email}
                      onChange={(e) =>
                        setAbout({
                          ...about,
                          private_email: e.target.value,
                        })
                      }
                      className="w-full px-4 py-2 rounded-xl bg-white/10 border border-white/10 outline-none"
                    />

                    <input
                      type="text"
                      placeholder="Job"
                      value={about.job}
                      onChange={(e) =>
                        setAbout({
                          ...about,
                          job: e.target.value,
                        })
                      }
                      className="w-full px-4 py-2 rounded-xl bg-white/10 border border-white/10 outline-none"
                    />

                    <input
                      type="text"
                      placeholder="School"
                      value={about.school}
                      onChange={(e) =>
                        setAbout({
                          ...about,
                          school: e.target.value,
                        })
                      }
                      className="w-full px-4 py-2 rounded-xl bg-white/10 border border-white/10 outline-none"
                    />

                    <select
                      value={about.relationship_status}
                      onChange={(e) =>
                        setAbout({
                          ...about,
                          relationship_status: e.target.value,
                        })
                      }
                      className="w-full px-4 py-2 rounded-xl bg-[#1a1235] border border-white/10 outline-none"
                    >
                      <option value="single">Single</option>
                      <option value="in_relationship">
                        In relationship
                      </option>
                      <option value="married">
                        Married
                      </option>
                      <option value="complicated">
                        Complicated
                      </option>
                    </select>

                    <input
                      type="number"
                      placeholder="Phone number"
                      value={about.infoline}
                      onChange={(e) =>
                        setAbout({
                          ...about,
                          infoline: e.target.value,
                        })
                      }
                      className="w-full px-4 py-2 rounded-xl bg-white/10 border border-white/10 outline-none"
                    />

                    <textarea
                      placeholder="Your bio..."
                      value={about.bio}
                      onChange={(e) =>
                        setAbout({
                          ...about,
                          bio: e.target.value,
                        })
                      }
                      rows={4}
                      className="w-full px-4 py-3 rounded-xl bg-white/10 border border-white/10 outline-none resize-none"
                    />

                    <button
                      onClick={handleSaveAbout}
                      disabled={aboutLoading}
                      className="w-full py-3 rounded-xl bg-gradient-to-r from-purple-500 to-pink-500 hover:scale-[1.02] transition-all font-semibold"
                    >
                      {aboutLoading
                        ? "Saving..."
                        : "Save About"}
                    </button>

                  </div>

                )}

                </div>

                {/* <div className="p-4 rounded-xl bg-white/5 border border-white/10 text-white">
                    <h3 className="mb-2">Skills</h3>
                    <div className="flex flex-wrap gap-2">
                    {["3D Design", "Digital Painting", "UI/UX", "Concept Art", "Blender","Animation"].map(s=>(
                        <span key={s} className="px-3 py-1 rounded-full bg-purple-600/30 text-xs">
                        {s}
                        </span>
                    ))}
                    </div>
                </div> */}
                <div className="p-4 rounded-2xl bg-white/5 border border-white/10 text-white backdrop-blur-xl">

                  <div className="flex items-center justify-between mb-3">

                    <h3 className="font-semibold text-lg">
                      Skills
                    </h3>

                    <button
                      onClick={() =>
                        setEditingSkills(!editingSkills)
                      }
                      className="text-xs px-3 py-1 rounded-full bg-purple-500/20 hover:bg-purple-500/40 transition"
                    >
                      {editingSkills ? "Close" : "Edit"}
                    </button>

                  </div>

                  {/* LIST */}
                  <div className="flex flex-wrap gap-2">

                    {skills.length === 0 ? (

                      <p className="text-sm text-white/50">
                        Aucun skill
                      </p>

                    ) : (

                      skills.map((s) => (

                        <div
                          key={s.id}
                          className="group relative px-3 py-1 rounded-full bg-purple-600/30 text-xs flex items-center gap-2"
                        >

                          <span>
                            {s.skill}
                          </span>

                          {editingSkills && (

                            <button
                              onClick={() =>
                                handleDeleteSkill(s.id)
                              }
                              className="text-red-300 hover:text-red-500"
                            >
                              ✕
                            </button>

                          )}

                        </div>

                      ))

                    )}

                  </div>

                  {/* ADD */}
                  {editingSkills && (

                    <div className="mt-4 flex gap-2">

                      <input
                        type="text"
                        placeholder="Ajouter un skill..."
                        value={newSkill}
                        onChange={(e) =>
                          setNewSkill(e.target.value)
                        }
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            handleAddSkill();
                          }
                        }}
                        className="flex-1 px-4 py-2 rounded-xl bg-white/10 border border-white/10 outline-none text-sm"
                      />

                      <button
                        onClick={handleAddSkill}
                        disabled={skillsLoading}
                        className="px-4 py-2 rounded-xl bg-gradient-to-r from-purple-500 to-pink-500 text-sm font-semibold hover:scale-105 transition"
                      >
                        Add
                      </button>

                    </div>

                  )}

                </div>

                <div className="p-4 rounded-xl bg-white/5 border border-white/10 text-white">
                    <div className="flex justify-between">
                    <div className="flex items-center justify-between gap-1 mb-2">
                      <h3 className="text-white font-semibold">Top Friends</h3>

                      <span className="text-xs px-2 py-1 rounded-full bg-white/10 border border-white/10 text-white/70">
                        {friendsCount}{" "}
                        {friendsCount > 1 ? "amies" : "amie"}
                      </span>
                    </div>
                    <button onClick={() => navigate("/friends")} className="text-sm text-purple-300 hover:text-white transition">
                      View all
                    </button>
                    </div>
                    {/* FRIENDS */}
                    <div className="flex gap-2 overflow-x-auto scroll-smooth cursor-grab active:cursor-grabbing select-none px-1 [&::-webkit-scrollbar]:hidden"
                      onMouseDown={(e) => {
                        const slider = e.currentTarget;

                        slider.isDown = true;
                        slider.startX = e.pageX - slider.offsetLeft;
                        slider.scrollLeftStart = slider.scrollLeft;

                        slider.classList.add("cursor-grabbing");
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.isDown = false;
                        e.currentTarget.classList.remove("cursor-grabbing");
                      }}
                      onMouseUp={(e) => {
                        e.currentTarget.isDown = false;
                        e.currentTarget.classList.remove("cursor-grabbing");
                      }}
                      onMouseMove={(e) => {
                        const slider = e.currentTarget;

                        if (!slider.isDown) return;

                        e.preventDefault();

                        const x = e.pageX - slider.offsetLeft;
                        const walk = (x - slider.startX) * 1.5;

                        slider.scrollLeft = slider.scrollLeftStart - walk;
                      }}
                    >
                      {friends.slice(0, 8).map((friend) => (
                        <div
                          key={friend.id}
                          className="flex flex-col items-center flex-shrink-0"
                          onMouseEnter={async (e) => {
                            const rect = e.currentTarget.getBoundingClientRect();

                            try {

                              const res = await axios.get(
                                `http://localhost:5000/api/friendships/count/${friend.id}`
                              );

                              setPopup({
                                name: friend.name,
                                x: rect.left + rect.width / 2,
                                y: rect.top,
                                friendCount: res.data.total,
                              });

                            } catch (err) {
                              console.error(err);
                            }
                          }}
                          onMouseLeave={() => setPopup(null)}
                        >

                          {/* AVATAR */}
                          <div className="relative">
                            <div className="p-[3px] rounded-full bg-gradient-to-tr from-blue-500 to-cyan-400">
                              <img
                                src={getAvatar(friend)}
                                alt={friend.name}
                                className="w-10 h-10 rounded-full object-cover border-2 border-black cursor-pointer transition-all duration-300 hover:scale-105"
                              />
                            </div>

                            <div className="absolute bottom-1 right-1 w-3 h-3 rounded-full bg-green-500 border-2 border-black"/>
                          </div>

                          {/* NAME */}
                          <span className="mt-2 text-sm font-medium text-white/90 truncate max-w-[70px]">
                            {friend.name}
                          </span>
                        </div>
                      ))}
                    </div>

                    {/* GLOBAL FIXED POPUP */}
                    {popup && (
                      <div
                        className="fixed z-[9999] pointer-events-none transition-all duration-200"
                        style={{
                          left: popup.x,
                          top: popup.y - 70,
                          transform: "translateX(-50%)",
                        }}
                      >
                        <div className="px-4 py-2 rounded-2xl bg-black/80 backdrop-blur-xl border border-white/10 shadow-2xl whitespace-nowrap">
                          <p className="text-sm font-semibold text-white">
                            {popup.name}
                          </p>

                          <p className="text-xs text-white/60">
                            {popup.friendCount}{" "}
                            {popup.friendCount > 1 ? "amies" : "amie"}
                          </p>
                        </div>

                        <div className="w-3 h-3 bg-black/80 rotate-45 mx-auto -mt-1 border-r border-b border-white/10"/>
                      </div>
                    )}
                    {/* <div className="flex gap-2 overflow-visible">
                    {(() => {
                      const lastFriends = friends.slice(-5).reverse();

                      return lastFriends.length === 0 ? (
                        <div className="text-sm text-gray-400 text-center py-4">
                          Aucun ami
                        </div>
                      ) : (
                        lastFriends.map((friend) => (
                          <div
                            key={friend.id}
                            className="relative group flex flex-col items-center"
                          >
                            <div className="relative">
                              <div className="p-[3px] rounded-full bg-gradient-to-tr from-blue-500 to-cyan-400">
                                <img
                                  src={getAvatar(friend)}
                                  alt={friend.name}
                                  title={friend.name}
                                  className="w-10 h-10 rounded-full object-cover border-2 border-black cursor-pointer transition-all duration-300 group-hover:scale-105"
                                />
                              </div>

                              <div className="absolute bottom-1 right-1 w-3 h-3 rounded-full bg-green-500 border-2 border-black" />
                            </div>

                            <span
                              className="mt-2 text-sm font-medium text-white/90 max-w-[80px] truncate text-center"
                              title={friend.name}
                            >
                              {friend.name}
                            </span>

                            <div className="absolute bottom-[120%] left-1/2 -translate-x-1/2 opacity-0 scale-95 group-hover:opacity-100 group-hover:scale-100 pointer-events-none transition-all duration-300 z-50">
                              <div className="px-4 py-2 rounded-2xl bg-black/80 backdrop-blur-xl border border-white/10 shadow-2xl whitespace-nowrap">
                                <p className="text-sm font-semibold text-white">
                                  {friend.name}
                                </p>

                                <p className="text-xs text-white/60">
                                  2 amies
                                </p>
                              </div>

                              <div className="w-3 h-3 bg-black/80 rotate-45 mx-auto -mt-1 border-r border-b border-white/10" />
                            </div>
                          </div>
                        ))
                      );
                    })()}
                  </div> */}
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

      <CoverPhotoModal
        isOpen={openCoverModal}
        image={coverPreview}
        onClose={() => {
          setOpenCoverModal(false);

          if (coverPreview) {
            URL.revokeObjectURL(coverPreview);
          }

          setSelectedCoverFile(null);
          setCoverPreview(null);
        }}
        onSave={confirmCoverUpload}
      />

      <AnimatePresence>
        {openAvatarModal && (
          <Avatar3DEditorModal open={openAvatarModal} onClose={() => setOpenAvatarModal(false)} onUpdateUser={(updatedUser) => {setUser(updatedUser);}} setNotification={setNotification} user={user} friends={friends}/>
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
// STOOP