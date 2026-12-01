import axios from "axios";
import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Camera, Sparkles, Box, Upload, RotateCcw, ZoomIn, Sun } from "lucide-react";

export default function Avatar3DEditorModal({ open, onClose, onUpdateUser, setNotification, user, friends }) {
  const [updateError, setUpdateError] = useState("");
  const [tab, setTab] = useState("ai");
  const fileInputRef = React.useRef(null);
  const openFilePicker = () => {
    fileInputRef.current?.click();
  };
  const [preview, setPreview] = useState("https://i.pravatar.cc/400");
  const [selectedStyle, setSelectedStyle] = useState("Realistic");
  const [avatarFile, setAvatarFile] = useState(null);
  const [showSuccess, setShowSuccess] = useState(false);

  // ✅ FILE CHANGE → DIRECT DISPLAY
  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setAvatarFile(file);
    setPreview(URL.createObjectURL(file));
  };

  const styles = [
    { name: "Realistic", img: "http://localhost:5000/uploads/AI_6.png" },
    { name: "Cartoon", img: "http://localhost:5000/uploads/AI_1.png" },
    { name: "Anime", img: "http://localhost:5000/uploads/AI_4.png" },
    { name: "Cyberpunk", img: "http://localhost:5000/uploads/AI_5.png" },
  ];

  const aiSuggestions = [
    "http://localhost:5000/uploads/AI_1.png",
    "http://localhost:5000/uploads/AI_2.png",
    "http://localhost:5000/uploads/AI_4.png",
    "http://localhost:5000/uploads/AI_5.png",
  ];
  //   👉 Tu peux changer le style : adventurer, avataaars, micah, pixel-art
  const handleSaveAvatar = async () => {
    try {
      // if (!avatarFile) return alert("Please select an image");
      if (!avatarFile) {
        setUpdateError("Please select an image first.");
        return;
      }
      const token = localStorage.getItem("token");

      const formData = new FormData();
      formData.append("avatar", avatarFile);

      const res = await axios.put(
        "http://localhost:5000/api/users/avatar",
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "multipart/form-data",
          },
        }
      );

      // ✅ REFETCH USER
      const resUser = await axios.get(
        "http://localhost:5000/api/users/me",
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      console.log("AVATAR UPDATED:", res.data);
      // ✅ update user
      if (onUpdateUser) onUpdateUser(resUser.data);
      // SAVE NOTIFICATION DATABASE
      const safeFriends = Array.isArray(friends) ? friends : [];
      const senderId = user?.id;

      console.log("FRIENDS:", friends);
      console.log("USER:", user);

      await Promise.allSettled(
        safeFriends.map(friend =>
          axios.post("http://localhost:5000/api/notifications", {
            user_id: friend.id,
            sender_id: senderId,
            type: "profile_update",
            content: "a mis à jour sa photo de profil",
            post_id: null
          })
        )
      );

      // SHOW FRONTEND NOTIFICATION
      if (setNotification) {
        setNotification({
          type: "success",
          message: "Votre photo de profil a été mise à jour.",
        });
      }
      // 🔄 refresh UI (solution simple)
      // window.location.reload();
      // ✅ SHOW NOTIF
      setShowSuccess(true);

      // ⏳ auto hide
      setTimeout(() => {
        setShowSuccess(false);
      }, 5000);

      // onClose(); // fermer modal
    } catch (err) {
      console.log("ERROR FULL:", err.response?.data || err.message);
      // ERROR NOTIFICATION
      if (setNotification) {
        setNotification({
          type: "error",
          message: "Erreur lors de la mise à jour du profil.",
        });
      }
    }
  };

  return (
    <div className="min-h-screen">
        <AnimatePresence>
        {open && (
            <motion.div
            className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/80 backdrop-blur-xl"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            >
            {/* MAIN CARD */}
            <motion.div
                initial={{ scale: 0.85, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.85, opacity: 0 }}
                transition={{ type: "spring", stiffness: 120 }}
                className="md:w-[95%] md:max-w-7xl h-[90vh] rounded-3xl md:overflow-hidden md:flex flex-column w-full
                bg-gradient-to-br from-[#0f0c29] via-[#1a1235] to-[#0f0c29]
                border border-purple-500/20 shadow-[0_0_120px_rgba(168,85,247,0.35)]"
            >
                {/* INPUT FILE HIDDEN */}
                <input type="file" accept="image/*" ref={fileInputRef} onChange={handleFileChange} className="hidden"/>
                {/* LEFT PANEL */}
                <div className="w-full md:w-80 p-5 border-r border-white/10 text-white flex flex-col gap-6 overflow-y-auto scroll-smooth [&::-webkit-scrollbar]:w-0">

                <h2 className="text-xl font-bold flex items-center gap-2">
                    <Sparkles /> Edit Avatar 3D
                </h2>

                {/* MENU */}
                <div className="space-y-2">
                    <MenuItem icon={Upload} label="Upload Photo" active={tab==="upload"} onClick={openFilePicker} />
                    <MenuItem icon={Sparkles} label="AI Generate" active={tab==="ai"} onClick={()=>setTab("ai")} />
                    <MenuItem icon={Box} label="Customize" active={tab==="custom"} onClick={()=>setTab("custom")} />
                    <MenuItem icon={Box} label="3D Style" active={tab==="3d"} onClick={()=>setTab("3d")} />
                </div>

                {/* AI SUGGESTIONS */}
                <div>
                    <h3 className="text-sm text-white/60 mb-2">AI Suggestions</h3>
                    <div className="grid grid-cols-2 gap-2">
                    {aiSuggestions.map((img, i) => (
                        <img
                        key={i}
                        src={img}
                        onClick={() => setPreview(img)}
                        className="rounded-xl cursor-pointer border border-white/10 hover:scale-105 transition"
                        />
                    ))}
                    </div>
                </div>

                <button className="flex items-center justify-center gap-1 w-full p-3 mt-auto py-2 rounded-xl bg-gradient-to-r from-pink-500 to-purple-500">
                    <Sparkles /> Generate New
                </button>
                </div>

                {/* CENTER PREVIEW */}
                <div className="flex-1 flex flex-col items-center justify-center text-white relative">

                <motion.img
                    key={preview}
                    src={preview}
                    initial={{ scale: 0.9, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="w-[75%] h-[75%] object-cover rounded-full border-4 border-purple-500 shadow-[0_0_60px_rgba(168,85,247,0.6)]"
                />

                <AnimatePresence>
                    {showSuccess && (
                      <motion.div
                        initial={{ opacity: 0, y: 20, scale: 0.8 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 20, scale: 0.8 }}
                        transition={{ type: "spring", stiffness: 200, damping: 15 }}
                        className="
                          mt-4 px-6 py-2 rounded-full
                          bg-gradient-to-r from-green-400 to-emerald-500
                          text-white text-sm font-semibold
                          shadow-[0_0_25px_rgba(34,197,94,0.6)]
                        "
                      >
                        ✅ PROFILE UPDATED
                      </motion.div>
                    )}
                </AnimatePresence>

                {/* CONTROLS */}
                <div className="flex gap-4 mt-6 bg-white/10 backdrop-blur-xl px-6 py-3 rounded-full border border-white/10">
                    <Control icon={RotateCcw} label="Rotate" />
                    <Control icon={ZoomIn} label="Zoom" />
                    <Control icon={Sun} label="Light" />
                </div>
                </div>

                {/* RIGHT PANEL */}
                <div className="w-full md:w-96 p-5 text-white space-y-6 border-l border-white/10 overflow-y-auto scroll-smooth [&::-webkit-scrollbar]:w-0">

                {/* AI BOX */}
                <div className="p-4 rounded-xl bg-white/5 border border-white/10">
                    <h3 className="font-semibold mb-2">AI Avatar</h3>
                    <p className="flex items-center justify-center gap-1 text-sm text-white/60 mb-3">
                        Create your perfect avatar with AI magic <Sparkles />
                    </p>
                    <button className="w-full py-2 rounded-xl bg-gradient-to-r from-pink-500 to-purple-500">
                    Generate with AI
                    </button>
                </div>

                {/* STYLE */}
                <div>
                    <h3 className="mb-2">3D Style</h3>
                    <div className="flex flex-cols-2 gap-1">
                    {styles.map((s) => (
                      <div key={s.name} className="flex flex-col items-center gap-1">

                        {/* CARD IMAGE ONLY */}
                        <div
                          onClick={() => setSelectedStyle(s.name)}
                          className={`rounded-xl cursor-pointer border transition overflow-hidden ${
                            selectedStyle === s.name
                              ? "border-purple-500 bg-purple-600/30"
                              : "border-white/10 bg-white/5"
                          }`}
                        >
                          <img
                            src={s.img}
                            className="w-28 h-24 object-cover hover:scale-105 transition"
                          />
                        </div>

                        {/* LABEL OUTSIDE */}
                        <div className={`text-center text-xs ${ selectedStyle === s.name ? "text-purple-400" : "text-white/80" }`}>
                          {s.name}
                        </div>

                      </div>
                    ))}
                    </div>
                </div>

                {/* CUSTOMIZE */}
                <div>
                    <h3 className="mb-2">Customize</h3>
                    <div className="grid grid-cols-4 gap-2 text-center text-xs">
                    {["Face","Hair","Eyes","Brows","Nose","Mouth","Ears","Beard"].map((item)=>(
                        <div key={item} className="p-2 bg-white/5 rounded-lg border border-white/10">
                        {item}
                        </div>
                    ))}
                    </div>
                </div>

                {/* COLORS */}
                <div>
                    <h3 className="mb-2">Colors</h3>
                    <div className="flex gap-2">
                    {["#000","#8b5cf6","#f43f5e","#f59e0b","#22c55e","#fff"].map(c=>(
                        <div
                        key={c}
                        className="w-8 h-8 rounded-full cursor-pointer border border-white/20"
                        style={{background:c}}
                        />
                    ))}
                    </div>
                </div>

                <AnimatePresence>
                  {updateError && (
                      <motion.div
                          initial={{ opacity: 0, y: 20, scale: 0.8 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          exit={{ opacity: 0, y: 20, scale: 0.8 }}
                          transition={{ type: "spring", stiffness: 200, damping: 15 }}
                          className="animate-pulse bg-red-500/20 border border-red-400/30 text-red-200 px-4 py-3 rounded-xl text-sm flex items-center gap-2"
                      >
                          <span className="text-lg">⚠️</span>
                          <div className="flex-1">
                              <p className="font-medium">Update impossible</p>
                              <p className="text-xs opacity-80">
                                  {updateError}
                              </p>
                          </div>
                          <button
                              type="button"
                              onClick={() => setUpdateError("")}
                              className="text-red-200 hover:text-white transition text-sm"
                          >
                              ✕
                          </button>
                      </motion.div>
                  )}
                </AnimatePresence>

                {/* SAVE */}
                <button onClick={handleSaveAvatar} className="w-full py-3 rounded-xl bg-gradient-to-r from-pink-500 to-purple-500">
                    Save Avatar
                </button>
                </div>

                {/* CLOSE */}
                <button onClick={onClose} className="absolute top-4 right-4 text-white text-xl bg-white/10 px-3 py-1 rounded-full">✕</button>
            </motion.div>
            </motion.div>
        )}
        </AnimatePresence>
    </div>
  );
}

// MENU ITEM
function MenuItem({ icon: Icon, label, active, onClick }) {
  return (
    <button
      onClick={onClick}
      className={`flex items-center gap-3 w-full p-3 rounded-xl transition ${
        active ? "bg-purple-600" : "bg-white/5 hover:bg-white/10"
      }`}
    >
      <Icon size={18} />
      {label}
    </button>
  );
}

// CONTROL BUTTON
function Control({ icon: Icon, label }) {
  return (
    <div className="flex flex-col items-center text-xs">
      <Icon size={18} />
      {label}
    </div>
  );
}
// ALTO







// Avec résponsivité
// import axios from "axios";
// import React, { useState } from "react";
// import { motion, AnimatePresence } from "framer-motion";
// import { Camera, Sparkles, Box, Upload, RotateCcw, ZoomIn, Sun } from "lucide-react";

// export default function Avatar3DEditorModal({ open, onClose, onUpdateUser, setNotification, user, friends }) {
//   const [updateError, setUpdateError] = useState("");
//   const [tab, setTab] = useState("ai");
//   const fileInputRef = React.useRef(null);
//   const openFilePicker = () => {
//     fileInputRef.current?.click();
//   };
//   const [preview, setPreview] = useState("https://i.pravatar.cc/400");
//   const [selectedStyle, setSelectedStyle] = useState("Realistic");
//   const [avatarFile, setAvatarFile] = useState(null);
//   const [showSuccess, setShowSuccess] = useState(false);

//   // ✅ FILE CHANGE → DIRECT DISPLAY
//   const handleFileChange = (e) => {
//     const file = e.target.files[0];
//     if (!file) return;

//     setAvatarFile(file);
//     setPreview(URL.createObjectURL(file));
//   };

//   const styles = [
//     { name: "Realistic", img: "http://localhost:5000/uploads/AI_6.png" },
//     { name: "Cartoon", img: "http://localhost:5000/uploads/AI_1.png" },
//     { name: "Anime", img: "http://localhost:5000/uploads/AI_4.png" },
//     { name: "Cyberpunk", img: "http://localhost:5000/uploads/AI_5.png" },
//   ];

//   const aiSuggestions = [
//     "http://localhost:5000/uploads/AI_1.png",
//     "http://localhost:5000/uploads/AI_2.png",
//     "http://localhost:5000/uploads/AI_4.png",
//     "http://localhost:5000/uploads/AI_5.png",
//   ];
//   //   👉 Tu peux changer le style : adventurer, avataaars, micah, pixel-art
//   const handleSaveAvatar = async () => {
//     try {
//       // if (!avatarFile) return alert("Please select an image");
//       if (!avatarFile) {
//         setUpdateError("Please select an image first.");
//         return;
//       }
//       const token = localStorage.getItem("token");

//       const formData = new FormData();
//       formData.append("avatar", avatarFile);

//       const res = await axios.put(
//         "http://localhost:5000/api/users/avatar",
//         formData,
//         {
//           headers: {
//             Authorization: `Bearer ${token}`,
//             "Content-Type": "multipart/form-data",
//           },
//         }
//       );

//       // ✅ REFETCH USER
//       const resUser = await axios.get(
//         "http://localhost:5000/api/users/me",
//         {
//           headers: { Authorization: `Bearer ${token}` },
//         }
//       );

//       console.log("AVATAR UPDATED:", res.data);
//       // ✅ update user
//       if (onUpdateUser) onUpdateUser(resUser.data);
//       // SAVE NOTIFICATION DATABASE
//       const safeFriends = Array.isArray(friends) ? friends : [];
//       const senderId = user?.id;

//       console.log("FRIENDS:", friends);
//       console.log("USER:", user);

//       await Promise.allSettled(
//         safeFriends.map(friend =>
//           axios.post("http://localhost:5000/api/notifications", {
//             user_id: friend.id,
//             sender_id: senderId,
//             type: "profile_update",
//             content: "a mis à jour sa photo de profil",
//             post_id: null
//           })
//         )
//       );

//       // SHOW FRONTEND NOTIFICATION
//       if (setNotification) {
//         setNotification({
//           type: "success",
//           message: "Votre photo de profil a été mise à jour.",
//         });
//       }
//       // 🔄 refresh UI (solution simple)
//       // window.location.reload();
//       // ✅ SHOW NOTIF
//       setShowSuccess(true);

//       // ⏳ auto hide
//       setTimeout(() => {
//         setShowSuccess(false);
//       }, 5000);

//       // onClose(); // fermer modal
//     } catch (err) {
//       console.log("ERROR FULL:", err.response?.data || err.message);
//       // ERROR NOTIFICATION
//       if (setNotification) {
//         setNotification({
//           type: "error",
//           message: "Erreur lors de la mise à jour du profil.",
//         });
//       }
//     }
//   };

//   return (
//     <div className="min-h-screen">
//         <AnimatePresence>
//         {open && (
//             <motion.div
//             className="fixed inset-0 z-[9999] flex items-start md:items-center justify-center bg-black/80 backdrop-blur-xl overflow-hidden"
//             initial={{ opacity: 0 }}
//             animate={{ opacity: 1 }}
//             exit={{ opacity: 0 }}
//             >
//             {/* MAIN CARD */}
//             <motion.div
//                 initial={{ scale: 0.85, opacity: 0 }}
//                 animate={{ scale: 1, opacity: 1 }}
//                 exit={{ scale: 0.85, opacity: 0 }}
//                 transition={{ type: "spring", stiffness: 120 }}
//                 className="w-full
//                 h-[100dvh]
//                 md:h-[95vh]
//                 md:w-[95%]
//                 md:max-w-7xl

//                 rounded-none md:rounded-3xl

//                 overflow-x-hidden
//                 overflow-y-auto

//                 flex flex-col md:flex-row

//                 bg-gradient-to-br from-[#0f0c29] via-[#1a1235] to-[#0f0c29]
//                 border border-purple-500/20
//                 shadow-[0_0_120px_rgba(168,85,247,0.35)]

//                 scroll-smooth
//                 [&::-webkit-scrollbar]:w-0"
//             >
//                 {/* INPUT FILE HIDDEN */}
//                 <input type="file" accept="image/*" ref={fileInputRef} onChange={handleFileChange} className="hidden"/>
//                 {/* LEFT PANEL */}
//                 <div className="w-full md:w-80
//     p-4 md:p-5
//     border-b md:border-b-0
//     md:border-r border-white/10
//     text-white
//     flex flex-col gap-5
//     overflow-visible
//     scroll-smooth
//     [&::-webkit-scrollbar]:w-0">

//                 <h2 className="text-xl font-bold flex items-center gap-2">
//                     <Sparkles /> Edit Avatar 3D
//                 </h2>

//                 {/* MENU */}
//                 <div className="grid grid-cols-2 md:grid-cols-1 gap-2">
//                     <MenuItem icon={Upload} label="Upload Photo" active={tab==="upload"} onClick={openFilePicker} />
//                     <MenuItem icon={Sparkles} label="AI Generate" active={tab==="ai"} onClick={()=>setTab("ai")} />
//                     <MenuItem icon={Box} label="Customize" active={tab==="custom"} onClick={()=>setTab("custom")} />
//                     <MenuItem icon={Box} label="3D Style" active={tab==="3d"} onClick={()=>setTab("3d")} />
//                 </div>

//                 {/* AI SUGGESTIONS */}
//                 <div>
//                     <h3 className="text-sm text-white/60 mb-2">AI Suggestions</h3>
//                     <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-2 gap-2">
//                     {aiSuggestions.map((img, i) => (
//                         <img
//                         key={i}
//                         src={img}
//                         onClick={() => setPreview(img)}
//                         className="rounded-xl cursor-pointer border border-white/10 hover:scale-105 transition"
//                         />
//                     ))}
//                     </div>
//                 </div>

//                 <button className="flex items-center justify-center gap-1 w-full p-3 mt-auto py-2 rounded-xl bg-gradient-to-r from-pink-500 to-purple-500">
//                     <Sparkles /> Generate New
//                 </button>
//                 </div>

//                 {/* CENTER PREVIEW */}
//                 <div className="flex-1

// flex flex-col
// items-center

// justify-start md:justify-center

// text-white
// relative

// p-5 md:p-8

// min-h-fit md:min-h-0">

//                 <motion.img
//                     key={preview}
//                     src={preview}
//                     initial={{ scale: 0.9, opacity: 0 }}
//                     animate={{ scale: 1, opacity: 1 }}
//                     className="w-40 h-40
//                     sm:w-52 sm:h-52
//                     md:w-[75%] md:h-[75%]
//                     object-cover
//                     rounded-full
//                     border-4 border-purple-500
//                     shadow-[0_0_60px_rgba(168,85,247,0.6)]"
//                 />

//                 <AnimatePresence>
//                     {showSuccess && (
//                       <motion.div
//                         initial={{ opacity: 0, y: 20, scale: 0.8 }}
//                         animate={{ opacity: 1, y: 0, scale: 1 }}
//                         exit={{ opacity: 0, y: 20, scale: 0.8 }}
//                         transition={{ type: "spring", stiffness: 200, damping: 15 }}
//                         className="
//                           mt-4 px-6 py-2 rounded-full
//                           bg-gradient-to-r from-green-400 to-emerald-500
//                           text-white text-sm font-semibold
//                           shadow-[0_0_25px_rgba(34,197,94,0.6)]
//                         "
//                       >
//                         ✅ PROFILE UPDATED
//                       </motion.div>
//                     )}
//                 </AnimatePresence>

//                 {/* CONTROLS */}
//                 <div className="flex flex-wrap justify-center
//                   gap-4 mt-6
//                   bg-white/10 backdrop-blur-xl
//                   px-4 py-3
//                   rounded-2xl md:rounded-full
//                   border border-white/10">
//                     <Control icon={RotateCcw} label="Rotate" />
//                     <Control icon={ZoomIn} label="Zoom" />
//                     <Control icon={Sun} label="Light" />
//                 </div>
//                 </div>

//                 {/* RIGHT PANEL */}
//                 <div className="w-full md:w-96
//                 p-4 md:p-5
//                 text-white
//                 space-y-6
//                 border-t md:border-t-0
//                 md:border-l border-white/10
//                 overflow-visible
//                 scroll-smooth
//                 [&::-webkit-scrollbar]:w-0">

//                 {/* AI BOX */}
//                 <div className="p-4 rounded-xl bg-white/5 border border-white/10">
//                     <h3 className="font-semibold mb-2">AI Avatar</h3>
//                     <p className="flex items-center justify-center gap-1 text-sm text-white/60 mb-3">
//                         Create your perfect avatar with AI magic <Sparkles />
//                     </p>
//                     <button className="w-full py-2 rounded-xl bg-gradient-to-r from-pink-500 to-purple-500">
//                     Generate with AI
//                     </button>
//                 </div>

//                 {/* STYLE */}
//                 <div>
//                     <h3 className="mb-2">3D Style</h3>
//                     <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-2 gap-3">
//                     {styles.map((s) => (
//                       <div key={s.name} className="flex flex-col items-center gap-1">

//                         {/* CARD IMAGE ONLY */}
//                         <div
//                           onClick={() => setSelectedStyle(s.name)}
//                           className={`rounded-xl cursor-pointer border transition overflow-hidden ${
//                             selectedStyle === s.name
//                               ? "border-purple-500 bg-purple-600/30"
//                               : "border-white/10 bg-white/5"
//                           }`}
//                         >
//                           <img
//                             src={s.img}
//                             className="w-full
//                             h-24 sm:h-28
//                             object-cover
//                             hover:scale-105
//                             transition"
//                           />
//                         </div>

//                         {/* LABEL OUTSIDE */}
//                         <div className={`text-center text-xs ${ selectedStyle === s.name ? "text-purple-400" : "text-white/80" }`}>
//                           {s.name}
//                         </div>

//                       </div>
//                     ))}
//                     </div>
//                 </div>

//                 {/* CUSTOMIZE */}
//                 <div>
//                     <h3 className="mb-2">Customize</h3>
//                     <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center text-xs">
//                     {["Face","Hair","Eyes","Brows","Nose","Mouth","Ears","Beard"].map((item)=>(
//                         <div key={item} className="p-2 bg-white/5 rounded-lg border border-white/10">
//                         {item}
//                         </div>
//                     ))}
//                     </div>
//                 </div>

//                 {/* COLORS */}
//                 <div>
//                     <h3 className="mb-2">Colors</h3>
//                     <div className="flex flex-wrap gap-2">
//                     {["#000","#8b5cf6","#f43f5e","#f59e0b","#22c55e","#fff"].map(c=>(
//                         <div
//                         key={c}
//                         className="w-8 h-8 rounded-full cursor-pointer border border-white/20"
//                         style={{background:c}}
//                         />
//                     ))}
//                     </div>
//                 </div>

//                 <AnimatePresence>
//                   {updateError && (
//                       <motion.div
//                           initial={{ opacity: 0, y: 20, scale: 0.8 }}
//                           animate={{ opacity: 1, y: 0, scale: 1 }}
//                           exit={{ opacity: 0, y: 20, scale: 0.8 }}
//                           transition={{ type: "spring", stiffness: 200, damping: 15 }}
//                           className="animate-pulse bg-red-500/20 border border-red-400/30 text-red-200 px-4 py-3 rounded-xl text-sm flex items-center gap-2"
//                       >
//                           <span className="text-lg">⚠️</span>
//                           <div className="flex-1">
//                               <p className="font-medium">Update impossible</p>
//                               <p className="text-xs opacity-80">
//                                   {updateError}
//                               </p>
//                           </div>
//                           <button
//                               type="button"
//                               onClick={() => setUpdateError("")}
//                               className="text-red-200 hover:text-white transition text-sm"
//                           >
//                               ✕
//                           </button>
//                       </motion.div>
//                   )}
//                 </AnimatePresence>

//                 {/* SAVE */}
//                 <button onClick={handleSaveAvatar} className="w-full py-3 rounded-xl bg-gradient-to-r from-pink-500 to-purple-500">
//                     Save Avatar
//                 </button>
//                 </div>

//                 {/* CLOSE */}
//                 <button onClick={onClose} className="fixed md:absolute
//                   top-3 right-3
//                   z-50
//                   text-white text-xl
//                   bg-black/40 md:bg-white/10
//                   backdrop-blur-xl
//                   px-3 py-1
//                   rounded-full">✕</button>
//             </motion.div>
//             </motion.div>
//         )}
//         </AnimatePresence>
//     </div>
//   );
// }

// // MENU ITEM
// function MenuItem({ icon: Icon, label, active, onClick }) {
//   return (
//     <button
//       onClick={onClick}
//       className={`flex items-center justify-center md:justify-start gap-2 md:gap-3 w-full p-3 rounded-xl transition text-sm md:text-base ${
//         active ? "bg-purple-600" : "bg-white/5 hover:bg-white/10"
//       }`}
//     >
//       <Icon size={18} />
//       {label}
//     </button>
//   );
// }

// // CONTROL BUTTON
// function Control({ icon: Icon, label }) {
//   return (
//     <div className="flex flex-col items-center text-[10px] sm:text-xs">
//       <Icon size={18} />
//       {label}
//     </div>
//   );
// }
