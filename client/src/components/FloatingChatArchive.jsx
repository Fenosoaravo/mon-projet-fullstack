import axios from "axios";
import socket from "../socket";
import React, { useRef, useEffect, useState } from "react";
import { Plus, Camera, Image, Mic, Send, SmilePlus, ChevronRight } from "lucide-react";

export default function FloatingChat({
  chat,
  onClose,
  onMinimize,
  minimized,
  glass
}) {
  const scrollRef = useRef();
  const touchStartX = useRef(0);
  const [viewerOpen, setViewerOpen] = useState(false);
  const [viewerImages, setViewerImages] = useState([]);
  const [viewerIndex, setViewerIndex] = useState(0);
  const [expanded, setExpanded] = useState(false);
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState([]);
  const currentUser = JSON.parse(localStorage.getItem("user"));

  const getTimeAgo = (dateString) => {
    const now = new Date();
    const date = new Date(dateString);

    const diff = Math.floor((now - date) / 1000);

    if (diff < 60) return "À l'instant";

    const minutes = Math.floor(diff / 60);
    if (minutes < 60) return `${minutes} min`;

    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours} h`;

    const days = Math.floor(hours / 24);
    if (days === 1) return "Hier";

    return `${days} j`;
  };

  useEffect(() => {
    if (!chat?.id || !currentUser?.id) return;

    const handleReceiveMessage = (newMessage) => {
      if (
        newMessage.sender_id === chat.id ||
        newMessage.receiver_id === chat.id
      ) {
        setMessages((prev) => [...prev, newMessage]);
      }
    };

    socket.on("receiveMessage", handleReceiveMessage);

    return () => {
      socket.off("receiveMessage", handleReceiveMessage);
    };
  }, [chat?.id, currentUser?.id]);

  useEffect(() => {
    if (!chat?.id || !currentUser?.id) return;

    loadConversation();
  }, [chat]);

  const loadConversation = async () => {
    try {
      const res = await axios.get(
        `http://localhost:5000/api/box/conversation/${currentUser.id}/${chat.id}`
      );

      setMessages(res.data);

      await axios.put(
        `http://localhost:5000/api/box/mark-as-read/${chat.id}/${currentUser.id}`
      );

    } catch (err) {
      console.error(err);
      console.log("FULL ERROR:", err);
      console.log("RESPONSE:", err.response);
      console.log("DATA:", err.response?.data);
    }
  };

  const sendMessage = async () => {
    if (!message.trim()) return;

    try {
      const formData = new FormData();

      formData.append("senderId", currentUser.id);
      formData.append("receiverId", chat.id);
      formData.append("mp", message);

      const res = await axios.post(
        "http://localhost:5000/api/box/send",
        formData
      );

      setMessages((prev) => [...prev, res.data]);

      setMessage("");

    } catch (err) {
      console.error(err);
      console.log("FULL ERROR:", err);
      console.log("RESPONSE:", err.response);
      console.log("DATA:", err.response?.data);
    }
  };

  const hasText = message.trim().length > 0;

  useEffect(() => {
    scrollRef.current?.scrollTo(0, scrollRef.current.scrollHeight);
  }, []);

  if (minimized) {
    return (
      <div
        onClick={() => onMinimize(chat.name)}
        className="w-56 h-12 bg-[#2a2a2a] rounded-xl flex items-center px-3 cursor-pointer shadow-lg"
      >
        <img src={chat.avatar} className="w-8 h-8 rounded-full mr-2" />
        <span className="text-sm">{chat.name}</span>
      </div>
    );
  }

  // 🔥 AJOUT ICI (à l’intérieur du composant)
  const ImageStack = ({ images, openViewer }) => {
    const count = images.length;

    if (count === 1) {
      return (
        <img
          src={images[0]}
          onClick={() => openViewer(images, 0)}
          className="w-full max-w-[260px] aspect-[4/3] object-cover rounded-xl cursor-pointer"
        />
      );
    }

    if (count === 2) {
      return (
        <div className="flex gap-1 w-full max-w-[260px]">
          {images.map((img, i) => (
            <img
              key={i}
              src={img}
              onClick={() => openViewer(images, i)}
              className="w-1/2 aspect-square object-cover rounded-lg cursor-pointer"
            />
          ))}
        </div>
      );
    }

    // 🔥 STACK STYLE (Messenger)
    return (
      <div className="relative w-full max-w-[260px] aspect-[4/3] cursor-pointer" onClick={() => openViewer(images, 0)}>

        {/* BACK LEFT */}
        <img
          src={images[1]}
          onClick={() => openViewer(images, 1)}
          className="absolute inset-0 w-full h-full object-cover rounded-xl
          -rotate-6 scale-95 -translate-x-2 translate-y-2
          opacity-80 z-10 cursor-pointer pointer-events-auto"
        />

        {/* BACK RIGHT */}
        <img
          src={images[2]}
          onClick={() => openViewer(images, 2)}
          className="absolute inset-0 w-full h-full object-cover rounded-xl
          rotate-6 scale-95 translate-x-2 translate-y-2
          opacity-80 z-20 cursor-pointer pointer-events-auto"
        />

        {/* FRONT */}
        <img
          src={images[0]}
          onClick={() => openViewer(images, 0)}
          className="absolute inset-0 w-full h-full object-cover rounded-xl
          z-30 shadow-xl cursor-pointer pointer-events-auto"
        />

        {/* COUNT */}
        {count > 3 && (
          <div className="absolute inset-0 bg-black/50 z-40 flex items-center justify-center rounded-xl">
            <span className="text-white text-xl font-bold">
              +{count - 3}
            </span>
          </div>
        )}
      </div>
    );
  };

  const leftImages = [
    "https://picsum.photos/400?1",
    "https://picsum.photos/400?2",
    "https://picsum.photos/400?3",
    "https://picsum.photos/400?4",
  ];

  const rightImages = [
    "https://picsum.photos/400?7",
    "https://picsum.photos/400?8",
    "https://picsum.photos/400?9",
    "https://picsum.photos/400?6",
    "https://picsum.photos/400?5",
  ];

  const openViewer = (images, index = 0) => {
    setViewerImages(images);
    setViewerIndex(index);
    setViewerOpen(true);
  };

  const nextImage = () => {
    setViewerIndex((i) => (i + 1) % viewerImages.length);
  };

  const prevImage = () => {
    setViewerIndex((i) =>
      i === 0 ? viewerImages.length - 1 : i - 1
    );
  };

  const onTouchStart = (e) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const onTouchEnd = (e) => {
    const diff = e.changedTouches[0].clientX - touchStartX.current;

    if (diff > 50) prevImage();
    if (diff < -50) nextImage();
  };

  return (
    <div className="w-full h-full md:w-80 md:h-[500px] flex flex-col rounded-2xl overflow-hidden shadow-2xl chat-glass">

      {/* HEADER */}
      <header className="flex items-center justify-between p-3 shadow-xl">
        <div className="flex items-center gap-2">
          <img src={chat.avatar} className="w-8 h-8 rounded-full" />
          <div>
            <span className="text-sm font-semibold">{chat.name}</span>
            <p className="text-xs opacity-60">offline</p>
          </div>
        </div>

        <div className="flex gap-2">
          <button onClick={() => onMinimize(chat.name)}>➖</button>
          <button onClick={() => onClose(chat.name)}>✕</button>
        </div>
      </header>

      {/* MESSAGES */}
      <ul ref={scrollRef} className="flex-1 overflow-y-auto p-2 space-y-5 list">

      {messages.map((msg) => {
        const isMe = msg.sender_id === currentUser.id;

        return (
          // <li
          //   key={msg.id}
          //   className={`flex ${
          //     isMe
          //       ? "justify-end item-right"
          //       : "item-left"
          //   }`}
          // >
          //   {!isMe && (
          //     <img
          //       src={chat.avatar}
          //       className="w-8 h-8 rounded-full mr-2"
          //     />
          //   )}

          //   <div
          //     className={
          //       isMe
          //         ? "px-4 py-2 rounded-2xl bg-gradient-to-b from-cyan-400/80 to-indigo-900 text-white max-w-[260px]"
          //         : "px-4 py-2 rounded-2xl bg-[rgba(35,78,94,0.32)] border border-teal-400 max-w-[260px]"
          //     }
          //   >
          //     {msg.mp}
          //   </div>
          // </li>
          // <React.Fragment key={msg.id}>
          //   <li className="flex justify-center">
          //     <span className="text-[11px] opacity-60">
          //       {getTimeAgo(msg.sent_at)}
          //     </span>
          //   </li>

          //   <li
          //     className={`flex ${
          //       isMe ? "justify-end item-right" : "item-left"
          //     }`}
          //   >
          //     {msg.mp}
          //   </li>
          // </React.Fragment>
          <React.Fragment key={msg.id}>
        <li className="flex justify-center">
            <span className="text-[11px] opacity-60">
                {getTimeAgo(msg.sent_at)}
            </span>
        </li>

        <li
          className={`flex ${
            isMe ? "justify-end item-right" : "item-left"
          }`}
        >
          {!isMe && (
            <img
              src={chat.avatar}
              className="w-8 h-8 rounded-full mr-2"
            />
          )}

          <div
            className={
              isMe
                ? "px-4 py-2 rounded-2xl bg-gradient-to-b from-cyan-400/80 to-indigo-900 text-white max-w-[260px]"
                : "px-4 py-2 rounded-2xl bg-[rgba(35,78,94,0.32)] border border-teal-400 max-w-[260px]"
            }
          >
            {msg.mp}
          </div>
        </li>
      </React.Fragment>
        );
      })}

      </ul>

      {/* INPUT */}
      <div className="p-2 border-t border-white/10 flex items-center gap-1">

        {/* LEFT BUTTON ( > ) → visible ONLY when expanded */}
        {expanded && (
          <button
            onClick={() => setExpanded(false)}
            className="w-[1.25rem] h-[1.25rem] flex items-center justify-center rounded-full bg-[#234e5e52] hover:bg-teal-500/30 transition"
          >
            <ChevronRight size={18} />
          </button>
        )}

        {/* EXTRA ICONS (visible ONLY when NOT expanded) */}
        {!expanded && (
          <>
            <button className="w-[1.25rem] h-[1.25rem] flex items-center justify-center rounded-full bg-[#234e5e52] hover:bg-teal-500/30 transition">
              <Plus size={18} />
            </button>
            <button className="mx-1 opacity-70 hover:opacity-100">
              <Camera size={18} />
            </button>
            <button className="mx-1 opacity-70 hover:opacity-100">
              <Image size={18} />
            </button>
            <button className="ml-1 opacity-70 hover:opacity-100">
              <Mic size={18} />
            </button>
          </>
        )}

        {/* INPUT */}
        <div
          className={`flex items-center bg-[#234e5e52] rounded-full px-3 py-2 transition-all duration-300 ${
            expanded ? "flex-1" : "w-full"
          }`}
          onClick={() => setExpanded(true)}
        >
          <input
            type="text"
            placeholder="Aa"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            onFocus={() => setExpanded(true)}
            onBlur={() => {
              if (!message) setExpanded(false);
            }}
            className="flex-1 bg-transparent outline-none text-sm px-2 w-[50%]"
          />

          <button className="mx-1 opacity-70 hover:opacity-100">
            <SmilePlus size={18} />
          </button>
        </div>

        {/* SEND BUTTON */}
        {hasText && (
          <button onClick={sendMessage} onKeyDown={(e) => { if (e.key === "Enter") {sendMessage();}}} className="w-[1.25rem] h-[1.25rem] flex items-center justify-center rounded-full text-black hover:scale-110 transition">
            <Send size={18} />
          </button>
        )}
      </div>

      {viewerOpen && (
        <div
          className="fixed inset-0 bg-black/95 z-[9999] flex items-center justify-center"
          onClick={() => setViewerOpen(false)}
        >
          {/* CLOSE */}
          <button
            className="absolute top-4 right-4 text-white text-2xl"
            onClick={() => setViewerOpen(false)}
          >
            ✕
          </button>

          {/* IMAGE */}
          <img
            src={viewerImages[viewerIndex]}
            className="max-w-full max-h-full object-contain"
            onClick={(e) => e.stopPropagation()}
            onTouchStart={onTouchStart}
            onTouchEnd={onTouchEnd}
          />

          {/* COUNTER */}
          <div className="absolute bottom-5 text-white text-sm opacity-70">
            {viewerIndex + 1} / {viewerImages.length}
          </div>

          {/* ARROWS (desktop) */}
          <button
            onClick={(e) => {
              e.stopPropagation();
              prevImage();
            }}
            className="absolute left-5 text-white text-3xl"
          >
            ‹
          </button>

          <button
            onClick={(e) => {
              e.stopPropagation();
              nextImage();
            }}
            className="absolute right-5 text-white text-3xl"
          >
            ›
          </button>
        </div>
      )}
    </div>
  );
}
// STOOP

