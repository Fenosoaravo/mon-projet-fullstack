import React from "react";
import { motion } from "framer-motion";

function Preloader({ text = "INITIALIZING" }) {
  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black z-[9999]">

      {/* glow */}
      <div className="absolute w-72 h-72 bg-red-500/20 blur-3xl rounded-full"></div>

      <div className="relative flex flex-col items-center gap-6">

        {/* cercle rotation lente */}
        <motion.div
          className="w-24 h-24 border-2 border-gray-700 rounded-full"
          animate={{ rotate: 360 }}
          transition={{ repeat: Infinity, duration: 3, ease: "linear" }}
        />

        {/* cercle rapide */}
        <motion.div
          className="absolute w-24 h-24 border-t-2 border-red-500 rounded-full"
          animate={{ rotate: 360 }}
          transition={{ repeat: Infinity, duration: 1.2, ease: "linear" }}
        />

        {/* barres Tesla */}
        <div className="flex gap-1 mt-4">
          {[...Array(5)].map((_, i) => (
            <motion.div
              key={i}
              className="w-1 h-6 bg-red-500"
              animate={{ scaleY: [0.3, 1, 0.3] }}
              transition={{
                repeat: Infinity,
                duration: 1,
                delay: i * 0.1,
                ease: "easeInOut",
              }}
            />
          ))}
        </div>

        {/* texte */}
        <motion.p
          className="text-gray-400 text-sm tracking-widest"
          initial={{ opacity: 0 }}
          animate={{ opacity: [0.2, 1, 0.2] }}
          transition={{ repeat: Infinity, duration: 2 }}
        >
          {text}
        </motion.p>

      </div>
    </div>
  );
}

export default Preloader;