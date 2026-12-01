import { motion } from "framer-motion";
const SuggestionsAmis = ({ suggestions, getAvatar, sendRequest, sending, showPrev, setShowPrev }) => {
    return (
      <motion.div
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        className="p-5 mb-6 rounded-2xl bg-white/10 dark:bg-black/30 backdrop-blur-2xl border border-white/20 shadow-xl transition-all duration-500"
      >
        <div className="flex justify-between items-center mb-4">
          <h2 className="font-semibold">
            Personnes que vous pourriez connaître
          </h2>
          <button className="text-sm text-cyan-300 hover:underline">
              Voir tout
            </button>
        </div>

        <div className="relative">
          <div
            id="suggestionScroll"
            className="flex gap-4 overflow-x-auto scroll-smooth [&::-webkit-scrollbar]:w-0"
          >
            {suggestions.map((user) => (
              <div key={user.id} className="min-w-[180px] p-3 rounded-xl bg-white/10">
                <img src={getAvatar(user)} alt="avatar" className="w-full h-40 object-cover rounded-lg mb-2"/>

                <p className="font-semibold">{user.name}</p>
                <p className="text-xs opacity-60">2 amis en commun</p>

                <button
                  disabled={sending === user.id}
                  onClick={() => sendRequest(user.id)}
                  className="mt-2 w-full py-1 rounded-full bg-blue-500/70 hover:bg-blue-500"
                >
                  {sending === user.id ? "..." : "Ajouter"}
                </button>
              </div>
            ))}
          </div>

          {/* PREV */}
          {showPrev && (
            <button
              onClick={() => {
                const el = document.getElementById("suggestionScroll");
                el.scrollBy({ left: -200, behavior: "smooth" });
                if (el.scrollLeft <= 200) setShowPrev(false);
              }}
              className="absolute left-0 top-1/2 -translate-y-1/2 bg-white/10 px-3 py-2 rounded-full hover:bg-white/30 backdrop-blur-2xl shadow-xl"
            >
              ←
            </button>
          )}

          {/* NEXT */}
          <button
            onClick={() => {
              const el = document.getElementById("suggestionScroll");
              el.scrollBy({ left: 200, behavior: "smooth" });
              setShowPrev(true);
            }}
            className="absolute right-0 top-1/2 -translate-y-1/2 bg-white/10 px-3 py-2 rounded-full hover:bg-white/30 backdrop-blur-2xl shadow-xl"
          >
            →
          </button>
        </div>
      </motion.div>
    );
  };
  export default SuggestionsAmis;