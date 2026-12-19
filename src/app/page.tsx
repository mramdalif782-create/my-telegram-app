"use client";

import React, { useState } from "react";
import {
  MessageCircle,
  Download,
  Flame,
  Heart,
  ThumbsUp,
  FileText,
  Send,
  Plus,
  Trash2,
  CheckCircle2,
  Headphones,
  Sparkles,
  Link as LinkIcon,
  X,
  Play,
  Pause
} from "lucide-react";

interface Comment {
  id: string;
  author: string;
  avatar: string;
  text: string;
  time: string;
}

interface Post {
  id: string;
  author: string;
  avatar: string;
  badge?: string;
  time: string;
  content: string;
  type: "text" | "media" | "audio" | "pdf" | "poll";
  mediaUrl?: string;
  audioUrl?: string;
  audioDuration?: string;
  fileDetails?: {
    name: string;
    size: string;
    ext: string;
    downloadUrl: string;
  };
  pollData?: {
    question: string;
    options: { text: string; votes: number }[];
    totalVotes: number;
    userVoted?: number;
  };
  likes: number;
  loves: number;
  fires: number;
  userReaction?: string;
  comments: Comment[];
  isPinned?: boolean;
}

export default function TelegramLounge() {
  const [activeFilter, setActiveFilter] = useState<string>("all");
  const [activeStory, setActiveStory] = useState<any | null>(null);
  const [activeCommentPostId, setActiveCommentPostId] = useState<string | null>(null);
  const [newCommentText, setNewCommentText] = useState("");
  const [copiedPostId, setCopiedPostId] = useState<string | null>(null);
  const [playingAudioId, setPlayingAudioId] = useState<string | null>(null);
  const [isCreateOpen, setIsCreateOpen] = useState(false);

  const [newPostContent, setNewPostContent] = useState("");
  const [newPostType, setNewPostType] = useState<"text" | "media" | "pdf">("text");
  const [newPostMedia, setNewPostMedia] = useState("");
  const [newPostFileName, setNewPostFileName] = useState("");
  const [newPostFileUrl, setNewPostFileUrl] = useState("");

  const [stories] = useState([
    { id: "1", name: "Aria", avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150", media: "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=800" },
    { id: "2", name: "Elena", avatar: "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150", media: "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=800" },
    { id: "3", name: "Maya", avatar: "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=150", media: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=800" },
    { id: "4", name: "Zara", avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150", media: "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=800" }
  ]);

  const [posts, setPosts] = useState<Post[]>([
    {
      id: "p-pinned",
      author: "Aura Admin",
      avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150",
      badge: "Owner",
      time: "Pinned Announcement",
      content: "🌸 Welcome to our VIP Community Lounge! Download daily exclusive PDFs, listen to voice notes, and share your thoughts. Public links can be shared directly with your YouTube audience in video comments!",
      type: "text",
      likes: 242,
      loves: 418,
      fires: 195,
      comments: [
        { id: "c1", author: "Rimi", avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150", text: "Love this VIP space! ❤️", time: "10m ago" }
      ],
      isPinned: true
    },
    {
      id: "p-pdf-1",
      author: "Elena Rostova",
      avatar: "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150",
      badge: "Creator",
      time: "15 mins ago",
      content: "📚 Exclusive Chapter: 'The Midnight Chronicles - Vol 1' is now ready for free download. Copy the share link to provide direct access to your audience!",
      type: "pdf",
      fileDetails: {
        name: "Midnight_Chronicles_Vol1.pdf",
        size: "4.8 MB",
        ext: "PDF",
        downloadUrl: "https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf"
      },
      likes: 89,
      loves: 145,
      fires: 62,
      comments: [
        { id: "c2", author: "Natasha", avatar: "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=150", text: "Downloaded! Incredible storytelling! 🔥", time: "5m ago" }
      ]
    },
    {
      id: "p-voice-1",
      author: "Aria Vance",
      avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150",
      badge: "VIP Host",
      time: "1 hour ago",
      content: "🎙️ Secret Voice Note: Thoughts on our upcoming horror audio drama and character voice reveals.",
      type: "audio",
      audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3",
      audioDuration: "02:45",
      likes: 120,
      loves: 230,
      fires: 94,
      comments: []
    },
    {
      id: "p-poll-1",
      author: "Maya Lin",
      avatar: "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=150",
      badge: "Writer",
      time: "2 hours ago",
      content: "👻 Which folklore episode should we release next on the YouTube channel?",
      type: "poll",
      pollData: {
        question: "Select your favorite folklore theme:",
        options: [
          { text: "Japanese Kuchisake-Onna & Yurei", votes: 412 },
          { text: "Bengali Shakchunni & Petni", votes: 538 },
          { text: "Korean Gumiho Fox Spirit", votes: 289 },
          { text: "Deep Forest Skinwalker Hunting", votes: 341 }
        ],
        totalVotes: 1580
      },
      likes: 310,
      loves: 450,
      fires: 280,
      comments: []
    }
  ]);

  const handleReaction = (postId: string, reaction: "like" | "love" | "fire") => {
    setPosts(prev =>
      prev.map(p => {
        if (p.id !== postId) return p;
        const current = p.userReaction;
        let likes = p.likes;
        let loves = p.loves;
        let fires = p.fires;

        if (current === "like") likes--;
        if (current === "love") loves--;
        if (current === "fire") fires--;

        if (current === reaction) {
          return { ...p, likes, loves, fires, userReaction: undefined };
        } else {
          if (reaction === "like") likes++;
          if (reaction === "love") loves++;
          if (reaction === "fire") fires++;
          return { ...p, likes, loves, fires, userReaction: reaction };
        }
      })
    );
  };

  const handleVote = (postId: string, optionIndex: number) => {
    setPosts(prev =>
      prev.map(p => {
        if (p.id !== postId || !p.pollData || p.pollData.userVoted !== undefined) return p;
        const newOptions = p.pollData.options.map((opt, idx) =>
          idx === optionIndex ? { ...opt, votes: opt.votes + 1 } : opt
        );
        return {
          ...p,
          pollData: {
            ...p.pollData,
            options: newOptions,
            totalVotes: p.pollData.totalVotes + 1,
            userVoted: optionIndex
          }
        };
      })
    );
  };

  const handleAddComment = (postId: string) => {
    if (!newCommentText.trim()) return;
    const newC: Comment = {
      id: "c-" + Date.now(),
      author: "You (Member)",
      avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150",
      text: newCommentText.trim(),
      time: "Just now"
    };

    setPosts(prev =>
      prev.map(p => (p.id === postId ? { ...p, comments: [...p.comments, newC] } : p))
    );
    setNewCommentText("");
  };

  const handleCopyLink = (postId: string) => {
    const url = `${typeof window !== "undefined" ? window.location.origin : ""}/#post-${postId}`;
    navigator.clipboard?.writeText(url);
    setCopiedPostId(postId);
    setTimeout(() => setCopiedPostId(null), 2500);
  };

  const handleDeletePost = (postId: string) => {
    if (confirm("Are you sure you want to delete this broadcast?")) {
      setPosts(prev => prev.filter(p => p.id !== postId));
      if (activeCommentPostId === postId) setActiveCommentPostId(null);
    }
  };

  const handleCreatePost = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPostContent.trim()) return;

    const newP: Post = {
      id: "p-" + Date.now(),
      author: "Aura Host",
      avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150",
      badge: "Admin",
      time: "Just now",
      content: newPostContent,
      type: newPostType,
      mediaUrl: newPostMedia || undefined,
      fileDetails:
        newPostType === "pdf"
          ? {
              name: newPostFileName || "Shared_Document.pdf",
              size: "3.2 MB",
              ext: "PDF",
              downloadUrl: newPostFileUrl || "https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf"
            }
          : undefined,
      likes: 1,
      loves: 1,
      fires: 1,
      comments: []
    };

    setPosts([newP, ...posts]);
    setNewPostContent("");
    setNewPostMedia("");
    setNewPostFileName("");
    setNewPostFileUrl("");
    setIsCreateOpen(false);
  };

  const filteredPosts = posts.filter(p => {
    if (activeFilter === "all") return true;
    if (activeFilter === "pdf") return p.type === "pdf";
    if (activeFilter === "audio") return p.type === "audio";
    if (activeFilter === "media") return p.type === "media";
    if (activeFilter === "poll") return p.type === "poll";
    return true;
  });

  return (
    <div className="min-h-screen bg-[#0E1621] text-[#F5F5F5] font-sans antialiased pb-24">
      <header className="sticky top-0 z-40 bg-[#17212B]/95 backdrop-blur-md border-b border-[#242F3D] px-4 py-3 flex items-center justify-between shadow-md">
        <div className="flex items-center space-x-3">
          <div className="relative">
            <div className="w-11 h-11 rounded-full overflow-hidden ring-2 ring-[#5288C1]">
              <img
                src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150"
                alt="Channel Avatar"
                className="w-full h-full object-cover"
              />
            </div>
            <span className="absolute bottom-0 right-0 w-3.5 h-3.5 bg-emerald-500 rounded-full border-2 border-[#17212B]" />
          </div>
          <div>
            <div className="flex items-center space-x-1.5">
              <h1 className="font-bold text-base text-white tracking-wide">Aura VIP Secret Lounge</h1>
              <Sparkles className="w-4 h-4 text-[#5288C1]" />
            </div>
            <p className="text-xs text-[#7F91A4]">128.4K subscribers • 1.2K files shared</p>
          </div>
        </div>

        <button
          onClick={() => setIsCreateOpen(true)}
          className="flex items-center space-x-1.5 bg-[#5288C1] hover:bg-[#4374A5] text-white px-3.5 py-1.5 rounded-full text-xs font-semibold shadow transition-all active:scale-95"
        >
          <Plus className="w-4 h-4" />
          <span>Broadcast</span>
        </button>
      </header>

      <div className="bg-[#17212B] border-b border-[#242F3D] py-3 px-4 overflow-x-auto no-scrollbar flex space-x-4">
        {stories.map(s => (
          <div
            key={s.id}
            onClick={() => setActiveStory(s)}
            className="flex flex-col items-center space-y-1 flex-shrink-0 cursor-pointer group"
          >
            <div className="p-[2px] rounded-full bg-gradient-to-tr from-[#5288C1] via-[#E17076] to-[#E5A158]">
              <div className="w-14 h-14 rounded-full overflow-hidden p-[2px] bg-[#17212B]">
                <img src={s.avatar} alt={s.name} className="w-full h-full object-cover rounded-full group-hover:scale-105 transition-transform" />
              </div>
            </div>
            <span className="text-[11px] text-[#A2B5C9] font-medium">{s.name}</span>
          </div>
        ))}
      </div>

      <div className="max-w-2xl mx-auto px-4 mt-3 flex items-center space-x-2 overflow-x-auto no-scrollbar">
        {[
          { id: "all", label: "All Posts" },
          { id: "pdf", label: "📑 PDFs & Files" },
          { id: "audio", label: "🎙️ Voice & Audio" },
          { id: "poll", label: "📊 Polls" }
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveFilter(tab.id)}
            className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors whitespace-nowrap ${
              activeFilter === tab.id
                ? "bg-[#5288C1] text-white shadow"
                : "bg-[#17212B] text-[#7F91A4] hover:bg-[#242F3D] hover:text-white"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <main className="max-w-2xl mx-auto px-4 mt-4 space-y-4">
        {filteredPosts.map(post => (
          <article
            key={post.id}
            id={`post-${post.id}`}
            className={`rounded-2xl p-4 transition-all shadow-md ${
              post.isPinned
                ? "bg-[#1C2A3A] border border-[#5288C1]/40"
                : "bg-[#17212B] border border-[#242F3D]"
            }`}
          >
            {post.isPinned && (
              <div className="flex items-center space-x-1.5 text-[#5288C1] text-xs font-semibold mb-2.5">
                <Sparkles className="w-3.5 h-3.5" />
                <span>PINNED BROADCAST</span>
              </div>
            )}

            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center space-x-2.5">
                <img src={post.avatar} alt={post.author} className="w-10 h-10 rounded-full object-cover" />
                <div>
                  <div className="flex items-center space-x-1.5">
                    <span className="font-semibold text-sm text-white">{post.author}</span>
                    {post.badge && (
                      <span className="bg-[#5288C1]/20 text-[#5288C1] text-[10px] font-bold px-1.5 py-0.5 rounded">
                        {post.badge}
                      </span>
                    )}
                  </div>
                  <span className="text-[11px] text-[#7F91A4]">{post.time}</span>
                </div>
              </div>

              <div className="flex items-center space-x-1">
                <button
                  onClick={() => handleCopyLink(post.id)}
                  title="Copy share link"
                  className="p-1.5 text-[#7F91A4] hover:text-[#5288C1] rounded-lg hover:bg-[#242F3D] transition"
                >
                  {copiedPostId === post.id ? <CheckCircle2 className="w-4 h-4 text-emerald-400" /> : <LinkIcon className="w-4 h-4" />}
                </button>
                <button
                  onClick={() => handleDeletePost(post.id)}
                  title="Delete post"
                  className="p-1.5 text-[#7F91A4] hover:text-red-400 rounded-lg hover:bg-[#242F3D] transition"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>

            <p className="text-sm text-[#E4ECF2] leading-relaxed mb-3 whitespace-pre-line">{post.content}</p>

            {post.mediaUrl && (
              <div className="rounded-xl overflow-hidden mb-3 border border-[#242F3D]">
                <img src={post.mediaUrl} alt="Broadcast Media" className="w-full h-auto max-h-80 object-cover" />
              </div>
            )}

            {post.type === "audio" && (
              <div className="bg-[#1C2733] rounded-xl p-3.5 flex items-center space-x-3 mb-3 border border-[#2E3C4D]">
                <button
                  onClick={() => setPlayingAudioId(playingAudioId === post.id ? null : post.id)}
                  className="w-10 h-10 rounded-full bg-[#5288C1] flex items-center justify-center text-white flex-shrink-0 shadow hover:bg-[#4374A5]"
                >
                  {playingAudioId === post.id ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5 ml-0.5" />}
                </button>
                <div className="flex-1">
                  <div className="flex items-center justify-between text-xs mb-1">
                    <span className="font-semibold text-white flex items-center space-x-1">
                      <Headphones className="w-3.5 h-3.5 text-[#5288C1]" />
                      <span>VIP Audio Note</span>
                    </span>
                    <span className="text-[#7F91A4]">{post.audioDuration || "02:45"}</span>
                  </div>
                  <div className="w-full bg-[#242F3D] h-1.5 rounded-full overflow-hidden">
                    <div
                      className={`h-full bg-[#5288C1] transition-all duration-300 ${
                        playingAudioId === post.id ? "w-2/3 animate-pulse" : "w-1/4"
                      }`}
                    />
                  </div>
                </div>
              </div>
            )}

            {post.type === "pdf" && post.fileDetails && (
              <div className="bg-[#1C2733] rounded-xl p-3.5 flex items-center justify-between mb-3 border border-[#2E3C4D] hover:border-[#5288C1]/50 transition">
                <div className="flex items-center space-x-3 overflow-hidden">
                  <div className="w-10 h-10 rounded-lg bg-red-500/20 text-red-400 flex items-center justify-center flex-shrink-0 font-bold text-xs">
                    <FileText className="w-5 h-5" />
                  </div>
                  <div className="truncate">
                    <p className="font-semibold text-sm text-white truncate">{post.fileDetails.name}</p>
                    <p className="text-xs text-[#7F91A4]">{post.fileDetails.size} • PDF Document</p>
                  </div>
                </div>
                <a
                  href={post.fileDetails.downloadUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center space-x-1.5 bg-[#5288C1] hover:bg-[#4374A5] text-white px-3 py-1.5 rounded-lg text-xs font-semibold flex-shrink-0 transition"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download</span>
                </a>
              </div>
            )}

            {post.type === "poll" && post.pollData && (
              <div className="bg-[#1C2733] rounded-xl p-3.5 mb-3 border border-[#2E3C4D]">
                <p className="text-xs font-semibold text-[#A2B5C9] mb-2">{post.pollData.question}</p>
                <div className="space-y-2">
                  {post.pollData.options.map((opt, idx) => {
                    const percent = post.pollData!.totalVotes > 0
                      ? Math.round((opt.votes / post.pollData!.totalVotes) * 100)
                      : 0;
                    const isVoted = post.pollData!.userVoted === idx;
                    return (
                      <button
                        key={idx}
                        onClick={() => handleVote(post.id, idx)}
                        className={`w-full text-left p-2.5 rounded-lg text-xs relative overflow-hidden transition border ${
                          isVoted
                            ? "border-[#5288C1] bg-[#5288C1]/10"
                            : "border-[#2E3C4D] hover:border-[#5288C1]/40 bg-[#17212B]"
                        }`}
                      >
                        <div
                          className="absolute left-0 top-0 bottom-0 bg-[#5288C1]/20 transition-all duration-500"
                          style={{ width: `${percent}%` }}
                        />
                        <div className="relative flex justify-between items-center z-10">
                          <span className={`font-medium ${isVoted ? "text-[#5288C1] font-bold" : "text-white"}`}>
                            {opt.text} {isVoted && "✓"}
                          </span>
                          <span className="text-[#7F91A4] font-semibold">{percent}%</span>
                        </div>
                      </button>
                    );
                  })}
                </div>
                <p className="text-[11px] text-[#7F91A4] mt-2 text-right">{post.pollData.totalVotes} votes</p>
              </div>
            )}

            <div className="flex items-center justify-between pt-2 border-t border-[#242F3D]/80">
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => handleReaction(post.id, "love")}
                  className={`flex items-center space-x-1 px-2.5 py-1 rounded-full text-xs transition ${
                    post.userReaction === "love" ? "bg-red-500/20 text-red-400" : "bg-[#242F3D] text-[#A2B5C9] hover:text-white"
                  }`}
                >
                  <Heart className="w-3.5 h-3.5 fill-current" />
                  <span>{post.loves}</span>
                </button>
                <button
                  onClick={() => handleReaction(post.id, "fire")}
                  className={`flex items-center space-x-1 px-2.5 py-1 rounded-full text-xs transition ${
                    post.userReaction === "fire" ? "bg-amber-500/20 text-amber-400" : "bg-[#242F3D] text-[#A2B5C9] hover:text-white"
                  }`}
                >
                  <Flame className="w-3.5 h-3.5 fill-current" />
                  <span>{post.fires}</span>
                </button>
                <button
                  onClick={() => handleReaction(post.id, "like")}
                  className={`flex items-center space-x-1 px-2.5 py-1 rounded-full text-xs transition ${
                    post.userReaction === "like" ? "bg-[#5288C1]/20 text-[#5288C1]" : "bg-[#242F3D] text-[#A2B5C9] hover:text-white"
                  }`}
                >
                  <ThumbsUp className="w-3.5 h-3.5 fill-current" />
                  <span>{post.likes}</span>
                </button>
              </div>

              <button
                onClick={() => setActiveCommentPostId(activeCommentPostId === post.id ? null : post.id)}
                className="flex items-center space-x-1.5 text-xs text-[#7F91A4] hover:text-white bg-[#242F3D] px-2.5 py-1 rounded-full transition"
              >
                <MessageCircle className="w-3.5 h-3.5" />
                <span>{post.comments.length}</span>
              </button>
            </div>

            {activeCommentPostId === post.id && (
              <div className="mt-3 pt-3 border-t border-[#242F3D] space-y-2">
                <div className="max-h-48 overflow-y-auto space-y-2 pr-1">
                  {post.comments.length === 0 ? (
                    <p className="text-xs text-[#7F91A4] text-center py-2">No comments yet. Start the conversation!</p>
                  ) : (
                    post.comments.map(c => (
                      <div key={c.id} className="flex space-x-2 bg-[#1C2733] p-2 rounded-xl text-xs">
                        <img src={c.avatar} alt={c.author} className="w-6 h-6 rounded-full object-cover" />
                        <div className="flex-1">
                          <div className="flex justify-between items-center">
                            <span className="font-semibold text-white">{c.author}</span>
                            <span className="text-[10px] text-[#7F91A4]">{c.time}</span>
                          </div>
                          <p className="text-[#C4D1DE] mt-0.5">{c.text}</p>
                        </div>
                      </div>
                    ))
                  )}
                </div>

                <div className="flex items-center space-x-2 pt-1">
                  <input
                    type="text"
                    placeholder="Write a comment..."
                    value={newCommentText}
                    onChange={e => setNewCommentText(e.target.value)}
                    onKeyDown={e => e.key === "Enter" && handleAddComment(post.id)}
                    className="flex-1 bg-[#1C2733] border border-[#2E3C4D] rounded-full px-3.5 py-1.5 text-xs text-white placeholder-[#7F91A4] focus:outline-none focus:border-[#5288C1]"
                  />
                  <button
                    onClick={() => handleAddComment(post.id)}
                    className="w-7 h-7 rounded-full bg-[#5288C1] flex items-center justify-center text-white hover:bg-[#4374A5]"
                  >
                    <Send className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            )}
          </article>
        ))}
      </main>

      {activeStory && (
        <div className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4">
          <div className="relative max-w-sm w-full bg-[#17212B] rounded-2xl overflow-hidden border border-[#242F3D]">
            <button
              onClick={() => setActiveStory(null)}
              className="absolute top-3 right-3 z-10 p-1.5 bg-black/50 text-white rounded-full hover:bg-black/80"
            >
              <X className="w-5 h-5" />
            </button>
            <div className="p-3 flex items-center space-x-2 bg-gradient-to-b from-black/80 to-transparent absolute top-0 left-0 right-0 z-10">
              <img src={activeStory.avatar} alt={activeStory.name} className="w-8 h-8 rounded-full object-cover" />
              <span className="font-semibold text-xs text-white">{activeStory.name}&apos;s VIP Story</span>
            </div>
            <img src={activeStory.media} alt="Story content" className="w-full h-96 object-cover" />
          </div>
        </div>
      )}

      {isCreateOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-[#17212B] border border-[#242F3D] rounded-2xl max-w-md w-full p-4 shadow-xl">
            <div className="flex justify-between items-center mb-3">
              <h2 className="font-bold text-sm text-white flex items-center space-x-1.5">
                <Sparkles className="w-4 h-4 text-[#5288C1]" />
                <span>Create Channel Broadcast</span>
              </h2>
              <button onClick={() => setIsCreateOpen(false)} className="text-[#7F91A4] hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreatePost} className="space-y-3">
              <div>
                <label className="text-xs text-[#A2B5C9] font-medium block mb-1">Broadcast Content / Description</label>
                <textarea
                  rows={3}
                  placeholder="Share a story, secret update, or file description..."
                  value={newPostContent}
                  onChange={e => setNewPostContent(e.target.value)}
                  className="w-full bg-[#1C2733] border border-[#2E3C4D] rounded-xl p-2.5 text-xs text-white placeholder-[#7F91A4] focus:outline-none focus:border-[#5288C1]"
                  required
                />
              </div>

              <div>
                <label className="text-xs text-[#A2B5C9] font-medium block mb-1">Attachment Type</label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: "text", label: "Text Only" },
                    { id: "pdf", label: "PDF / Doc" },
                    { id: "media", label: "Image / Media" }
                  ].map(t => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setNewPostType(t.id as any)}
                      className={`py-1.5 rounded-lg text-xs font-semibold border ${
                        newPostType === t.id
                          ? "bg-[#5288C1] text-white border-[#5288C1]"
                          : "bg-[#1C2733] text-[#7F91A4] border-[#2E3C4D]"
                      }`}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>
              </div>

              {newPostType === "pdf" && (
                <div className="space-y-2">
                  <input
                    type="text"
                    placeholder="File Name (e.g. Chapter_1_Horror.pdf)"
                    value={newPostFileName}
                    onChange={e => setNewPostFileName(e.target.value)}
                    className="w-full bg-[#1C2733] border border-[#2E3C4D] rounded-xl px-3 py-2 text-xs text-white placeholder-[#7F91A4] focus:outline-none focus:border-[#5288C1]"
                  />
                  <input
                    type="url"
                    placeholder="Download URL (Google Drive / Direct link)"
                    value={newPostFileUrl}
                    onChange={e => setNewPostFileUrl(e.target.value)}
                    className="w-full bg-[#1C2733] border border-[#2E3C4D] rounded-xl px-3 py-2 text-xs text-white placeholder-[#7F91A4] focus:outline-none focus:border-[#5288C1]"
                  />
                </div>
              )}

              {newPostType === "media" && (
                <input
                  type="url"
                  placeholder="Image URL (Unsplash or direct image link)"
                  value={newPostMedia}
                  onChange={e => setNewPostMedia(e.target.value)}
                  className="w-full bg-[#1C2733] border border-[#2E3C4D] rounded-xl px-3 py-2 text-xs text-white placeholder-[#7F91A4] focus:outline-none focus:border-[#5288C1]"
                />
              )}

              <div className="flex justify-end space-x-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsCreateOpen(false)}
                  className="px-3.5 py-1.5 rounded-xl bg-[#242F3D] text-[#A2B5C9] text-xs font-semibold hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded-xl bg-[#5288C1] text-white text-xs font-semibold hover:bg-[#4374A5]"
                >
                  Publish Broadcast
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
