// CoverPhotoModal.jsx

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Check, ImageIcon } from "lucide-react";

export default function CoverPhotoModal({
  isOpen,
  onClose,
  onSave,
  image,
}) {
  const [isHoveringSave, setIsHoveringSave] = useState(false);

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        className="fixed inset-0 z-[9999] flex items-center justify-center overflow-hidden bg-black/50 backdrop-blur-xl"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
      >
        {/* Glow Background */}
        <motion.div
          className="absolute w-[500px] h-[500px] rounded-full bg-cyan-500/20 blur-[120px]"
          animate={{
            scale: [1, 1.1, 1],
            opacity: [0.4, 0.7, 0.4],
          }}
          transition={{
            duration: 5,
            repeat: Infinity,
          }}
        />

        {/* Modal */}
        <motion.div
          initial={{
            opacity: 0,
            scale: 0.8,
            rotateX: -15,
            y: 50,
          }}
          animate={{
            opacity: 1,
            scale: 1,
            rotateX: 0,
            y: 0,
          }}
          exit={{
            opacity: 0,
            scale: 0.9,
            y: 30,
          }}
          transition={{
            type: "spring",
            stiffness: 120,
            damping: 18,
          }}
          className="
            relative
            w-[92%]
            max-w-4xl
            overflow-hidden
            rounded-[35px]
            border
            border-white/10
            bg-white/10
            backdrop-blur-2xl
            shadow-[0_20px_80px_rgba(0,0,0,0.45)]
          "
          style={{
            transformStyle: "preserve-3d",
          }}
        >
          {/* Top Glow Line */}
          <motion.div
            className="absolute top-0 left-0 h-[3px] w-full"
            style={{
              background:
                "linear-gradient(90deg, transparent, #22d3ee, #3b82f6, transparent)",
            }}
            animate={{
              x: ["-100%", "100%"],
            }}
            transition={{
              duration: 4,
              repeat: Infinity,
              ease: "linear",
            }}
          />
          {/* Bottom Glow Line */}
          <motion.div
          className="absolute bottom-0 left-0 h-[3px] w-full"
        style={{
            background:
            "linear-gradient(90deg, transparent, #3b82f6, #22d3ee, transparent)",
        }}
        animate={{
            x: ["100%", "-100%"],
        }}
        transition={{
            duration: 4,
            repeat: Infinity,
            ease: "linear",
          }}
          />

          {/* Header */}
          <div className="flex items-center justify-between px-8 pt-7">
            <div>
              <h2 className="text-3xl font-bold text-white">
                Update Cover Photo
              </h2>

              <p className="mt-2 text-sm text-white/60">
                Preview your new cover before publishing it.
              </p>
            </div>

            {/* Close */}
            <motion.button
              whileHover={{
                rotate: 90,
                scale: 1.1,
              }}
              whileTap={{ scale: 0.9 }}
              onClick={onClose}
              className="
                flex
                h-12
                w-12
                items-center
                justify-center
                rounded-2xl
                border
                border-white/10
                bg-white/10
                text-white
                backdrop-blur-xl
                transition-all
              "
            >
              <X size={20} />
            </motion.button>
          </div>

          {/* Preview */}
          <div className="px-8 py-7">
            <motion.div
              whileHover={{
                rotateX: 2,
                rotateY: -2,
                scale: 1.01,
              }}
              transition={{
                type: "spring",
                stiffness: 200,
                damping: 15,
              }}
              className="
                relative
                overflow-hidden
                rounded-[28px]
                border
                border-white/10
                bg-black/30
              "
              style={{
                transformStyle: "preserve-3d",
              }}
            >
              {/* Image */}
              {image ? (
                <motion.img
                  src={image}
                  alt="cover preview"
                  className="
                    h-[340px]
                    w-full
                    object-cover
                  "
                  initial={{ scale: 1.08 }}
                  animate={{ scale: 1 }}
                  transition={{ duration: 0.6 }}
                />
              ) : (
                <div className="flex h-[340px] flex-col items-center justify-center text-white/40">
                  <ImageIcon size={55} />
                  <p className="mt-3">No Image Selected</p>
                </div>
              )}

              {/* Overlay Glow */}
              <div
                className="
                  absolute
                  inset-0
                  bg-gradient-to-t
                  from-black/40
                  via-transparent
                  to-cyan-500/10
                "
              />

              {/* Floating Badge */}
              <motion.div
                animate={{
                  y: [0, -6, 0],
                }}
                transition={{
                  duration: 3,
                  repeat: Infinity,
                }}
                className="
                  absolute
                  bottom-5
                  left-5
                  rounded-2xl
                  border
                  border-white/10
                  bg-black/30
                  px-5
                  py-3
                  text-white
                  backdrop-blur-xl
                "
              >
                <p className="text-sm font-medium">
                  New cover ready to publish
                </p>
              </motion.div>
            </motion.div>
          </div>

          {/* Footer */}
          <div className="flex items-center justify-end gap-4 px-8 pb-8">
            {/* Cancel */}
            <motion.button
              whileHover={{
                scale: 1.04,
                y: -2,
              }}
              whileTap={{ scale: 0.96 }}
              onClick={onClose}
              className="
                rounded-2xl
                border
                border-white/10
                bg-white/10
                px-6
                py-3
                font-medium
                text-white
                backdrop-blur-xl
                transition-all
                hover:bg-white/15
              "
            >
              Cancel
            </motion.button>

            {/* Save */}
            <motion.button
              onMouseEnter={() => setIsHoveringSave(true)}
              onMouseLeave={() => setIsHoveringSave(false)}
              whileHover={{
                scale: 1.06,
                y: -3,
              }}
              whileTap={{
                scale: 0.95,
              }}
              animate={{
                boxShadow: isHoveringSave
                  ? [
                      "0 0 20px rgba(34,211,238,0.4)",
                      "0 0 40px rgba(59,130,246,0.7)",
                      "0 0 20px rgba(34,211,238,0.4)",
                    ]
                  : [
                      "0 0 10px rgba(59,130,246,0.25)",
                      "0 0 22px rgba(34,211,238,0.35)",
                      "0 0 10px rgba(59,130,246,0.25)",
                    ],
              }}
              transition={{
                duration: 2,
                repeat: Infinity,
              }}
              onClick={onSave}
              className="
                relative
                overflow-hidden
                rounded-2xl
                px-7
                py-3
                font-semibold
                text-white
                backdrop-blur-xl
              "
              style={{
                background:
                  "linear-gradient(135deg, #06b6d4, #3b82f6)",
              }}
            >
              {/* Pulse Layer */}
              <motion.div
                className="
                  absolute
                  inset-0
                  rounded-2xl
                  bg-white/20
                "
                animate={{
                  opacity: [0.1, 0.3, 0.1],
                }}
                transition={{
                  duration: 1.8,
                  repeat: Infinity,
                }}
              />

              {/* Magnetic Content */}
              <motion.div
                className="relative flex items-center gap-2"
                animate={{
                  x: isHoveringSave ? [0, 2, -2, 0] : 0,
                }}
                transition={{
                  duration: 0.4,
                }}
              >
                <Check size={18} />
                Save Changes
              </motion.div>
            </motion.button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}