// With problem de lecture de vocale
import axios from "axios";
import socket from "../socket";
import React, { useRef, useEffect, useState } from "react";
import { Plus, Camera, Image, Mic, Send, SmilePlus, ChevronRight } from "lucide-react";

export default function FloatingChat({
  chat,
  onClose,
  onMinimize,
  minimized,
  glass
}) {
  const scrollRef = useRef();
  const touchStartX = useRef(0);
  const [viewerOpen, setViewerOpen] = useState(false);
  const [viewerImages, setViewerImages] = useState([]);
  const [viewerIndex, setViewerIndex] = useState(0);
  const [expanded, setExpanded] = useState(false);
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState([]);
  const currentUser = JSON.parse(localStorage.getItem("user"));
  const [files, setFiles] = useState([]);
  const fileInputRef = useRef();
  const [hoveredMessageId, setHoveredMessageId] = useState(null);
  const [actionMsg, setActionMsg] = useState(null);
  const [menuPos, setMenuPos] = useState(null);
  const [selectedMessage, setSelectedMessage] = useState(null);
  const onCloseMenu = () => setSelectedMessage(null);
  const [replyTo, setReplyTo] = useState(null);
  const [transferMessage, setTransferMessage] = useState(null);
  const [friends, setFriends] = useState([]);
  const [sendingTransfer, setSendingTransfer] = useState(false);
  const [deleteModal, setDeleteModal] = useState(null);
  const [copyToast, setCopyToast] = useState(false);
  const [sentTransfers, setSentTransfers] = useState({});
  const [sendingTo, setSendingTo] = useState(null);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [recordTime, setRecordTime] = useState(0);
  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);
  const timerRef = useRef(null);

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: true,
      });

      const mediaRecorder = new MediaRecorder(stream);

      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = async () => {
        const audioBlob = new Blob(
          audioChunksRef.current,
          { type: "audio/webm" }
        );

        const audioFile = new File(
          [audioBlob],
          `voice-${Date.now()}.webm`,
          { type: "audio/webm" }
        );

        await sendVoiceMessage(audioFile);

        stream.getTracks().forEach((track) =>
          track.stop()
        );
      };

      mediaRecorder.start();

      setRecordTime(0);
      setIsRecording(true);

      timerRef.current = setInterval(() => {
        setRecordTime((prev) => prev + 1);
      }, 1000);

    } catch (err) {
      console.error(err);
    }
  };

  const stopRecording = () => {
    if (!mediaRecorderRef.current) return;

    mediaRecorderRef.current.stop();

    clearInterval(timerRef.current);

    setIsRecording(false);
  };

  const sendVoiceMessage = async (audioFile) => {
    try {
      const formData = new FormData();

      formData.append("senderId", currentUser.id);
      formData.append("receiverId", chat.id);
      formData.append("mp", "");

      formData.append("files", audioFile);

      await axios.post(
        "http://localhost:5000/api/box/send",
        formData,
        {
          headers: {
            "Content-Type":
              "multipart/form-data",
          },
        }
      );
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    const handleClickOutside = () => {
      setShowEmojiPicker(false);
    };

    if (showEmojiPicker) {
      document.addEventListener("click", handleClickOutside);
    }

    return () => {
      document.removeEventListener("click", handleClickOutside);
    };
  }, [showEmojiPicker]);

  const handleCopyMessage = async (text) => {
    try {
      await navigator.clipboard.writeText(text || "");

      setCopyToast(true);

      setTimeout(() => {
        setCopyToast(false);
      }, 2000);

      onCloseMenu();

    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    const loadFriends = async () => {
      try {

        const token = localStorage.getItem("token");

        const res = await axios.get(
          "http://localhost:5000/api/friendships",
          {
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        );

        setFriends(res.data);

      } catch (err) {
        console.error("Erreur chargement amis :", err);
      }
    };

    if (currentUser?.id) {
      loadFriends();
    }

  }, [currentUser]);

  const onReact = async (messageId, emoji) => {
    try {
      const res = await axios.post("http://localhost:5000/api/box/react", {
        messageId,
        userId: currentUser.id,
        emoji
      });

      setMessages((prev) =>
        prev.map((m) =>
          m.id === messageId ? res.data : m
        )
      );

    } catch (err) {
      console.error("Reaction error:", err);
    }
  };

  const transferToFriend = async (friend) => {
    try {
      // setSendingTransfer(true);
      setSendingTo(friend.id);

      const formData = new FormData();

      formData.append("senderId", currentUser.id);
      formData.append("receiverId", friend.id);
      formData.append("mp", transferMessage.mp || "");

      if (transferMessage.files) {

        const files = Array.isArray(transferMessage.files)
          ? transferMessage.files
          : JSON.parse(transferMessage.files);

        for (const file of files) {

          const filename =
            typeof file === "string"
              ? file
              : file.filename;

          const response = await fetch(
            `http://localhost:5000/uploads/${filename}`
          );

          const blob = await response.blob();

          formData.append("files", blob, filename);
        }
      }

      // const res = await axios.post(
      //   "http://localhost:5000/api/box/send",
      //   formData,
      //   {
      //     headers: {
      //       "Content-Type": "multipart/form-data",
      //     },
      //   }
      // );

      // setMessages((prev) => [...prev, res.data]);

      // setTransferMessage(null);
      await axios.post(
        "http://localhost:5000/api/box/send",
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        }
      );

      // Socket.IO s'occupera de l'ajout
      // setTransferMessage(null);
      // Marquer cet ami comme ayant reçu le transfert
      setSentTransfers((prev) => ({
        ...prev,
        [friend.id]: true,
      }));

      // setTimeout(() => {
      //   setTransferMessage(null);
      //   setSentTransfers({});
      // }, 1500);

    } catch (err) {
      console.error(err);
    } finally {
      setSendingTo(null);
    }
  };

  const reportMessage = (id) => {
    console.log("report", id);
  };

  const pinMessage = (id) => {
    console.log("pin", id);
  };

  const confirmDeleteMessage = (id) => { setDeleteModal(id);};

  const handleDeleteMessage = (id) => {
      setMessages((prev) => prev.filter((m) => m.id !== id));

      setDeleteModal(null);
      onCloseMenu();
  };

  const longPressTimer = useRef();

  const openMessageMenu = (e, msg) => {
    e.preventDefault();

    const rect = e.currentTarget.getBoundingClientRect();

    setActionMsg(msg);

    setMenuPos({
      x: rect.left,
      y: rect.top
    });
  };

  const handleTouchStart = (e, msg) => {
    longPressTimer.current = setTimeout(() => {
      openMessageMenu(e, msg);
    }, 500);
  };

  const handleTouchEnd = () => {
    clearTimeout(longPressTimer.current);
  };

  const getTimeAgo = (dateString) => {
    const now = new Date();
    const date = new Date(dateString);

    const diff = Math.floor((now - date) / 1000);

    if (diff < 60) return "À l'instant";

    const minutes = Math.floor(diff / 60);
    if (minutes < 60) return `${minutes} min`;

    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours} h`;

    const days = Math.floor(hours / 24);
    if (days === 1) return "Hier";

    return `${days} j`;
  };

  useEffect(() => {
    if (!chat?.id || !currentUser?.id) return;

    // const handleReceiveMessage = (newMessage) => {
    //   if (
    //     newMessage.sender_id === chat.id ||
    //     newMessage.receiver_id === chat.id
    //   ) {
    //     setMessages((prev) => [...prev, newMessage]);
    //   }
    // };
    const handleReceiveMessage = (newMessage) => {
      if (
        newMessage.sender_id === chat.id ||
        newMessage.receiver_id === chat.id
      ) {
        setMessages((prev) => {
          const exists = prev.some(
            (m) => m.id === newMessage.id
          );

          if (exists) return prev;

          return [...prev, newMessage];
        });
      }
    };

    socket.on("receiveMessage", handleReceiveMessage);

    return () => {
      socket.off("receiveMessage", handleReceiveMessage);
    };
  }, [chat?.id, currentUser?.id]);

  useEffect(() => {
    if (!chat?.id || !currentUser?.id) return;

    loadConversation();
  }, [chat]);

  const loadConversation = async () => {
    try {
      const res = await axios.get(
        `http://localhost:5000/api/box/conversation/${currentUser.id}/${chat.id}`
      );

      setMessages(res.data);

      await axios.put(
        `http://localhost:5000/api/box/mark-as-read/${chat.id}/${currentUser.id}`
      );

    } catch (err) {
      console.error(err);
      console.log("FULL ERROR:", err);
      console.log("RESPONSE:", err.response);
      // console.log("DATA:", err.response?.data);
    }
  };

  const sendMessage = async () => {
    if (!message.trim() && files.length === 0) return;

    try {
      const formData = new FormData();

      formData.append("senderId", currentUser.id);
      formData.append("receiverId", chat.id);
      formData.append("mp", message);
      if (replyTo) {
        formData.append("reply_to", replyTo.id);
      }

      files.forEach((file) => {
        formData.append("files", file);
      });

      // const res = await axios.post(
      //   "http://localhost:5000/api/box/send",
      //   formData,
      //   {
      //     headers: { "Content-Type": "multipart/form-data" },
      //   }
      // );

      // setMessages((prev) => [...prev, res.data]);
      // setMessage("");
      // setFiles([]);
      // setReplyTo(null);
      await axios.post(
        "http://localhost:5000/api/box/send",
        formData,
        {
          headers: { "Content-Type": "multipart/form-data" },
        }
      );

      // Le message arrivera via Socket.IO
      setMessage("");
      setFiles([]);
      setReplyTo(null);


    } catch (err) {
      console.error(err);
    }
  };

  const hasText = message.trim().length > 0;

  useEffect(() => {
    scrollRef.current?.scrollTo(0, scrollRef.current.scrollHeight);
  }, []);

  if (minimized) {
    return (
      <div
        onClick={() => onMinimize(chat.name)}
        className="w-56 h-12 bg-[#2a2a2a] rounded-xl flex items-center px-3 cursor-pointer shadow-lg"
      >
        <img src={chat.avatar} className="w-8 h-8 rounded-full mr-2" />
        <span className="text-sm">{chat.name}</span>
      </div>
    );
  }

  const MessageFiles = ({ files, openViewer }) => {

    if (!files.length) return null;

    const first = files[0];

    // Images
    if (first.type.startsWith("image") || first.type === "image") {
        return (
            <ImageStack
                images={files.map(f => f.url)}
                openViewer={openViewer}
            />
        );
    }

    // Vidéo
    if (first.type.startsWith("video") || first.type === "video") {
        return (
            <video controls className="rounded-2xl max-w-[150px] max-h-[150px]">
              <source src={first.url}/>
            </video>
        );
    }

    // Audio
    if (first.type.startsWith("audio") || first.type === "audio") {
        return (
          <audio controls preload="metadata" className="w-[230px] rounded-full">
            <source src={first.url} />
          </audio>
        );
    }

    // PDF
    if (first.type === "application/pdf" || first.type === "pdf") {
        return (
            <a
                href={first.url}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-3 p-3 rounded-2xl bg-white/10"
            >
                📄 PDF
            </a>
        );
    }

    return (
        <a
            href={first.url}
            target="_blank"
            rel="noreferrer"
        >
            📎 Télécharger
        </a>
    );
  };

  // 🔥 AJOUT ICI (à l’intérieur du composant)
  const ImageStack = ({ images, openViewer }) => {
    const count = images.length;

    if (!count) return null;

    return (
      <div
        onClick={() => openViewer(images)}
        className="relative w-[140px] h-[140px] cursor-pointer"
      >
        {/* 3ème */}
        {count >= 3 && (
          <img
            src={images[2]}
            className="
              absolute
              left-2
              w-[160px]
              h-[160px]
              object-cover
              rounded-[28px]
              rotate-[4deg]
              z-10
              shadow-md
            "
          />
        )}

        {/* 2ème */}
        {count >= 2 && (
          <img
            src={images[1]}
            className="
              absolute
              right-2
              w-[160px]
              h-[160px]
              object-cover
              rounded-[28px]
              rotate-[-4deg]
              z-20
              shadow-lg
            "
          />
        )}

        {/* Première */}
        <div className="relative z-30">
          <img
            src={images[0]}
            className="
              relative
              top-0
              w-full
              h-[165px]
              object-cover
              rounded-[28px]
              shadow-xl
            "
          />

          {count > 1 && (
            <div
              className="
                absolute
                inset-0
                rounded-[28px]
                bg-black/25
                flex
                items-center
                justify-center
              "
            >
              <span className="text-white text-4xl font-bold drop-shadow-xl">
                +{count - 1}
              </span>
            </div>
          )}
        </div>
      </div>
    );
  };

  const previewFiles = files.slice(0, 4);
  const remainingFiles = files.length - 4;

  const leftImages = [
    "https://picsum.photos/400?1",
    "https://picsum.photos/400?2",
    "https://picsum.photos/400?3",
    "https://picsum.photos/400?4",
  ];

  const rightImages = [
    "https://picsum.photos/400?7",
    "https://picsum.photos/400?8",
    "https://picsum.photos/400?9",
    "https://picsum.photos/400?6",
    "https://picsum.photos/400?5",
  ];

  const openViewer = (images, index = 0) => {
    setViewerImages(images);
    setViewerIndex(index);
    setViewerOpen(true);
  };

  const nextImage = () => {
    setViewerIndex((i) => (i + 1) % viewerImages.length);
  };

  const prevImage = () => {
    setViewerIndex((i) =>
      i === 0 ? viewerImages.length - 1 : i - 1
    );
  };

  const onTouchStart = (e) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const onTouchEnd = (e) => {
    const diff = e.changedTouches[0].clientX - touchStartX.current;

    if (diff > 50) prevImage();
    if (diff < -50) nextImage();
  };

  return (
    <div className="w-full h-full md:w-80 md:h-[430px] flex flex-col rounded-2xl overflow-hidden shadow-2xl chat-glass">

      {/* HEADER */}
      <header className="flex items-center justify-between p-3 shadow-xl">
        <div className="flex items-center gap-2">
          <img src={chat.avatar} className="w-8 h-8 rounded-full" />
          <div>
            <span className="text-sm font-semibold">{chat.name}</span>
            <p className="text-xs opacity-60">offline</p>
          </div>
        </div>

        <div className="flex gap-2">
          <button onClick={() => onMinimize(chat.name)}>➖</button>
          <button onClick={() => onClose(chat.name)}>✕</button>
        </div>
      </header>

      {/* MESSAGES */}
      <ul ref={scrollRef} className="flex-1 overflow-y-auto p-2 space-y-5 list">

        {messages.map((msg) => {
          const isMe = msg.sender_id === currentUser.id;
          const normalizeFiles = (files) => {
            if (!files) return [];

            if (Array.isArray(files)) return files;

            if (typeof files === "string") {
              try {
                const parsed = JSON.parse(files);
                return Array.isArray(parsed) ? parsed : [files];
              } catch {
                return [files];
              }
            }

            return [];
          };

          // const attachments = normalizeFiles(msg.files).map(
          //   (file) => `http://localhost:5000/uploads/${file}`
          // );
          // const attachments = normalizeFiles(msg.files).map(file => {

          //   if (typeof file === "string") {
          //       return {
          //           url: `http://localhost:5000/uploads/${file}`,
          //           type: ""
          //       };
          //   }

          //   return {
          //       url: `http://localhost:5000/uploads/${file.filename}`,
          //       type: file.type || file.mimetype
          //   };

          // });
          const attachments = normalizeFiles(msg.files).map((file) => {
            if (typeof file === "string") {

              const ext = file.split(".").pop().toLowerCase();

              let type = "file";

              if (["jpg","jpeg","png","gif","webp"].includes(ext))
                type = "image";
              // rehf ts asina "webm" d (📎 Télécharger) no mmpotra
              else if (["mp4","mov","avi","mkv"].includes(ext))
                type = "video";

              else if (["mp3","wav","ogg","webm","m4a"].includes(ext))
                type = "audio";

              else if (ext === "pdf")
                type = "pdf";

              return {
                url: `http://localhost:5000/uploads/${file}`,
                type
              };
            }

            return {
              url: `http://localhost:5000/uploads/${file.filename}`,
              type: file.type || file.mimetype
            };
          });

          return (
            <React.Fragment key={msg.id}>
              <li className="flex justify-center">
                  <span className="text-[11px] opacity-60">
                      {getTimeAgo(msg.sent_at)}
                  </span>
              </li>

              {selectedMessage?.id === msg.id && selectedMessage?.type === 'receiver' && (
                <>
                  {/* OVERLAY */}
                  <div className="bg-white/10 dark:bg-black/40 backdrop-blur-2xl"
                    onClick={onCloseMenu}
                    style={{
                      position: "fixed",
                      top: 0,
                      left: 0,
                      width: "100vw",
                      height: "100vh",
                      zIndex: 998
                    }}
                  />

                  {/* MENU */}
                  <div
                    className="message-menu"
                    style={{
                      position: "absolute",
                      background: "#fff",
                      border: "1px solid #ccc",
                      padding: "10px",
                      borderRadius: "8px",
                      zIndex: 999,
                      bottom: "4rem"
                    }}
                  >
                    <div style={{ display: "flex", justifyContent: "space-between" }}>
                      <span>Réactions</span>
                      <button onClick={onCloseMenu}>×</button>
                    </div>

                    <div style={{ display: "flex", justifyContent: "center", margin: "10px 0" }}>
                      {["❤️","😂","😲","😢","😡","👍"].map((emoji) => (
                        <span
                          key={emoji}
                          style={{ fontSize: "18px", cursor: "pointer", margin: "0 5px" }}
                          onClick={() => {
                            onReact(msg.id, emoji);
                            onCloseMenu();
                          }}
                        >
                          {emoji}
                        </span>
                      ))}
                    </div>

                    <hr />

                    <ul style={{ listStyle: "none", padding: 0 }}>
                      <li><button onClick={() => { setReplyTo(msg); onCloseMenu(); }}>Répondre</button></li>
                      <li><button onClick={() => handleCopyMessage(msg.mp)}>Copier</button></li>
                      <li><button onClick={() => setTransferMessage(msg)}>Transférer</button></li>
                      <li><button onClick={() => confirmDeleteMessage(msg.id)}>Supprimer</button></li>
                    </ul>
                  </div>
                </>
              )}
              {selectedMessage?.id === msg.id && selectedMessage?.type === 'sender' && (
                <>
                  {/* OVERLAY */}
                  <div className="bg-white/10 dark:bg-black/40 backdrop-blur-2xl"
                    onClick={onCloseMenu}
                    style={{
                      position: "fixed",
                      top: 0,
                      left: 0,
                      width: "100vw",
                      height: "100vh",
                      zIndex: 998
                    }}
                  />

                  {/* MENU */}
                  <div
                    className="message-menu"
                    style={{
                      position: "absolute",
                      background: "#fff",
                      border: "1px solid #ccc",
                      padding: "10px",
                      borderRadius: "8px",
                      zIndex: 999,
                      bottom: "4rem"
                    }}
                  >
                    <div style={{ display: "flex", justifyContent: "flex-end" }}>
                      <button onClick={onCloseMenu}>×</button>
                    </div>

                    <ul style={{ listStyle: "none", padding: 0 }}>
                      <li><button onClick={() => handleCopyMessage(msg.mp)}>Copier</button></li>
                      <li><button onClick={() => confirmDeleteMessage(msg.id)}>Supprimer</button></li>
                      <li><button onClick={() => setTransferMessage(msg)}>Transférer</button></li>
                    </ul>
                  </div>
                </>
              )}
              <li className={`flex ${
                  isMe ? "justify-end item-right" : "item-left"
                }`}
                onMouseEnter={() => setHoveredMessageId(msg.id)}
                onMouseLeave={() => setHoveredMessageId(null)}
                onContextMenu={(e) => openMessageMenu(e, msg)}
                onTouchStart={(e) => handleTouchStart(e, msg)}
                onTouchEnd={handleTouchEnd}
              >
                {!isMe && (
                  <img src={chat.avatar} className="w-8 h-8 rounded-full mr-2" />
                )}
                {isMe && hoveredMessageId === msg.id && (
                  <button onClick={() => setSelectedMessage({ id: msg.id, type: 'sender' })}
                  className={`
                      mr-2
                      w-8
                      h-8
                      rounded-full
                      flex
                      items-center
                      justify-center
                      hover:bg-white/10
                      transition-all
                      duration-200
                      ${
                          hoveredMessageId === msg.id
                              ? "opacity-100 scale-100"
                              : "opacity-0 scale-75 pointer-events-none"
                      }
                  `}
              >
                  ⋮
                  </button>
                )}
                <div className="max-w-[260px] mx-4 relative">
                  {attachments.length > 0 ? (
                      <MessageFiles files={attachments} openViewer={openViewer}/>
                  ) : (
                      <div
                          className={
                              isMe
                                  ? "px-4 py-2 rounded-2xl bg-gradient-to-b from-cyan-400/80 to-indigo-900 text-white max-w-[260px]"
                                  : "px-4 py-2 rounded-2xl bg-[rgba(35,78,94,0.32)] border border-teal-400 max-w-[260px]"
                          }
                      >
                        {msg.reply_message && (
                          <div
                            className="
                              mb-2
                              pl-2
                              border-l-[3px]
                              border-cyan-300
                              bg-white/10
                              rounded-r-lg
                              py-1
                            "
                          >
                            <div className="text-[11px] font-semibold">
                              {msg.reply_sender_name}
                            </div>

                            <div className="text-xs opacity-75 truncate">
                              {msg.reply_message}
                            </div>
                          </div>
                        )}
                        {msg.mp}
                      </div>
                  )}
                  {msg.reaction && (
                    <div className={`absolute -bottom-3 ${isMe ? "-left-2" : "-right-2"} bg-white rounded-full px-1.5 py-[2px] shadow-lg border border-gray-200 flex items-center gap-1 text-xs z-20`}>
                      <div className="text-xs mt-1">
                        {msg.reaction}
                      </div>
                    </div>
                  )}
                </div>
                {!isMe && hoveredMessageId === msg.id && (
                  <button onClick={() => setSelectedMessage({ id: msg.id, type: 'receiver', msg })}
                      className="
                          ml-2
                          w-8
                          h-8
                          rounded-full
                          hover:bg-white/10
                          flex
                          items-center
                          justify-center
                          transition
                      "
                  >
                      ↪
                  </button>
                )}
              </li>
            </React.Fragment>
          );
        })}

      </ul>

      {/* INPUT */}
      <div className="p-2 border-t border-white/10">
        <div className="flex w-full">
          {isRecording && (
            <div
              className="
                flex
                items-center
                justify-between
                mb-2
                px-4
                py-2
                rounded-full
                bg-red-500/15
                border
                border-red-500/40
              "
            >
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-red-500 animate-pulse"></span>

                <span className="text-sm">
                  Enregistrement...
                </span>
              </div>

              <span className="text-sm font-semibold">
                {Math.floor(recordTime / 60)
                  .toString()
                  .padStart(2, "0")}
                :
                {(recordTime % 60)
                  .toString()
                  .padStart(2, "0")}
              </span>
            </div>
          )}
          {/* PREVIEW FILES */}
          {files.length > 0 && (
              <div className="flex gap-2 px-2 pb-2">
                {previewFiles.map((file, i) => {
                  const url = URL.createObjectURL(file);

                  const isImage = file.type.startsWith("image/");
                  const isVideo = file.type.startsWith("video/");

                  const isLastPreview = i === 3 && remainingFiles > 0;
                  const originalIndex = files.indexOf(file);

                  return (
                    <div
                      key={i}
                      className="relative w-16 h-16 rounded-xl overflow-hidden border border-white/20 flex-shrink-0"
                    >
                      {isImage && (
                        <img
                          src={url}
                          className="w-full h-full object-cover"
                        />
                      )}

                      {isVideo && (
                        <video
                          src={url}
                          className="w-full h-full object-cover"
                        />
                      )}

                      {/* Badge +N */}
                      {isLastPreview && (
                        <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
                          <span className="text-white font-bold text-lg">
                            +{remainingFiles}
                          </span>
                        </div>
                      )}

                      {/* Bouton supprimer */}
                      <button
                        onClick={() =>
                          setFiles((prev) => prev.filter((_, idx) => idx !== originalIndex))
                        }
                        className="absolute top-0 right-0 bg-black/70 text-white text-xs px-1 rounded-bl"
                      >
                        ✕
                      </button>
                    </div>
                  );
                })}
              </div>
          )}
          {replyTo && (
            <div
                className="
                    mb-2
                    rounded-xl
                    border-l-4
                    border-cyan-400
                    bg-white/5
                    px-3
                    py-2
                    w-full
                    flex
                    justify-between
                    items-start
                "
            >
                <div className="overflow-hidden">

                    <div className="text-xs text-cyan-300 font-semibold">
                        Réponse à {replyTo.sender_id === currentUser.id ? "Vous" : chat.name}
                    </div>

                    {replyTo.mp && (
                        <div
                            className="
                                text-sm
                                opacity-80
                                truncate
                                max-w-[220px]
                            "
                        >
                            {replyTo.mp}
                        </div>
                    )}

                    {!replyTo.mp && replyTo.files && (
                        <div className="text-sm opacity-70">
                            📎 Pièce jointe
                        </div>
                    )}

                </div>

                <button
                    onClick={() => setReplyTo(null)}
                    className="
                        ml-3
                        text-lg
                        opacity-60
                        hover:opacity-100
                    "
                >
                    ✕
                </button>
            </div>
          )}
          {transferMessage && (

            <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-[9999] w-[330px] max-h-[420px] overflow-y-auto rounded-3xl bg-[#202c33] border border-white/10 shadow-2xl">

              <div className="p-5">

                <div className="flex justify-between items-center mb-4">

                  <h3 className="text-lg font-semibold">Transférer</h3>

                  <button onClick={() => { setTransferMessage(null); setSentTransfers({}); setSendingTo(null); }} className="text-xl">✕</button>

                </div>

                {transferMessage.mp && (

                  <div className="mb-4 rounded-xl bg-white/10 p-3 text-sm">
                    {transferMessage.mp}
                  </div>

                )}

                {transferMessage.files && (

                  <div className="mb-4 rounded-xl bg-white/5 p-3 text-sm">
                    📎 Pièce jointe
                  </div>

                )}

                <div className="space-y-2">

                  {friends.map(friend => (

                    <div key={friend.id} className="flex items-center justify-between rounded-xl p-2 hover:bg-white/10">

                      <div className="flex items-center gap-3">

                        <img src={`http://localhost:5000/uploads/${friend.avatar}`} className="w-10 h-10 rounded-full"/>

                        <div>

                          <div className="font-medium">
                            {friend.name}
                          </div>

                        </div>

                      </div>

                      <button
                        disabled={sendingTo === friend.id || sentTransfers[friend.id]}
                        onClick={() => transferToFriend(friend)}
                        className={`px-4 py-2 rounded-full text-white transition-all duration-300
                          ${
                            sentTransfers[friend.id]
                              ? "bg-green-500"
                              : sendingTo === friend.id
                              ? "bg-gray-500"
                              : "bg-cyan-500 hover:bg-cyan-400"
                          }
                        `}
                      >
                        {sentTransfers[friend.id]
                          ? "✓ Envoyé"
                          : sendingTo === friend.id
                          ? "Envoi..."
                          : "Envoyer"}
                      </button>

                    </div>

                  ))}

                </div>

              </div>

            </div>

          )}
        </div>

        <div className="flex items-center gap-1">
          {/* LEFT BUTTON ( > ) → visible ONLY when expanded */}
          {expanded && (
            <button
              onClick={() => setExpanded(false)}
              className="w-[1.25rem] h-[1.25rem] flex items-center justify-center rounded-full bg-[#234e5e52] hover:bg-teal-500/30 transition"
            >
              <ChevronRight size={18} />
            </button>
          )}

          {/* EXTRA ICONS (visible ONLY when NOT expanded) */}
          {!expanded && (
            <>
              <button className="w-[1.25rem] h-[1.25rem] flex items-center justify-center rounded-full bg-[#234e5e52] hover:bg-teal-500/30 transition">
                <Plus size={18} />
              </button>
              <button className="mx-1 opacity-70 hover:opacity-100">
                <Camera size={18} />
              </button>
              <input type="file" multiple accept="image/*,video/*" hidden ref={fileInputRef} onChange={(e) => setFiles(Array.from(e.target.files))}/>
              <button onClick={() => fileInputRef.current.click()} className="mx-1 opacity-70 hover:opacity-100">
                <Image size={18} />
              </button>
              <button
                onMouseDown={startRecording}
                onMouseUp={stopRecording}
                onTouchStart={startRecording}
                onTouchEnd={stopRecording}
                className={`
                  ml-1
                  transition-all
                  duration-300
                  ${
                    isRecording
                      ? "text-red-500 scale-125"
                      : "opacity-70 hover:opacity-100"
                  }
                `}
              >
                <Mic size={18} />
              </button>
            </>
          )}

          {/* INPUT */}
          <div
            className={`flex items-center bg-[#234e5e52] rounded-full px-3 py-2 transition-all duration-300 ${
              expanded ? "flex-1" : "w-full"
            }`}
            onClick={() => setExpanded(true)}
          >
            <input
              type="text"
              placeholder="Aa"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              onFocus={() => setExpanded(true)}
              onBlur={() => {
                if (!message) setExpanded(false);
              }}
              className="flex-1 bg-transparent outline-none text-sm px-2 w-[50%]"
            />

            <button type="button" onClick={(e) => {e.stopPropagation(); setShowEmojiPicker(prev => !prev);}} className="mx-1 opacity-70 hover:opacity-100">
              <SmilePlus size={18} />
            </button>
          </div>

          {/* SEND BUTTON */}
          {(hasText || files.length > 0) && (
            <button onClick={sendMessage} onKeyDown={(e) => { if (e.key === "Enter") {sendMessage();}}} className="w-[1.25rem] h-[1.25rem] flex items-center justify-center rounded-full text-black hover:scale-110 transition">
              <Send size={18} />
            </button>
          )}
        </div>

        <div className="flex w-full">
          {showEmojiPicker && (
            <div onClick={(e) => e.stopPropagation()} className="flex flex-wrap mt-1 left-0 right-0 z-[9999] flex gap-2 p-2 rounded-2xl bg-[#202c33] border border-white/10 shadow-2xl">
              {[
                "😀","😁","😂","🤣","😊","😍",
                "😘","😎","🤔","😭","😡","👍",
                "👎","👏","🙏","🔥","❤️","💔"
              ].map((emoji, idx) => (
                <span
                  key={idx}
                  style={{
                    fontSize: "22px",
                    cursor: "pointer"
                  }}
                  onClick={() => {
                    setMessage((prev) => prev + emoji);
                    setShowEmojiPicker(false);
                  }}
                >
                  {emoji}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>

      {deleteModal && (
        <>
          <div
            className="
              fixed
              inset-0
              bg-black/60
              backdrop-blur-sm
              z-[9998]
            "
            onClick={() => setDeleteModal(null)}
          />

          <div
            className="
              fixed
              left-1/2
              top-1/2
              -translate-x-1/2
              -translate-y-1/2
              z-[9999]
              w-[340px]
              rounded-3xl
              bg-[#202c33]
              border
              border-white/10
              shadow-2xl
              p-6
            "
          >
            <div className="text-center">

              <div className="text-5xl mb-3">
                🗑️
              </div>

              <h3 className="text-lg font-semibold mb-2">
                Supprimer le message ?
              </h3>

              <p className="text-sm opacity-70 mb-6">
                Cette action est irréversible.
              </p>

              <div className="flex gap-3">

                <button
                  onClick={() => setDeleteModal(null)}
                  className="
                    flex-1
                    py-3
                    rounded-xl
                    bg-white/10
                    hover:bg-white/20
                    transition
                  "
                >
                  Annuler
                </button>

                <button
                  onClick={() =>
                    handleDeleteMessage(deleteModal)
                  }
                  className="
                    flex-1
                    py-3
                    rounded-xl
                    bg-red-500
                    hover:bg-red-600
                    text-white
                    transition
                  "
                >
                  Supprimer
                </button>

              </div>

            </div>
          </div>
        </>
      )}
      {copyToast && (
        <div
          className="
            fixed
            top-6
            left-1/2
            -translate-x-1/2
            z-[99999]
            px-5
            py-3
            rounded-2xl
            bg-green-500
            text-white
            shadow-2xl
            animate-bounce
          "
        >
          ✓ Message copié
        </div>
      )}
      {viewerOpen && (
        <div
          className="fixed inset-0 bg-black/95 z-[9999] flex items-center justify-center"
          onClick={() => setViewerOpen(false)}
        >
          {/* CLOSE */}
          <button
            className="absolute top-4 right-4 text-white text-2xl"
            onClick={() => setViewerOpen(false)}
          >
            ✕
          </button>

          {/* IMAGE */}
          <img
            src={viewerImages[viewerIndex]}
            className="max-w-full max-h-full object-contain"
            onClick={(e) => e.stopPropagation()}
            onTouchStart={onTouchStart}
            onTouchEnd={onTouchEnd}
          />

          {/* COUNTER */}
          <div className="absolute bottom-5 text-white text-sm opacity-70">
            {viewerIndex + 1} / {viewerImages.length}
          </div>

          {/* ARROWS (desktop) */}
          <button
            onClick={(e) => {
              e.stopPropagation();
              prevImage();
            }}
            className="absolute left-5 text-white text-3xl"
          >
            ‹
          </button>

          <button
            onClick={(e) => {
              e.stopPropagation();
              nextImage();
            }}
            className="absolute right-5 text-white text-3xl"
          >
            ›
          </button>
        </div>
      )}
    </div>
  );
}
// STOOP

// Without problem de lecture vocale
import axios from "axios";
import socket from "../socket";
import React, { useRef, useEffect, useState } from "react";
import { Plus, Camera, Image, Mic, Send, SmilePlus, ChevronRight } from "lucide-react";
import MessageFiles from "../components/MessageFiles";

export default function FloatingChat({
  chat,
  onClose,
  onMinimize,
  minimized,
  glass
}) {
  const scrollRef = useRef();
  const touchStartX = useRef(0);
  const [viewerOpen, setViewerOpen] = useState(false);
  const [viewerImages, setViewerImages] = useState([]);
  const [viewerIndex, setViewerIndex] = useState(0);
  const [expanded, setExpanded] = useState(false);
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState([]);
  const currentUser = JSON.parse(localStorage.getItem("user"));
  const [files, setFiles] = useState([]);
  const fileInputRef = useRef();
  const [hoveredMessageId, setHoveredMessageId] = useState(null);
  const [actionMsg, setActionMsg] = useState(null);
  const [menuPos, setMenuPos] = useState(null);
  const [selectedMessage, setSelectedMessage] = useState(null);
  const onCloseMenu = () => setSelectedMessage(null);
  const [replyTo, setReplyTo] = useState(null);
  const [transferMessage, setTransferMessage] = useState(null);
  const [friends, setFriends] = useState([]);
  const [sendingTransfer, setSendingTransfer] = useState(false);
  const [deleteModal, setDeleteModal] = useState(null);
  const [copyToast, setCopyToast] = useState(false);
  const [sentTransfers, setSentTransfers] = useState({});
  const [sendingTo, setSendingTo] = useState(null);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [recordTime, setRecordTime] = useState(0);
  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);
  const timerRef = useRef(null);

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: true,
      });

      const mediaRecorder = new MediaRecorder(stream);

      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = async () => {
        const audioBlob = new Blob(
          audioChunksRef.current,
          { type: "audio/webm" }
        );

        const audioFile = new File(
          [audioBlob],
          `voice-${Date.now()}.webm`,
          { type: "audio/webm" }
        );

        await sendVoiceMessage(audioFile);

        stream.getTracks().forEach((track) =>
          track.stop()
        );
      };

      mediaRecorder.start();

      setRecordTime(0);
      setIsRecording(true);

      timerRef.current = setInterval(() => {
        setRecordTime((prev) => prev + 1);
      }, 1000);

    } catch (err) {
      console.error(err);
    }
  };

  const stopRecording = () => {
    if (!mediaRecorderRef.current) return;

    mediaRecorderRef.current.stop();

    clearInterval(timerRef.current);

    setIsRecording(false);
  };

  const sendVoiceMessage = async (audioFile) => {
    try {
      const formData = new FormData();

      formData.append("senderId", currentUser.id);
      formData.append("receiverId", chat.id);
      formData.append("mp", "");

      formData.append("files", audioFile);

      await axios.post(
        "http://localhost:5000/api/box/send",
        formData,
        {
          headers: {
            "Content-Type":
              "multipart/form-data",
          },
        }
      );
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    const handleClickOutside = () => {
      setShowEmojiPicker(false);
    };

    if (showEmojiPicker) {
      document.addEventListener("click", handleClickOutside);
    }

    return () => {
      document.removeEventListener("click", handleClickOutside);
    };
  }, [showEmojiPicker]);

  const handleCopyMessage = async (text) => {
    try {
      await navigator.clipboard.writeText(text || "");

      setCopyToast(true);

      setTimeout(() => {
        setCopyToast(false);
      }, 2000);

      onCloseMenu();

    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    const loadFriends = async () => {
      try {

        const token = localStorage.getItem("token");

        const res = await axios.get(
          "http://localhost:5000/api/friendships",
          {
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        );

        setFriends(res.data);

      } catch (err) {
        console.error("Erreur chargement amis :", err);
      }
    };

    if (currentUser?.id) {
      loadFriends();
    }

  }, [currentUser]);

  const onReact = async (messageId, emoji) => {
    try {
      const res = await axios.post("http://localhost:5000/api/box/react", {
        messageId,
        userId: currentUser.id,
        emoji
      });

      setMessages((prev) =>
        prev.map((m) =>
          m.id === messageId ? res.data : m
        )
      );

    } catch (err) {
      console.error("Reaction error:", err);
    }
  };

  const transferToFriend = async (friend) => {
    try {
      // setSendingTransfer(true);
      setSendingTo(friend.id);

      const formData = new FormData();

      formData.append("senderId", currentUser.id);
      formData.append("receiverId", friend.id);
      formData.append("mp", transferMessage.mp || "");

      if (transferMessage.files) {

        const files = Array.isArray(transferMessage.files)
          ? transferMessage.files
          : JSON.parse(transferMessage.files);

        for (const file of files) {

          const filename =
            typeof file === "string"
              ? file
              : file.filename;

          const response = await fetch(
            `http://localhost:5000/uploads/${filename}`
          );

          const blob = await response.blob();

          formData.append("files", blob, filename);
        }
      }

      // const res = await axios.post(
      //   "http://localhost:5000/api/box/send",
      //   formData,
      //   {
      //     headers: {
      //       "Content-Type": "multipart/form-data",
      //     },
      //   }
      // );

      // setMessages((prev) => [...prev, res.data]);

      // setTransferMessage(null);
      await axios.post(
        "http://localhost:5000/api/box/send",
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        }
      );

      // Socket.IO s'occupera de l'ajout
      // setTransferMessage(null);
      // Marquer cet ami comme ayant reçu le transfert
      setSentTransfers((prev) => ({
        ...prev,
        [friend.id]: true,
      }));

      // setTimeout(() => {
      //   setTransferMessage(null);
      //   setSentTransfers({});
      // }, 1500);

    } catch (err) {
      console.error(err);
    } finally {
      setSendingTo(null);
    }
  };

  const reportMessage = (id) => {
    console.log("report", id);
  };

  const pinMessage = (id) => {
    console.log("pin", id);
  };

  const confirmDeleteMessage = (id) => { setDeleteModal(id);};

  const handleDeleteMessage = (id) => {
      setMessages((prev) => prev.filter((m) => m.id !== id));

      setDeleteModal(null);
      onCloseMenu();
  };

  const longPressTimer = useRef();

  const openMessageMenu = (e, msg) => {
    e.preventDefault();

    const rect = e.currentTarget.getBoundingClientRect();

    setActionMsg(msg);

    setMenuPos({
      x: rect.left,
      y: rect.top
    });
  };

  const handleTouchStart = (e, msg) => {
    longPressTimer.current = setTimeout(() => {
      openMessageMenu(e, msg);
    }, 500);
  };

  const handleTouchEnd = () => {
    clearTimeout(longPressTimer.current);
  };

  const getTimeAgo = (dateString) => {
    const now = new Date();
    const date = new Date(dateString);

    const diff = Math.floor((now - date) / 1000);

    if (diff < 60) return "À l'instant";

    const minutes = Math.floor(diff / 60);
    if (minutes < 60) return `${minutes} min`;

    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours} h`;

    const days = Math.floor(hours / 24);
    if (days === 1) return "Hier";

    return `${days} j`;
  };

  useEffect(() => {
    if (!chat?.id || !currentUser?.id) return;

    // const handleReceiveMessage = (newMessage) => {
    //   if (
    //     newMessage.sender_id === chat.id ||
    //     newMessage.receiver_id === chat.id
    //   ) {
    //     setMessages((prev) => [...prev, newMessage]);
    //   }
    // };
    const handleReceiveMessage = (newMessage) => {
      if (
        newMessage.sender_id === chat.id ||
        newMessage.receiver_id === chat.id
      ) {
        setMessages((prev) => {
          const exists = prev.some(
            (m) => m.id === newMessage.id
          );

          if (exists) return prev;

          return [...prev, newMessage];
        });
      }
    };

    socket.on("receiveMessage", handleReceiveMessage);

    return () => {
      socket.off("receiveMessage", handleReceiveMessage);
    };
  }, [chat?.id, currentUser?.id]);

  useEffect(() => {
    if (!chat?.id || !currentUser?.id) return;

    loadConversation();
  }, [chat]);

  const loadConversation = async () => {
    try {
      const res = await axios.get(
        `http://localhost:5000/api/box/conversation/${currentUser.id}/${chat.id}`
      );

      setMessages(res.data);

      await axios.put(
        `http://localhost:5000/api/box/mark-as-read/${chat.id}/${currentUser.id}`
      );

    } catch (err) {
      console.error(err);
      console.log("FULL ERROR:", err);
      console.log("RESPONSE:", err.response);
      // console.log("DATA:", err.response?.data);
    }
  };

  const sendMessage = async () => {
    if (!message.trim() && files.length === 0) return;

    try {
      const formData = new FormData();

      formData.append("senderId", currentUser.id);
      formData.append("receiverId", chat.id);
      formData.append("mp", message);
      if (replyTo) {
        formData.append("reply_to", replyTo.id);
      }

      files.forEach((file) => {
        formData.append("files", file);
      });

      // const res = await axios.post(
      //   "http://localhost:5000/api/box/send",
      //   formData,
      //   {
      //     headers: { "Content-Type": "multipart/form-data" },
      //   }
      // );

      // setMessages((prev) => [...prev, res.data]);
      // setMessage("");
      // setFiles([]);
      // setReplyTo(null);
      await axios.post(
        "http://localhost:5000/api/box/send",
        formData,
        {
          headers: { "Content-Type": "multipart/form-data" },
        }
      );

      // Le message arrivera via Socket.IO
      setMessage("");
      setFiles([]);
      setReplyTo(null);


    } catch (err) {
      console.error(err);
    }
  };

  const hasText = message.trim().length > 0;

  useEffect(() => {
    scrollRef.current?.scrollTo(0, scrollRef.current.scrollHeight);
  }, []);

  if (minimized) {
    return (
      <div
        onClick={() => onMinimize(chat.name)}
        className="w-56 h-12 bg-[#2a2a2a] rounded-xl flex items-center px-3 cursor-pointer shadow-lg"
      >
        <img src={chat.avatar} className="w-8 h-8 rounded-full mr-2" />
        <span className="text-sm">{chat.name}</span>
      </div>
    );
  }

  // 🔥 AJOUT ICI (à l’intérieur du composant)
  // const ImageStack = ({ images, openViewer }) => {
  //   const count = images.length;

  //   if (!count) return null;

  //   return (
  //     <div
  //       onClick={() => openViewer(images)}
  //       className="relative w-[140px] h-[140px] cursor-pointer"
  //     >
  //       {/* 3ème */}
  //       {count >= 3 && (
  //         <img
  //           src={images[2]}
  //           className="
  //             absolute
  //             left-2
  //             w-[160px]
  //             h-[160px]
  //             object-cover
  //             rounded-[28px]
  //             rotate-[4deg]
  //             z-10
  //             shadow-md
  //           "
  //         />
  //       )}

  //       {/* 2ème */}
  //       {count >= 2 && (
  //         <img
  //           src={images[1]}
  //           className="
  //             absolute
  //             right-2
  //             w-[160px]
  //             h-[160px]
  //             object-cover
  //             rounded-[28px]
  //             rotate-[-4deg]
  //             z-20
  //             shadow-lg
  //           "
  //         />
  //       )}

  //       {/* Première */}
  //       <div className="relative z-30">
  //         <img
  //           src={images[0]}
  //           className="
  //             relative
  //             top-0
  //             w-full
  //             h-[165px]
  //             object-cover
  //             rounded-[28px]
  //             shadow-xl
  //           "
  //         />

  //         {count > 1 && (
  //           <div
  //             className="
  //               absolute
  //               inset-0
  //               rounded-[28px]
  //               bg-black/25
  //               flex
  //               items-center
  //               justify-center
  //             "
  //           >
  //             <span className="text-white text-4xl font-bold drop-shadow-xl">
  //               +{count - 1}
  //             </span>
  //           </div>
  //         )}
  //       </div>
  //     </div>
  //   );
  // };

  const previewFiles = files.slice(0, 4);
  const remainingFiles = files.length - 4;

  const leftImages = [
    "https://picsum.photos/400?1",
    "https://picsum.photos/400?2",
    "https://picsum.photos/400?3",
    "https://picsum.photos/400?4",
  ];

  const rightImages = [
    "https://picsum.photos/400?7",
    "https://picsum.photos/400?8",
    "https://picsum.photos/400?9",
    "https://picsum.photos/400?6",
    "https://picsum.photos/400?5",
  ];

  const openViewer = (images, index = 0) => {
    setViewerImages(images);
    setViewerIndex(index);
    setViewerOpen(true);
  };

  const nextImage = () => {
    setViewerIndex((i) => (i + 1) % viewerImages.length);
  };

  const prevImage = () => {
    setViewerIndex((i) =>
      i === 0 ? viewerImages.length - 1 : i - 1
    );
  };

  const onTouchStart = (e) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const onTouchEnd = (e) => {
    const diff = e.changedTouches[0].clientX - touchStartX.current;

    if (diff > 50) prevImage();
    if (diff < -50) nextImage();
  };

  return (
    <div className="w-full h-full md:w-80 md:h-[430px] flex flex-col rounded-2xl overflow-hidden shadow-2xl chat-glass">

      {/* HEADER */}
      <header className="flex items-center justify-between p-3 shadow-xl">
        <div className="flex items-center gap-2">
          <img src={chat.avatar} className="w-8 h-8 rounded-full" />
          <div>
            <span className="text-sm font-semibold">{chat.name}</span>
            <p className="text-xs opacity-60">offline</p>
          </div>
        </div>

        <div className="flex gap-2">
          <button onClick={() => onMinimize(chat.name)}>➖</button>
          <button onClick={() => onClose(chat.name)}>✕</button>
        </div>
      </header>

      {/* MESSAGES */}
      <ul ref={scrollRef} className="flex-1 overflow-y-auto p-2 space-y-5 list">

        {messages.map((msg) => {
          const isMe = msg.sender_id === currentUser.id;

          return (
            <React.Fragment key={msg.id}>
              <li className="flex justify-center">
                  <span className="text-[11px] opacity-60">
                      {getTimeAgo(msg.sent_at)}
                  </span>
              </li>

              {selectedMessage?.id === msg.id && selectedMessage?.type === 'receiver' && (
                <>
                  {/* OVERLAY */}
                  <div className="bg-white/10 dark:bg-black/40 backdrop-blur-2xl"
                    onClick={onCloseMenu}
                    style={{
                      position: "fixed",
                      top: 0,
                      left: 0,
                      width: "100vw",
                      height: "100vh",
                      zIndex: 998
                    }}
                  />

                  {/* MENU */}
                  <div
                    className="message-menu"
                    style={{
                      position: "absolute",
                      background: "#fff",
                      border: "1px solid #ccc",
                      padding: "10px",
                      borderRadius: "8px",
                      zIndex: 999,
                      bottom: "4rem"
                    }}
                  >
                    <div style={{ display: "flex", justifyContent: "space-between" }}>
                      <span>Réactions</span>
                      <button onClick={onCloseMenu}>×</button>
                    </div>

                    <div style={{ display: "flex", justifyContent: "center", margin: "10px 0" }}>
                      {["❤️","😂","😲","😢","😡","👍"].map((emoji) => (
                        <span
                          key={emoji}
                          style={{ fontSize: "18px", cursor: "pointer", margin: "0 5px" }}
                          onClick={() => {
                            onReact(msg.id, emoji);
                            onCloseMenu();
                          }}
                        >
                          {emoji}
                        </span>
                      ))}
                    </div>

                    <hr />

                    <ul style={{ listStyle: "none", padding: 0 }}>
                      <li><button onClick={() => { setReplyTo(msg); onCloseMenu(); }}>Répondre</button></li>
                      <li><button onClick={() => handleCopyMessage(msg.mp)}>Copier</button></li>
                      <li><button onClick={() => setTransferMessage(msg)}>Transférer</button></li>
                      <li><button onClick={() => confirmDeleteMessage(msg.id)}>Supprimer</button></li>
                    </ul>
                  </div>
                </>
              )}
              {selectedMessage?.id === msg.id && selectedMessage?.type === 'sender' && (
                <>
                  {/* OVERLAY */}
                  <div className="bg-white/10 dark:bg-black/40 backdrop-blur-2xl"
                    onClick={onCloseMenu}
                    style={{
                      position: "fixed",
                      top: 0,
                      left: 0,
                      width: "100vw",
                      height: "100vh",
                      zIndex: 998
                    }}
                  />

                  {/* MENU */}
                  <div
                    className="message-menu"
                    style={{
                      position: "absolute",
                      background: "#fff",
                      border: "1px solid #ccc",
                      padding: "10px",
                      borderRadius: "8px",
                      zIndex: 999,
                      bottom: "4rem"
                    }}
                  >
                    <div style={{ display: "flex", justifyContent: "flex-end" }}>
                      <button onClick={onCloseMenu}>×</button>
                    </div>

                    <ul style={{ listStyle: "none", padding: 0 }}>
                      <li><button onClick={() => handleCopyMessage(msg.mp)}>Copier</button></li>
                      <li><button onClick={() => confirmDeleteMessage(msg.id)}>Supprimer</button></li>
                      <li><button onClick={() => setTransferMessage(msg)}>Transférer</button></li>
                    </ul>
                  </div>
                </>
              )}
              <li className={`flex ${
                  isMe ? "justify-end item-right" : "item-left"
                }`}
                onMouseEnter={() => setHoveredMessageId(msg.id)}
                onMouseLeave={() => setHoveredMessageId(null)}
                onContextMenu={(e) => openMessageMenu(e, msg)}
                onTouchStart={(e) => handleTouchStart(e, msg)}
                onTouchEnd={handleTouchEnd}
              >
                {!isMe && (
                  <img src={chat.avatar} className="w-8 h-8 rounded-full mr-2" />
                )}
                {isMe && hoveredMessageId === msg.id && (
                  <button onClick={() => setSelectedMessage({ id: msg.id, type: 'sender' })}
                  className={`
                      mr-2
                      w-8
                      h-8
                      rounded-full
                      flex
                      items-center
                      justify-center
                      hover:bg-white/10
                      transition-all
                      duration-200
                      ${
                          hoveredMessageId === msg.id
                              ? "opacity-100 scale-100"
                              : "opacity-0 scale-75 pointer-events-none"
                      }
                  `}
              >
                  ⋮
                  </button>
                )}
                <div className="max-w-[260px] mx-4 relative">
                  {msg.files ? (
                    <MessageFiles files={msg.files} openViewer={openViewer}/>
                  ) : (
                      <div
                          className={
                              isMe
                                  ? "px-4 py-2 rounded-2xl bg-gradient-to-b from-cyan-400/80 to-indigo-900 text-white max-w-[260px]"
                                  : "px-4 py-2 rounded-2xl bg-[rgba(35,78,94,0.32)] border border-teal-400 max-w-[260px]"
                          }
                      >
                        {msg.reply_message && (
                          <div
                            className="
                              mb-2
                              pl-2
                              border-l-[3px]
                              border-cyan-300
                              bg-white/10
                              rounded-r-lg
                              py-1
                            "
                          >
                            <div className="text-[11px] font-semibold">
                              {msg.reply_sender_name}
                            </div>

                            <div className="text-xs opacity-75 truncate">
                              {msg.reply_message}
                            </div>
                          </div>
                        )}
                        {msg.mp}
                      </div>
                  )}
                  {msg.reaction && (
                    <div className={`absolute -bottom-3 ${isMe ? "-left-2" : "-right-2"} bg-white rounded-full px-1.5 py-[2px] shadow-lg border border-gray-200 flex items-center gap-1 text-xs z-20`}>
                      <div className="text-xs mt-1">
                        {msg.reaction}
                      </div>
                    </div>
                  )}
                </div>
                {!isMe && hoveredMessageId === msg.id && (
                  <button onClick={() => setSelectedMessage({ id: msg.id, type: 'receiver', msg })}
                      className="
                          ml-2
                          w-8
                          h-8
                          rounded-full
                          hover:bg-white/10
                          flex
                          items-center
                          justify-center
                          transition
                      "
                  >
                      ↪
                  </button>
                )}
              </li>
            </React.Fragment>
          );
        })}

      </ul>

      {/* INPUT */}
      <div className="p-2 border-t border-white/10">
        <div className="flex w-full">
          {isRecording && (
            <div
              className="
                flex
                items-center
                justify-between
                mb-2
                px-4
                py-2
                rounded-full
                bg-red-500/15
                border
                border-red-500/40
              "
            >
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-red-500 animate-pulse"></span>

                <span className="text-sm">
                  Enregistrement...
                </span>
              </div>

              <span className="text-sm font-semibold">
                {Math.floor(recordTime / 60)
                  .toString()
                  .padStart(2, "0")}
                :
                {(recordTime % 60)
                  .toString()
                  .padStart(2, "0")}
              </span>
            </div>
          )}
          {/* PREVIEW FILES */}
          {files.length > 0 && (
              <div className="flex gap-2 px-2 pb-2">
                {previewFiles.map((file, i) => {
                  const url = URL.createObjectURL(file);

                  const isImage = file.type.startsWith("image/");
                  const isVideo = file.type.startsWith("video/");

                  const isLastPreview = i === 3 && remainingFiles > 0;
                  const originalIndex = files.indexOf(file);

                  return (
                    <div
                      key={i}
                      className="relative w-16 h-16 rounded-xl overflow-hidden border border-white/20 flex-shrink-0"
                    >
                      {isImage && (
                        <img
                          src={url}
                          className="w-full h-full object-cover"
                        />
                      )}

                      {isVideo && (
                        <video
                          src={url}
                          className="w-full h-full object-cover"
                        />
                      )}

                      {/* Badge +N */}
                      {isLastPreview && (
                        <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
                          <span className="text-white font-bold text-lg">
                            +{remainingFiles}
                          </span>
                        </div>
                      )}

                      {/* Bouton supprimer */}
                      <button
                        onClick={() =>
                          setFiles((prev) => prev.filter((_, idx) => idx !== originalIndex))
                        }
                        className="absolute top-0 right-0 bg-black/70 text-white text-xs px-1 rounded-bl"
                      >
                        ✕
                      </button>
                    </div>
                  );
                })}
              </div>
          )}
          {replyTo && (
            <div
                className="
                    mb-2
                    rounded-xl
                    border-l-4
                    border-cyan-400
                    bg-white/5
                    px-3
                    py-2
                    w-full
                    flex
                    justify-between
                    items-start
                "
            >
                <div className="overflow-hidden">

                    <div className="text-xs text-cyan-300 font-semibold">
                        Réponse à {replyTo.sender_id === currentUser.id ? "Vous" : chat.name}
                    </div>

                    {replyTo.mp && (
                        <div
                            className="
                                text-sm
                                opacity-80
                                truncate
                                max-w-[220px]
                            "
                        >
                            {replyTo.mp}
                        </div>
                    )}

                    {!replyTo.mp && replyTo.files && (
                        <div className="text-sm opacity-70">
                            📎 Pièce jointe
                        </div>
                    )}

                </div>

                <button
                    onClick={() => setReplyTo(null)}
                    className="
                        ml-3
                        text-lg
                        opacity-60
                        hover:opacity-100
                    "
                >
                    ✕
                </button>
            </div>
          )}
          {transferMessage && (

            <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-[9999] w-[330px] max-h-[420px] overflow-y-auto rounded-3xl bg-[#202c33] border border-white/10 shadow-2xl">

              <div className="p-5">

                <div className="flex justify-between items-center mb-4">

                  <h3 className="text-lg font-semibold">Transférer</h3>

                  <button onClick={() => { setTransferMessage(null); setSentTransfers({}); setSendingTo(null); }} className="text-xl">✕</button>

                </div>

                {transferMessage.mp && (

                  <div className="mb-4 rounded-xl bg-white/10 p-3 text-sm">
                    {transferMessage.mp}
                  </div>

                )}

                {transferMessage.files && (

                  <div className="mb-4 rounded-xl bg-white/5 p-3 text-sm">
                    📎 Pièce jointe
                  </div>

                )}

                <div className="space-y-2">

                  {friends.map(friend => (

                    <div key={friend.id} className="flex items-center justify-between rounded-xl p-2 hover:bg-white/10">

                      <div className="flex items-center gap-3">

                        <img src={`http://localhost:5000/uploads/${friend.avatar}`} className="w-10 h-10 rounded-full"/>

                        <div>

                          <div className="font-medium">
                            {friend.name}
                          </div>

                        </div>

                      </div>

                      <button
                        disabled={sendingTo === friend.id || sentTransfers[friend.id]}
                        onClick={() => transferToFriend(friend)}
                        className={`px-4 py-2 rounded-full text-white transition-all duration-300
                          ${
                            sentTransfers[friend.id]
                              ? "bg-green-500"
                              : sendingTo === friend.id
                              ? "bg-gray-500"
                              : "bg-cyan-500 hover:bg-cyan-400"
                          }
                        `}
                      >
                        {sentTransfers[friend.id]
                          ? "✓ Envoyé"
                          : sendingTo === friend.id
                          ? "Envoi..."
                          : "Envoyer"}
                      </button>

                    </div>

                  ))}

                </div>

              </div>

            </div>

          )}
        </div>

        <div className="flex items-center gap-1">
          {/* LEFT BUTTON ( > ) → visible ONLY when expanded */}
          {expanded && (
            <button
              onClick={() => setExpanded(false)}
              className="w-[1.25rem] h-[1.25rem] flex items-center justify-center rounded-full bg-[#234e5e52] hover:bg-teal-500/30 transition"
            >
              <ChevronRight size={18} />
            </button>
          )}

          {/* EXTRA ICONS (visible ONLY when NOT expanded) */}
          {!expanded && (
            <>
              <button className="w-[1.25rem] h-[1.25rem] flex items-center justify-center rounded-full bg-[#234e5e52] hover:bg-teal-500/30 transition">
                <Plus size={18} />
              </button>
              <button className="mx-1 opacity-70 hover:opacity-100">
                <Camera size={18} />
              </button>
              <input type="file" multiple accept="image/*,video/*" hidden ref={fileInputRef} onChange={(e) => setFiles(Array.from(e.target.files))}/>
              <button onClick={() => fileInputRef.current.click()} className="mx-1 opacity-70 hover:opacity-100">
                <Image size={18} />
              </button>
              <button
                onMouseDown={startRecording}
                onMouseUp={stopRecording}
                onTouchStart={startRecording}
                onTouchEnd={stopRecording}
                className={`
                  ml-1
                  transition-all
                  duration-300
                  ${
                    isRecording
                      ? "text-red-500 scale-125"
                      : "opacity-70 hover:opacity-100"
                  }
                `}
              >
                <Mic size={18} />
              </button>
            </>
          )}

          {/* INPUT */}
          <div
            className={`flex items-center bg-[#234e5e52] rounded-full px-3 py-2 transition-all duration-300 ${
              expanded ? "flex-1" : "w-full"
            }`}
            onClick={() => setExpanded(true)}
          >
            <input
              type="text"
              placeholder="Aa"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              onFocus={() => setExpanded(true)}
              onBlur={() => {
                if (!message) setExpanded(false);
              }}
              className="flex-1 bg-transparent outline-none text-sm px-2 w-[50%]"
            />

            <button type="button" onClick={(e) => {e.stopPropagation(); setShowEmojiPicker(prev => !prev);}} className="mx-1 opacity-70 hover:opacity-100">
              <SmilePlus size={18} />
            </button>
          </div>

          {/* SEND BUTTON */}
          {(hasText || files.length > 0) && (
            <button onClick={sendMessage} onKeyDown={(e) => { if (e.key === "Enter") {sendMessage();}}} className="w-[1.25rem] h-[1.25rem] flex items-center justify-center rounded-full text-black hover:scale-110 transition">
              <Send size={18} />
            </button>
          )}
        </div>

        <div className="flex w-full">
          {showEmojiPicker && (
            <div onClick={(e) => e.stopPropagation()} className="flex flex-wrap mt-1 left-0 right-0 z-[9999] flex gap-2 p-2 rounded-2xl bg-[#202c33] border border-white/10 shadow-2xl">
              {[
                "😀","😁","😂","🤣","😊","😍",
                "😘","😎","🤔","😭","😡","👍",
                "👎","👏","🙏","🔥","❤️","💔"
              ].map((emoji, idx) => (
                <span
                  key={idx}
                  style={{
                    fontSize: "22px",
                    cursor: "pointer"
                  }}
                  onClick={() => {
                    setMessage((prev) => prev + emoji);
                    setShowEmojiPicker(false);
                  }}
                >
                  {emoji}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>

      {deleteModal && (
        <>
          <div
            className="
              fixed
              inset-0
              bg-black/60
              backdrop-blur-sm
              z-[9998]
            "
            onClick={() => setDeleteModal(null)}
          />

          <div
            className="
              fixed
              left-1/2
              top-1/2
              -translate-x-1/2
              -translate-y-1/2
              z-[9999]
              w-[340px]
              rounded-3xl
              bg-[#202c33]
              border
              border-white/10
              shadow-2xl
              p-6
            "
          >
            <div className="text-center">

              <div className="text-5xl mb-3">
                🗑️
              </div>

              <h3 className="text-lg font-semibold mb-2">
                Supprimer le message ?
              </h3>

              <p className="text-sm opacity-70 mb-6">
                Cette action est irréversible.
              </p>

              <div className="flex gap-3">

                <button
                  onClick={() => setDeleteModal(null)}
                  className="
                    flex-1
                    py-3
                    rounded-xl
                    bg-white/10
                    hover:bg-white/20
                    transition
                  "
                >
                  Annuler
                </button>

                <button
                  onClick={() =>
                    handleDeleteMessage(deleteModal)
                  }
                  className="
                    flex-1
                    py-3
                    rounded-xl
                    bg-red-500
                    hover:bg-red-600
                    text-white
                    transition
                  "
                >
                  Supprimer
                </button>

              </div>

            </div>
          </div>
        </>
      )}
      {copyToast && (
        <div
          className="
            fixed
            top-6
            left-1/2
            -translate-x-1/2
            z-[99999]
            px-5
            py-3
            rounded-2xl
            bg-green-500
            text-white
            shadow-2xl
            animate-bounce
          "
        >
          ✓ Message copié
        </div>
      )}
      {viewerOpen && (
        <div
          className="fixed inset-0 bg-black/95 z-[9999] flex items-center justify-center"
          onClick={() => setViewerOpen(false)}
        >
          {/* CLOSE */}
          <button
            className="absolute top-4 right-4 text-white text-2xl"
            onClick={() => setViewerOpen(false)}
          >
            ✕
          </button>

          {/* IMAGE */}
          <img
            src={viewerImages[viewerIndex]}
            className="max-w-full max-h-full object-contain"
            onClick={(e) => e.stopPropagation()}
            onTouchStart={onTouchStart}
            onTouchEnd={onTouchEnd}
          />

          {/* COUNTER */}
          <div className="absolute bottom-5 text-white text-sm opacity-70">
            {viewerIndex + 1} / {viewerImages.length}
          </div>

          {/* ARROWS (desktop) */}
          <button
            onClick={(e) => {
              e.stopPropagation();
              prevImage();
            }}
            className="absolute left-5 text-white text-3xl"
          >
            ‹
          </button>

          <button
            onClick={(e) => {
              e.stopPropagation();
              nextImage();
            }}
            className="absolute right-5 text-white text-3xl"
          >
            ›
          </button>
        </div>
      )}
    </div>
  );
}
// STOOP


// mon-projet-fullstack/client/src/components/MessageFiles.jsx
import axios from "axios";
import socket from "../socket";
import React, { useRef, useEffect, useState, useMemo } from "react";

function MessageFiles({ files, openViewer }) {

    const ImageStack = ({ images, openViewer }) => {
        const count = images.length;

        if (!count) return null;

        return (
          <div
            onClick={() => openViewer(images)}
            className="relative w-[140px] h-[140px] cursor-pointer"
          >
            {/* 3ème */}
            {count >= 3 && (
              <img
                src={images[2]}
                className="
                  absolute
                  left-2
                  w-[160px]
                  h-[160px]
                  object-cover
                  rounded-[28px]
                  rotate-[4deg]
                  z-10
                  shadow-md
                "
              />
            )}

            {/* 2ème */}
            {count >= 2 && (
              <img
                src={images[1]}
                className="
                  absolute
                  right-2
                  w-[160px]
                  h-[160px]
                  object-cover
                  rounded-[28px]
                  rotate-[-4deg]
                  z-20
                  shadow-lg
                "
              />
            )}

            {/* Première */}
            <div className="relative z-30">
              <img
                src={images[0]}
                className="
                  relative
                  top-0
                  w-full
                  h-[165px]
                  object-cover
                  rounded-[28px]
                  shadow-xl
                "
              />

              {count > 1 && (
                <div
                  className="
                    absolute
                    inset-0
                    rounded-[28px]
                    bg-black/25
                    flex
                    items-center
                    justify-center
                  "
                >
                  <span className="text-white text-4xl font-bold drop-shadow-xl">
                    +{count - 1}
                  </span>
                </div>
              )}
            </div>
          </div>
        );
      };

  const attachments = useMemo(() => {
    if (!files) return [];

    const normalized = Array.isArray(files)
      ? files
      : (() => {
          try {
            return JSON.parse(files);
          } catch {
            return [files];
          }
        })();

    return normalized.map((file) => {
      if (typeof file === "string") {

        const ext = file.split(".").pop().toLowerCase();

        let type = "file";

        if (["jpg", "jpeg", "png", "gif", "webp"].includes(ext))
          type = "image";
        else if (["mp4", "mov", "avi", "mkv"].includes(ext))
          type = "video";
        else if (["mp3", "wav", "ogg", "webm", "m4a"].includes(ext))
          type = "audio";
        else if (ext === "pdf")
          type = "pdf";

        return {
          url: `http://localhost:5000/uploads/${file}`,
          type,
        };
      }

      return {
        url: `http://localhost:5000/uploads/${file.filename}`,
        type: file.type || file.mimetype,
      };
    });
  }, [files]);

  if (!attachments.length) return null;

  const first = attachments[0];

  if (first.type.startsWith("image")) {
    return (
      <ImageStack
        images={attachments.map((f) => f.url)}
        openViewer={openViewer}
      />
    );
  }

  if (first.type.startsWith("video")) {
    return (
      <video
        controls
        className="rounded-2xl max-w-[150px] max-h-[150px]"
      >
        <source src={first.url} />
      </video>
    );
  }

  if (first.type.startsWith("audio")) {
    return (
      <audio
        controls
        preload="metadata"
        className="w-[230px]"
      >
        <source src={first.url} />
      </audio>
    );
  }

  if (first.type === "pdf") {
    return (
      <a
        href={first.url}
        target="_blank"
        rel="noreferrer"
      >
        📄 PDF
      </a>
    );
  }

  return (
    <a
      href={first.url}
      target="_blank"
      rel="noreferrer"
    >
      📎 Télécharger
    </a>
  );
}

export default React.memo(MessageFiles);


--------------------------------------------------
Solution encore plus propre (comme Messenger)

Au lieu de faire défiler le <ul>, ajoute un élément invisible à la fin.

Dans le JSX, après le map :

<div ref={bottomRef}></div>

Crée le ref :

const bottomRef = useRef(null);

Puis la fonction :

const scrollToBottom = (smooth = true) => {
  bottomRef.current?.scrollIntoView({
    behavior: smooth ? "smooth" : "auto",
    block: "end",
  });
};

Enfin :

useEffect(() => {
  scrollToBottom();
}, [messages]);

Et dans le <ul> :

<ul
  ref={scrollRef}
  className="flex-1 overflow-y-auto p-2 space-y-5 list"
>
  {messages.map(...)}
  <div ref={bottomRef}></div>
</ul>