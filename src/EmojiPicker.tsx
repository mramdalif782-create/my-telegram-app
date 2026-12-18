"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useMemo, useState } from "react";
import { Search } from "lucide-react";

const GROUPS: { label: string; icon: string; emojis: string[] }[] = [
  {
    label: "Smileys",
    icon: "😊",
    emojis: [
      "😀","😃","😄","😁","😆","😅","🤣","😂","🙂","🙃","😉","😊","😇","🥰","😍","🤩",
      "😘","😗","😚","😋","😛","🤪","🤨","🧐","🤓","😎","🥸","🤭","🤫","🤔","🤗","🤭",
      "😏","😌","😴","😪","😔","🤤","😷","🤒","🤕","🤠","🥳","😳","🥺","😢","😭","😤",
    ],
  },
  {
    label: "Gestures",
    icon: "🙌",
    emojis: [
      "👋","🤚","🖐️","✋","🖖","👌","🤌","🤏","✌️","🤞","🤟","🤘","🤙","👈","👉","👆",
      "👇","☝️","👍","👎","✊","👊","🤛","🤜","👏","🙌","👐","🤲","🤝","🙏","💪","🦾",
    ],
  },
  {
    label: "Hearts",
    icon: "💜",
    emojis: [
      "❤️","🧡","💛","💚","💙","💜","🖤","🤍","🤎","💔","❣️","💕","💞","💓","💗","💖",
      "💘","💝","💟","♥️","💯","💢","💥","💫","💦","🔥","✨","⭐","🌟","💫","🪄","🎀",
    ],
  },
  {
    label: "Creator",
    icon: "✨",
    emojis: [
      "📸","🎥","🎬","🎨","🖌️","✏️","🖊️","📷","💄","👗","👠","👜","💅","🧵","🪡","🧶",
      "🎧","🎤","🎼","🎹","📚","📝","💡","🚀","🌙","🌸","🌹","🌷","🦋","🍾","☕","🥂",
    ],
  },
  {
    label: "Objects",
    icon: "📦",
    emojis: [
      "📁","📂","🗂️","📄","📃","📑","🧾","📎","🖇️","📌","📍","🗒️","🗓️","📆","⏰","⏳",
      "⌛","📈","📉","🗳️","🔒","🔓","🔑","🛡️","⚙️","🧲","🔮","🧿","🎁","🏆","🥇","🎯",
    ],
  },
];

export function EmojiPicker({
  onSelect,
  onClose,
  align = "left",
}: {
  onSelect: (emoji: string) => void;
  onClose: () => void;
  align?: "left" | "right";
}) {
  const [query, setQuery] = useState("");
  const [group, setGroup] = useState(0);

  const list = useMemo(() => {
    const all = GROUPS[group].emojis;
    if (!query.trim()) return all;
    const needle = query.toLowerCase();
    const pool = GROUPS.flatMap((g) => g.emojis);
    return pool.filter((emoji) => emoji.includes(needle)).slice(0, 64);
  }, [group, query]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 12, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 10, scale: 0.98 }}
      transition={{ duration: 0.18 }}
      className={`glass-deep absolute bottom-[calc(100%+10px)] z-40 w-[min(340px,calc(100vw-2rem))] overflow-hidden rounded-3xl shadow-[0_40px_90px_-30px_rgba(0,0,0,0.95)] ${
        align === "right" ? "right-0" : "left-0"
      }`}
    >
      <div className="flex items-center gap-2 border-b border-white/8 px-3 py-2.5">
        <Search className="h-4 w-4 text-ink-500" />
        <input
          autoFocus
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search emoji"
          className="w-full bg-transparent text-sm text-white placeholder:text-ink-500"
        />
        <button
          type="button"
          onClick={onClose}
          className="press text-xs text-ink-500 hover:text-white"
        >
          Esc
        </button>
      </div>

      <div className="flex items-center gap-1 border-b border-white/8 px-2 py-2">
        {GROUPS.map((item, index) => (
          <button
            key={item.label}
            type="button"
            onClick={() => setGroup(index)}
            className={`press grid h-8 w-8 place-items-center rounded-lg text-base ${
              group === index ? "bg-white/12" : "hover:bg-white/8"
            }`}
            title={item.label}
          >
            {item.icon}
          </button>
        ))}
      </div>

      <div className="thin-scroll grid max-h-[220px] grid-cols-8 gap-0.5 overflow-y-auto p-2">
        {list.map((emoji, index) => (
          <button
            key={`${emoji}-${index}`}
            type="button"
            onClick={() => {
              onSelect(emoji);
              onClose();
            }}
            className="press grid h-9 w-9 place-items-center rounded-lg text-lg hover:bg-white/12"
          >
            {emoji}
          </button>
        ))}
      </div>
    </motion.div>
  );
}
