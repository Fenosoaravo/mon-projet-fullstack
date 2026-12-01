// CommentItem.jsx:
import { motion, AnimatePresence } from "framer-motion";
import { ThumbsUp, Heart, Laugh, Angry, } from "lucide-react";
import React, { useEffect, useRef } from "react";
import TimeAgo from "./TimeAgo";

export default function CommentItem({
  comment,
  postId,
  level = 0,
  getAvatar,
  toggleReply,
  replyingTo,
  user,
  replyInputs,
  setReplyInputs,
  handleReply,
  reactComment,
  // MENU REACTIONS
  reactionMenu,
  setReactionMenu,
  // MENU OPTIONS (...)
  optionsMenu,
  setOptionsMenu,
  fetchComments,
  deleteComment,
  hideComment,
  reportComment,

  editingComment,
  setEditingComment,

  editInput,
  setEditInput,

  editComment,
}) {

  const reactions = [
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
    {
      type: "angry",
      icon: Angry,
      color: "text-orange-500",
    },
  ];

  const totalReactions =
    Number(comment.likeCount || 0) +
    Number(comment.heartCount || 0) +
    Number(comment.laughCount || 0) +
    Number(comment.angryCount || 0);

  // REFS
  const reactionMenuRef = useRef(null);
  const optionsMenuRef = useRef(null);

  // CLOSE OUTSIDE
  useEffect(() => {
    function handleClickOutside(event) {

      // MENU REACTIONS
      if (
        reactionMenuRef.current &&
        !reactionMenuRef.current.contains(event.target) &&
        reactionMenu === comment.id
      ) {
        setReactionMenu(null);
      }

      // MENU OPTIONS
      if (
        optionsMenuRef.current &&
        !optionsMenuRef.current.contains(event.target) &&
        optionsMenu === comment.id
      ) {
        setOptionsMenu(null);
      }
    }

    document.addEventListener(
      "mousedown",
      handleClickOutside
    );

    return () => {
      document.removeEventListener(
        "mousedown",
        handleClickOutside
      );
    };
  }, [
    comment.id,
    reactionMenu,
    optionsMenu,
    setReactionMenu,
    setOptionsMenu,
  ]);

  return (
    <div className="relative pl-2">

      {/* CONNECTOR */}
      {level > 0 && (
        <>
          <div className="absolute left-[-18px] top-[-12px] w-5 h-8 border-l border-b border-white/20 rounded-bl-2xl"/>

          <div className="absolute left-[-18px] top-0 bottom-0 border-l border-white/10"/>
        </>
      )}

      <div className="flex gap-2 mt-3">

        {/* AVATAR */}
        <img src={getAvatar(comment)} className="w-8 h-8 rounded-full object-cover shrink-0" alt=""/>

        <div className="flex-1">

          {/* BUBBLE + MENU */}
          <div className="relative group" ref={optionsMenuRef} >

            {/* MENU OPTIONS */}
            <div className="absolute top-1 left-2 right-0 z-30">

              <AnimatePresence>
                {optionsMenu === comment.id && (
                  <motion.div
                    initial={{
                      opacity: 0,
                      y: 10,
                      scale: 0.95,
                    }}
                    animate={{
                      opacity: 1,
                      y: 0,
                      scale: 1,
                    }}
                    exit={{
                      opacity: 0,
                      y: 10,
                      scale: 0.95,
                    }}
                    transition={{
                      duration: 0.15,
                    }}
                    className="
                      absolute
                      top-10
                      left-2
                      right-0
                      w-56
                      rounded-2xl
                      bg-white/30
                      dark:bg-black/50
                      backdrop-blur-2xl
                      border
                      border-white/20
                      shadow-2xl
                      overflow-hidden
                      z-50
                      backdrop-blur-xl
                    "
                  >

                    {user?.id === comment.user_id ? (
                      <>
                        <button
                          onClick={() => {
                            setEditingComment(comment.id);
                            setEditInput(comment.content);
                            setOptionsMenu(null);
                          }}
                          className="
                            w-full
                            text-left
                            px-4
                            py-3
                            hover:bg-white/30
                            transition
                            text-sm
                            font-medium
                          "
                        >
                          Modifier
                        </button>

                        <button
                          onClick={() =>
                            deleteComment(
                              comment.id,
                              postId
                            )
                          }
                          className="
                            w-full
                            text-left
                            px-4
                            py-3
                            hover:bg-white/30
                            transition
                            text-sm
                            text-red-400
                            font-medium
                          "
                        >
                          Supprimer
                        </button>
                      </>
                    ) : (
                      <>
                        {/* <button
                          onClick={() =>
                            deleteComment(
                              comment.id,
                              postId
                            )
                          }
                          className="
                            w-full
                            text-left
                            px-4
                            py-3
                            hover:bg-white/30
                            transition
                            text-sm
                            text-red-400
                            font-medium
                          "
                        >
                          Supprimer
                        </button> */}

                        <button
                          onClick={() =>
                            hideComment(
                              comment.id,
                              postId
                            )
                          }
                          className="
                            w-full
                            text-left
                            px-4
                            py-3
                            hover:bg-white/30
                            transition
                            text-sm
                          "
                        >
                          Masquer le commentaire
                        </button>

                        <button
                          onClick={() =>
                            reportComment(comment.id)
                          }
                          className="
                            w-full
                            text-left
                            px-4
                            py-3
                            hover:bg-white/30
                            transition
                            text-sm
                          "
                        >
                          Signaler le commentaire
                        </button>
                      </>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <div className="flex gap-1">

              {/* BUBBLE */}
              <div className="inline-block px-3 py-2 rounded-2xl bg-white/10 dark:bg-black/30 backdrop-blur-2xl shadow-xl border border-white/20">

                <p className="font-semibold text-[13px]">
                  {comment.username}
                </p>

                {editingComment === comment.id ? (

                  <div className="mt-2 flex flex-col gap-2">

                    <textarea
                      value={editInput}
                      onChange={(e) =>
                        setEditInput(e.target.value)
                      }
                      className="
                        w-full
                        rounded-xl
                        bg-white/10
                        p-2
                        text-sm
                        outline-none
                      "
                    />

                    <div className="flex gap-2">

                      <button
                        onClick={() =>
                          editComment(
                            comment.id,
                            postId
                          )
                        }
                        className="
                          px-3
                          py-1
                          rounded-full
                          bg-blue-500
                          text-white
                          text-xs
                        "
                      >
                        Enregistrer
                      </button>

                      <button
                        onClick={() => {
                          setEditingComment(null);
                          setEditInput("");
                        }}
                        className="
                          px-3
                          py-1
                          rounded-full
                          bg-white/10
                          text-xs
                        "
                      >
                        Annuler
                      </button>

                    </div>

                  </div>

                ) : (

                <p className="text-sm whitespace-pre-wrap break-words">
                  {comment.content}
                </p>

                )}
              </div>

              {/* BOUTON 3 POINTS */}
              <div className="flex items-center justify-center">

                <button onClick={() => setOptionsMenu( optionsMenu === comment.id ? null : comment.id )}
                  className="relative opacity-0 group-hover:opacity-100 transition-all duration-200 p-1.5 rounded-full hover:bg-white/10 z-20">
                  <svg xmlns="http://www.w3.org/2000/svg" fill="currentColor" viewBox="0 0 16 16" className="w-4 h-4">
                    <path d="M3 9a1 1 0 100-2 1 1 0 000 2zm5 0a1 1 0 100-2 1 1 0 000 2zm5 0a1 1 0 100-2 1 1 0 000 2z"/>
                  </svg>
                </button>

              </div>
            </div>
          </div>

          {/* ACTIONS */}
          <div className="flex items-center gap-3 text-xs mt-1 ml-2">

            <span>
              <TimeAgo date={comment.created_at} />
            </span>

            {/* REACTIONS */}
            <div className="relative" ref={reactionMenuRef}>

              <button onClick={() => setReactionMenu(reactionMenu === comment.id ? null : comment.id)}
                className={`hover:underline flex items-center gap-1 ${comment.userReaction === "like" ? "text-blue-500" : ""} ${comment.userReaction === "heart" ? "text-red-500" : ""} ${comment.userReaction === "laugh" ? "text-yellow-400" : ""} ${comment.userReaction === "angry" ? "text-orange-500" : ""}`}>

                {comment.userReaction === "like" && (
                  <ThumbsUp className="w-3 h-3" />
                )}

                {comment.userReaction === "heart" && (
                  <Heart className="w-3 h-3" />
                )}

                {comment.userReaction === "laugh" && (
                  <Laugh className="w-3 h-3" />
                )}

                {comment.userReaction === "angry" && (
                  <Angry className="w-3 h-3" />
                )}

                <span>
                  {comment.userReaction
                    ? comment.userReaction
                    : "J’aime"}
                </span>
              </button>

              {/* MENU REACTIONS */}
              <AnimatePresence>
                {reactionMenu === comment.id && (
                  <motion.div
                    initial={{
                      opacity: 0,
                      y: 10,
                      scale: 0.8,
                    }}
                    animate={{
                      opacity: 1,
                      y: 0,
                      scale: 1,
                    }}
                    exit={{
                      opacity: 0,
                      y: 10,
                      scale: 0.8,
                    }}
                    className="
                      absolute
                      left-0
                      bottom-6
                      flex
                      gap-2
                      px-3
                      py-2
                      rounded-full
                      bg-[#242526]
                      border
                      border-white/10
                      shadow-xl
                      z-50
                    "
                  >

                    {reactions.map((r) => {
                      const Icon = r.icon;

                      return (
                        <motion.button
                          key={r.type}
                          whileHover={{
                            scale: 1.3,
                            y: -5,
                          }}
                          whileTap={{
                            scale: 1.15,
                          }}
                          onClick={async () => {
                            await reactComment(
                              comment.id,
                              r.type,
                              postId
                            );

                            // ENVOI NOTIFICATION
                            try {

                              // empêcher notif à soi-même
                              if (comment.user_id !== user.id) {

                                await fetch("http://localhost:5000/api/notifications", {
                                  method: "POST",
                                  headers: {
                                    "Content-Type": "application/json",
                                  },
                                  body: JSON.stringify({
                                    user_id: comment.user_id, // propriétaire du commentaire
                                    sender_id: user.id, // celui qui réagit
                                    type: "comment_reaction",
                                    content: `a réagi (${r.type}) à votre commentaire`,
                                    post_id: postId,
                                    comment_id: comment.id,
                                  }),
                                });

                              }

                            } catch (err) {
                              console.error(
                                "Erreur notification réaction commentaire:",
                                err
                              );
                            }

                            setReactionMenu(null);
                          }}
                          className="p-1"
                        >
                          <Icon
                            className={`
                              w-5
                              h-5
                              ${r.color}
                            `}
                          />
                        </motion.button>
                      );
                    })}
                  </motion.div>
                )}
              </AnimatePresence>

            </div>

            {/* REPLY */}
            <button
              onClick={() =>
                toggleReply(comment.id)
              }
              className="hover:underline"
            >
              Répondre
            </button>

            {/* TOTAL REACTIONS */}
            {(comment.likeCount > 0 ||
              comment.heartCount > 0 ||
              comment.laughCount > 0 ||
              comment.angryCount > 0) && (

              <div className="flex items-center gap-1">

                {totalReactions > 0 && (
                  <div
                    className="
                      flex
                      items-center
                      gap-1
                      text-[11px]
                      opacity-80
                      hover:opacity-100
                      transition
                      cursor-pointer
                    "
                  >

                    <span>
                      {totalReactions}
                    </span>

                    <div className="flex -space-x-1">

                      {comment.likeCount > 0 && (
                        <ThumbsUp
                          className="
                            w-3.5
                            h-3.5
                            text-blue-500
                          "
                        />
                      )}

                      {comment.heartCount > 0 && (
                        <Heart
                          className="
                            w-3.5
                            h-3.5
                            text-red-500
                          "
                        />
                      )}

                      {comment.laughCount > 0 && (
                        <Laugh
                          className="
                            w-3.5
                            h-3.5
                            text-yellow-400
                          "
                        />
                      )}

                      {comment.angryCount > 0 && (
                        <Angry
                          className="
                            w-3.5
                            h-3.5
                            text-orange-500
                          "
                        />
                      )}

                    </div>
                  </div>
                )}
              </div>
            )}

          </div>

        </div>
      </div>

      {/* REPLIES */}
      {comment.replies?.length > 0 && (
        <div className="ml-8 mt-1 relative">

          {comment.replies.map((reply) => (
            <CommentItem
              key={reply.id}
              comment={reply}
              postId={postId}
              level={level + 1}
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
      )}

      {/* INPUT REPLY */}
      {replyingTo === comment.id && (
        <div className="flex gap-2 mt-2 ml-10">

          <img
            src={getAvatar(user)}
            className="
              w-7
              h-7
              rounded-full
            "
            alt=""
          />

          <input
            type="text"
            placeholder={`Répondre à ${comment.username}...`}
            value={replyInputs[comment.id] || ""}
            onChange={(e) =>
              setReplyInputs((prev) => ({
                ...prev,
                [comment.id]: e.target.value,
              }))
            }
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                handleReply(
                  postId,
                  comment.id
                );
              }
            }}
            className="
              flex-1
              bg-[#3A3B3C]
              rounded-full
              px-4
              py-2
              text-sm
              outline-none
            "
          />

        </div>
      )}

    </div>
  );
}
// STOOP