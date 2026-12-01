// fichier archive fa ts miasa
import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

const reactions = ["👍", "❤️", "🔥", "😮", "😂"];

export default function ReactionDemo() {
  const [floating, setFloating] = useState([]);

  const handleClick = (emoji) => {
    const id = Math.random();
    setFloating((prev) => [...prev, { id, emoji }]);

    setTimeout(() => {
      setFloating((prev) => prev.filter((f) => f.id !== id));
    }, 1000);
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-900 text-white gap-10">

      {/* 1. Glassmorphism Floating Emojis */}
      <div className="relative">
        <div className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl p-4 flex gap-3 shadow-xl">
          {reactions.map((emoji) => (
            <button
              key={emoji}
              onClick={() => handleClick(emoji)}
              className="text-2xl hover:scale-125 transition"
            >
              {emoji}
            </button>
          ))}
        </div>

        <AnimatePresence>
          {floating.map((item) => (
            <motion.div
              key={item.id}
              initial={{ scale: 0.8, opacity: 1, y: 0 }}
              animate={{ scale: 1.2, opacity: 0, y: -40 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.8 }}
              className="absolute left-1/2 -translate-x-1/2 text-2xl"
            >
              {item.emoji}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* 2. Neon / Cyberpunk */}
      <div className="flex gap-4">
        {reactions.map((emoji) => (
          <motion.button
            key={emoji}
            whileTap={{ scale: 1.3 }}
            animate={{ boxShadow: [
              "0 0 5px #0ff",
              "0 0 20px #f0f",
              "0 0 5px #0ff"
            ] }}
            transition={{ repeat: Infinity, duration: 1 }}
            className="text-2xl p-3 rounded-full bg-black"
          >
            {emoji}
          </motion.button>
        ))}
      </div>

      {/* 3. Burst Explosion */}
      <div className="flex gap-4">
        {reactions.map((emoji) => (
          <motion.button
            key={emoji}
            whileTap={{ scale: 1.5, rotate: 20 }}
            transition={{ type: "spring", stiffness: 300 }}
            className="text-2xl"
          >
            {emoji}
          </motion.button>
        ))}
      </div>

      {/* 4. Minimal Pro */}
      <div>
        <motion.button
          whileTap={{ scale: 1.1 }}
          transition={{ duration: 0.2, ease: [0.25, 0.1, 0.25, 1] }}
          className="text-3xl"
        >
          ❤️
        </motion.button>
      </div>

      {/* 5. 3D Blob Style */}
      <div>
        <motion.div
          animate={{ rotateY: [0, 10, -10, 0] }}
          transition={{ repeat: Infinity, duration: 2 }}
          className="text-4xl"
        >
          😮
        </motion.div>
      </div>

    </div>
  );
}
